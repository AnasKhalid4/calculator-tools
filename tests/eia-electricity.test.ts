// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  refreshElectricity,
  releaseInfo,
  residentialPrices,
} from "../scripts/lib/eia-electricity.mjs";
import rates from "./fixtures/eia-electricity-2026-10/rates.json";
import prices from "./fixtures/eia-electricity-2026-10/prices.json";
import schedule from "./fixtures/eia-electricity-2026-10/schedule.json";

// The markup EIA's pages used on December 28, 2026, with that day's prices in it. The fixtures are
// copies of the data files from that day, so the monthly refresh doesn't touch this test.
const home = (data: string, released: string, next: string) =>
  `<span>Data for ${data}</span> <span class="responsive-container"> <span class="label">Release Date:</span> <span class="date"> ${released} </span> </span> <span class="responsive-container"> <span class="label">Next Release Date:</span> <span class="date"> ${next} </span> </span>`;
const cell = (v: string) =>
  `<td class="r t sel-2 sel-13 data" format:0.00 style=" background-color: #EBF2FA;"> ${v}</td>\n`;
const table = (heads: [string, string], rows: [string, number, number][]) =>
  `<table><thead><tr><th scope="col">&nbsp;</th><th colspan="2">Residential</th></tr>
<tr><th scope="col">Census Division<br/>and State</th>${heads.map((h) => `<th class="r b" format:0.00 scope="col">${h}</th>`).join("")}<th>${heads[0]}</th><th>${heads[1]}</th></tr></thead><tbody>
${rows.map(([name, a, b]) => `<tr>\n<td class="l t">${name}</td>\n${cell(a.toFixed(2))}${cell(b.toFixed(2))}${cell("99.99")}${cell("--")}</tr>`).join("\n")}</tbody></table>`;
const all = [{ state: "U.S. Total", ...prices.us }, ...prices.states];
const pages = {
  month: table(
    ["October 2026", "October 2025"],
    [
      ["New England", 28.94, 28.35],
      ...all.map((s): [string, number, number] => [s.state, s.current, s.previous]),
    ],
  ),
  ytd: table(
    ["October 2026 YTD", "October 2025 YTD"],
    all.map((s): [string, number, number] => [s.state, s.ytdCurrent, s.ytdPrevious]),
  ),
};
const run = (over: Record<string, unknown> = {}) =>
  refreshElectricity({
    info: releaseInfo(home("October 2026", "December 22, 2026", "January 25, 2027")),
    month: residentialPrices(pages.month),
    ytd: residentialPrices(pages.ytd, { yearToDate: true }),
    today: "2026-12-28",
    rates,
    prices,
    schedule,
    ...over,
  });

describe("EIA monthly electricity refresh", () => {
  it("reads the data month and both release dates", () => {
    expect(releaseInfo(home("October 2026", "December 22, 2026", "January 25, 2027"))).toEqual({
      period: "2026-10",
      released: "2026-12-22",
      nextRelease: "2027-01-25",
    });
    expect(() => releaseInfo("<p>Data for October 2026</p>")).toThrow(/release dates/);
  });
  it("takes the two residential columns and skips the other sectors", () => {
    const month = residentialPrices(pages.month);
    expect([month.current, month.previous]).toEqual(["2026-10", "2025-10"]);
    expect(month.rows.get("Hawaii")).toEqual({ current: 49.68, previous: 39.74 });
    expect(month.rows.size).toBe(53); // a census division, the U.S., 50 states and D.C.
  });
  it("rebuilds the saved files exactly from the pages they came from", () => {
    const next = run();
    expect(next.rates).toEqual(rates);
    expect(next.prices).toEqual(prices);
    expect(
      next.schedule.sources.find((s: { id: string }) => s.id === "eia-electricity-monthly")
        .nextReleaseByPeriod["2026-10"],
    ).toEqual({ nextRelease: "2027-01-25", checked: "2026-12-28" });
  });
  it("stops when the pages disagree, a state is missing or the headings change", () => {
    expect(() =>
      run({ info: { period: "2026-11", released: "2027-01-25", nextRelease: "2027-02-24" } }),
    ).toThrow(/different months/);
    expect(() => residentialPrices(pages.month.replace("Residential", "Commercial"))).toThrow(
      /residential/,
    );
    const short = residentialPrices(pages.month);
    short.rows.delete("Utah");
    expect(() => run({ month: short })).toThrow(/Utah/);
    expect(() => residentialPrices(pages.month.replaceAll("October 2025", "October 2024"))).toThrow(
      /column headings/,
    );
    expect(() => residentialPrices(pages.ytd)).toThrow(/column headings/);
  });
});
