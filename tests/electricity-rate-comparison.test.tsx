// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { readFileSync } from "node:fs";
import snapshot from "../data/eia-residential-electricity-rates.json";
import juneComparison from "../data/electricity-rate-comparison-june-2026.json";
import {
  compareElectricityRates,
  rankedStates,
  rateComparison,
  priceChange,
} from "../lib/electricity-rate-comparison";
import { ElectricityRateComparison } from "../components/electricity-rate-comparison";
import { guides, guideForTool } from "../lib/guides";
import { sourceRegistry } from "../lib/content";

afterEach(cleanup);
describe("electricity rate comparison", () => {
  it("reproduces independently checked monthly scenarios, including decreases and zero", () => {
    expect(compareElectricityRates(1000, 40.96, 52.72)).toEqual({
      earlier: 409.6,
      later: 527.2,
      change: 117.6,
      annualChange: 1411.2,
    });
    expect(compareElectricityRates(1000, 17.47, 18.34).change).toBe(8.7);
    expect(compareElectricityRates(1000, 27.19, 24.32).change).toBe(-28.7);
    expect(compareElectricityRates(0, 18, 20).change).toBe(0);
    expect(compareElectricityRates(800, 18, 18).change).toBe(0);
  });
  it("reconciles the fictional bill's price, usage and fixed-charge changes", () => {
    const cost = compareElectricityRates(800, 18, 20);
    const extraUse = compareElectricityRates(100, 0, 20);
    expect(cost.earlier).toBe(144);
    expect(compareElectricityRates(900, 20, 20).later).toBe(180);
    expect(cost.change).toBe(16);
    expect(extraUse.later).toBe(20);
    expect(cost.change + extraUse.later + 3).toBe(39);
    expect(180 + 18 - (144 + 15)).toBe(39);
  });
  it("rejects invalid inputs instead of returning a financial result", () => {
    for (const kwh of [-1, NaN, Infinity, 1000001])
      expect(() => compareElectricityRates(kwh, 18, 20)).toThrow();
    for (const rate of [-1, NaN, Infinity, 1001])
      expect(() => compareElectricityRates(800, 18, rate)).toThrow();
  });
  it("keeps all 50 states, their snapshot values, ranking and download consistent", () => {
    expect(rankedStates).toHaveLength(50);
    expect(new Set(rankedStates.map((s) => s.state)).size).toBe(50);
    expect(rankedStates.slice(0, 6).map((s) => s.state)).toEqual([
      "Hawaii",
      "Idaho",
      "Washington",
      "New Hampshire",
      "Maryland",
      "Virginia",
    ]);
    // The guide is dated June 2026 and reads only its own file. The live tool snapshot moves on
    // with each EIA release, so the two must agree only while they cover the same month.
    expect(juneComparison.currentPeriod).toBe("2026-06");
    expect(juneComparison.released).toBe("2026-08-26");
    expect(rankedStates.find((s) => s.state === "Hawaii")?.current).toBe(52.72);
    expect(rankedStates.find((s) => s.state === "Idaho")?.current).toBe(14.37);
    if (snapshot.sourcePeriod === juneComparison.currentPeriod)
      for (const r of rankedStates)
        expect(snapshot.rates.find((s) => s.state === r.state)?.value).toBe(r.current);
    const lines = readFileSync("public/reference/electricity-rate-comparison-june-2026.csv", "utf8")
      .trim()
      .split("\n");
    expect(lines).toHaveLength(51);
    for (const line of lines.slice(1)) {
      const [state, before, after, percent, delta] = line.split(",");
      const row = rankedStates.find((r) => r.state === state)!;
      expect([Number(before), Number(after)]).toEqual([row.previous, row.current]);
      expect(percent).toBe(row.percent.toFixed(1));
      expect(Number(delta)).toBe(compareElectricityRates(1000, row.previous, row.current).change);
    }
    expect(priceChange(41.41, 45.95).toFixed(1)).toBe("11.0");
    expect(priceChange(16.91, 18.16).toFixed(1)).toBe("7.4");
    expect(rateComparison.yearToDate.rows).toHaveLength(6);
  });
  it("preserves appliance intent and registers every external guide source", () => {
    expect(guideForTool("electricity").slug).toBe("energyguide-appliance-cost");
    const g = guides.find((g) => g.slug === "electricity-rates-by-state-2026")!;
    for (const source of g.sources.filter((s) => !s.url.includes("realcosttools.online")))
      expect(sourceRegistry.some((r) => r.url === source.url)).toBe(true);
    for (const section of g.sections) {
      for (const i of section.sourceIndexes ?? []) expect(g.sources[i]).toBeDefined();
      for (const row of section.table?.rows ?? [])
        expect(row).toHaveLength(section.table!.headers.length);
    }
  });
  it("loads a state, calculates both costs and clears stale output when edited", () => {
    render(<ElectricityRateComparison />);
    fireEvent.change(screen.getByLabelText("Rate source"), { target: { value: "Hawaii" } });
    fireEvent.submit(screen.getByRole("form", { name: "Compare electricity rates" }));
    expect(screen.getByText("$117.60 more per month")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Monthly electricity use (kWh)"), {
      target: { value: "" },
    });
    expect(screen.queryByText("$117.60 more per month")).not.toBeInTheDocument();
    fireEvent.submit(screen.getByRole("form", { name: "Compare electricity rates" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter usage and both rates");
  });
  it("labels manual rates as custom and displays decreases honestly", () => {
    render(<ElectricityRateComparison />);
    fireEvent.change(screen.getByLabelText("Earlier rate (¢/kWh)"), { target: { value: "20" } });
    fireEvent.change(screen.getByLabelText("Later rate (¢/kWh)"), { target: { value: "18" } });
    expect(screen.getByLabelText("Rate source")).toHaveValue("custom");
    fireEvent.submit(screen.getByRole("form", { name: "Compare electricity rates" }));
    expect(screen.getByText("$20.00 less per month")).toBeInTheDocument();
  });
});
