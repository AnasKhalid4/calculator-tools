// @vitest-environment node
import { describe, expect, it } from "vitest";
import { verifyMileage, verifyHeatingGas } from "../scripts/lib/reviewed-sources.mjs";
import mileage from "../data/irs-mileage-rates.json";
import energy from "../data/state-energy-prices.json";

const digest = "21ae8fb6ad642b552eaa5599a1a547b44f58db5fef13aa79a55e1469a84cf3df";
const summary = (year: string) =>
  `<h2>Mileage rates (cents/mile)</h2><table><tr><th>Period</th><th>Business use</th><th>Charity use</th><th>Medical or military moving</th><th>Source</th></tr><tr><td>${year}</td><td>76.5</td><td>14</td><td>22.5</td><td>IRS</td></tr></table>`;
const rates = (table: string, date = "2027-01-25") => verifyMileage(mileage, digest, table, date);
const areas = [{ code: "US", gas: energy.us.gas }, ...energy.states];
const natural =
  `Average Residential Price (Dollars per Thousand Cubic Feet)<th class="Series5">${energy.naturalGas.period}</th>` +
  areas
    .map(
      (a) =>
        `<tr class="DataRow"><td class="Current2">${a.gas.toFixed(2)}</td><td><a href="./hist/n3010${a.code.toLowerCase()}3a.htm">History</a></td></tr>`,
    )
    .join("");

describe("sources that require a review when their meaning changes", () => {
  it("accepts the verified notice while the summary lags in December only", () => {
    expect(rates(summary("2026"), "2026-12-29")).toMatch(/2026/);
    expect(() => rates(summary("2026"))).toThrow(/2027/);
    expect(rates(summary("2027"))).toMatch(/agree/);
  });
  it("holds a changed notice, changed category, split period, wrong unit or expired rate", () => {
    expect(() => verifyMileage(mileage, "changed", summary("2027"), "2027-02-01")).toThrow(
      /notice/,
    );
    for (const change of ["2027 (Jan.–June)", "2028"])
      expect(() => rates(summary(change))).toThrow();
    for (const text of ["76.5", ">14<", "22.5", "cents/mile", "Business use"]) {
      expect(() => rates(summary("2027").replace(text, "unknown"))).toThrow();
    }
    expect(() => rates(summary("2027"), "2028-01-01")).toThrow();
  });
  it("compares every annual residential gas row and rejects missing or duplicated states", () => {
    expect(verifyHeatingGas(energy, natural)).toMatch(/matches/);
    for (const [key, value] of [
      ["n3010ak", "n3010al"],
      ["n3010dc", "n3010xx"],
      ["Thousand", "Hundred"],
      ["DataRow", "missing"],
      [energy.naturalGas.period, "1900"],
      [areas[1].gas.toFixed(2), "999.00"],
    ]) {
      expect(() => verifyHeatingGas(energy, natural.replace(key, value))).toThrow();
    }
  });
});
