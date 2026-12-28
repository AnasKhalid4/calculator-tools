import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { evaluateSource, evaluateSchedule, todayIn } from "../scripts/lib/source-freshness.mjs";
import snapshot from "../data/eia-residential-electricity-rates.json";

const entry = {
  id: "eia-electricity-monthly",
  name: "EIA Table 5.6.A",
  periodField: "sourcePeriod",
  releasedField: "lastUpdated",
  maxAgeDays: 120,
  scheduleSource: "the EIA page",
  nextReleaseByPeriod: { "2026-06": { nextRelease: "2026-09-24" } },
};
const june = { sourcePeriod: "2026-06", lastUpdated: "2026-08-26" };

describe("release-aware source freshness", () => {
  it("flags a young snapshot once the publisher's next release date arrives", () => {
    // 27 Sep 2026: June data was 32 days old, well inside 120 days, yet July had been released.
    expect(evaluateSource(entry, june, "2026-09-23").status).toBe("fresh");
    const due = evaluateSource(entry, june, "2026-09-24");
    expect(due.status).toBe("newer-release-due");
    expect(due.ok).toBe(false);
    expect(evaluateSource(entry, june, "2026-09-27").ageDays).toBe(32);
  });
  it("still applies the age limit", () => {
    const far = { ...entry, nextReleaseByPeriod: { "2026-06": { nextRelease: "2027-06-01" } } };
    expect(evaluateSource(far, june, "2026-12-24").status).toBe("fresh");
    expect(evaluateSource(far, june, "2026-12-25").status).toBe("too-old");
  });
  it("fails when no next release is recorded for the snapshot's period, instead of guessing", () => {
    const july = { sourcePeriod: "2026-07", lastUpdated: "2026-09-24" };
    expect(evaluateSource(entry, july, "2026-09-27").status).toBe("unscheduled");
  });
  it("reads a next-release date stored in the snapshot itself", () => {
    const weekly = { ...entry, nextReleaseField: "nextRelease", nextReleaseByPeriod: undefined };
    const gas = {
      sourcePeriod: "2026-09-21",
      lastUpdated: "2026-09-22",
      nextRelease: "2026-09-29",
    };
    expect(evaluateSource(weekly, gas, "2026-09-28").ok).toBe(true);
    expect(evaluateSource(weekly, gas, "2026-09-29").ok).toBe(false);
  });
  it("rejects release dates in the future and malformed snapshots", () => {
    expect(evaluateSource(entry, june, "2026-08-25").status).toBe("invalid");
    expect(evaluateSource(entry, { sourcePeriod: "2026-06" }, "2026-09-01").status).toBe("invalid");
  });
  it("uses the America/New_York calendar date", () => {
    // 03:30 UTC on 24 Sep is still 23 Sep in New York.
    expect(todayIn("America/New_York", new Date("2026-09-24T03:30:00Z"))).toBe("2026-09-23");
    expect(todayIn("America/New_York", new Date("2026-09-24T04:30:00Z"))).toBe("2026-09-24");
  });
  it("covers the bundled EIA snapshot with a recorded next release", async () => {
    const readText = (p: string) => readFile(new URL("../" + p, import.meta.url), "utf8");
    const today = snapshot.lastUpdated;
    const { results } = await evaluateSchedule({ readText, today });
    const eia = results.find((r: { id: string }) => r.id === "eia-electricity-monthly");
    expect(eia).toMatchObject({ ok: true, period: snapshot.sourcePeriod });
    expect(String(eia?.nextRelease) > snapshot.lastUpdated).toBe(true);
    const missing = await evaluateSchedule({ readText, today, ids: ["nope"] });
    expect(missing.ok).toBe(false);
  });
});
