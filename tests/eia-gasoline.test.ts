import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import {
  parseGasolinePage,
  gasolineSnapshot,
  longDate,
  shortDate,
} from "../scripts/lib/eia-gasoline.mjs";
import { evaluateSchedule } from "../scripts/lib/source-freshness.mjs";
import snapshot from "../data/eia-gasoline-weekly.json";

const page = readFileSync(
  new URL("./fixtures/eia-gasdiesel-2026-09-22.html", import.meta.url),
  "utf8",
);

describe("EIA weekly gasoline parser", () => {
  it("reads the week, release dates and every area from the saved EIA page", () => {
    const p = parseGasolinePage(page);
    expect(p).toMatchObject({
      week: "2026-09-21",
      released: "2026-09-22",
      nextRelease: "2026-09-29",
    });
    expect(p.prices).toHaveLength(29);
    expect(p.prices[0]).toEqual({ id: "nus", name: "U.S.", kind: "national", value: 4.478 });
    const by = (id: string) => p.prices.find((x: { id: string }) => x.id === id);
    // Values as printed on the EIA page for the week of 09/21/26 (read 27 Sep 2026).
    expect(by("r50")).toMatchObject({ name: "West Coast (PADD5)", kind: "region", value: 5.6 });
    expect(by("r30")).toMatchObject({ name: "Gulf Coast (PADD3)", value: 3.972 });
    expect(by("sca")).toMatchObject({ name: "California", kind: "state", value: 6.003 });
    expect(by("stx")).toMatchObject({ name: "Texas", kind: "state", value: 3.929 });
    expect(by("yord")).toMatchObject({ name: "Chicago", kind: "city", value: 4.879 });
    expect(by("y44ho")).toMatchObject({ name: "Houston", kind: "city", value: 3.863 });
    const kinds = p.prices.map((x: { kind: string }) => x.kind);
    expect(kinds.filter((k: string) => k === "region")).toHaveLength(9);
    expect(kinds.filter((k: string) => k === "state")).toHaveLength(9);
    expect(kinds.filter((k: string) => k === "city")).toHaveLength(10);
  });
  it("converts EIA's date formats", () => {
    expect(longDate("September 29, 2026")).toBe("2026-09-29");
    expect(shortDate("09/21/26")).toBe("2026-09-21");
    expect(() => longDate("Sept 29 2026")).toThrow();
  });
  it("stops instead of guessing when the page changes", () => {
    expect(() => parseGasolinePage(page.replace("Gasoline Release Date:", "Release:"))).toThrow(
      /release dates/,
    );
    expect(() => parseGasolinePage(page.replace(">4.478<", ">44.78<"))).toThrow(/Implausible/);
    expect(() =>
      parseGasolinePage(page.replaceAll("dollars per gallon", "cents per gallon")),
    ).toThrow(/units/);
    expect(() =>
      parseGasolinePage(page.replace("September 29, 2026", "September 22, 2026")),
    ).toThrow(/Next release/);
  });
  it("writes the bundled snapshot in the same shape", () => {
    const fresh = gasolineSnapshot(parseGasolinePage(page), snapshot.retrievedAt);
    expect(snapshot.prices.map((x) => x.id)).toEqual(fresh.prices.map((x: { id: string }) => x.id));
    expect(Object.keys(snapshot).sort()).toEqual(Object.keys(fresh).sort());
    expect(snapshot.prices.every((x) => x.value > 0.5 && x.value < 20)).toBe(true);
  });
  it("is a time-sensitive source that goes stale on EIA's next release date", async () => {
    const readText = (p: string) => readFile(new URL("../" + p, import.meta.url), "utf8");
    const { results } = await evaluateSchedule({
      readText,
      today: snapshot.lastUpdated,
      ids: ["eia-gasoline-weekly"],
    });
    expect(results[0]).toMatchObject({ ok: true, nextRelease: snapshot.nextRelease });
    const due = await evaluateSchedule({
      readText,
      today: snapshot.nextRelease,
      ids: ["eia-gasoline-weekly"],
    });
    expect(due.results[0].status).toBe("newer-release-due");
  });
});
