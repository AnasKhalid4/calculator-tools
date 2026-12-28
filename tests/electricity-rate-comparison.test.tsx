// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import energy from "../data/state-energy-prices.json";
import { compareElectricityRates, rateComparison } from "../lib/electricity-rate-comparison";
import { ElectricityRateComparison } from "../components/electricity-rate-comparison";

afterEach(cleanup);
const hawaii = energy.states.find((s) => s.state === "Hawaii")!;
const dollars = (n: number) =>
  "$" + (Math.round(Math.abs(n) * 100 + 1e-7) / 100).toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ",");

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
  it("rejects invalid inputs instead of returning a financial result", () => {
    for (const kwh of [-1, NaN, Infinity, 1000001])
      expect(() => compareElectricityRates(kwh, 18, 20)).toThrow();
    for (const rate of [-1, NaN, Infinity, 1001])
      expect(() => compareElectricityRates(800, 18, rate)).toThrow();
  });
  it("offers the U.S. average first, then every state and D.C.", () => {
    expect(rateComparison.rows.map((r) => r.state)).toEqual([
      "U.S. average",
      ...energy.states.map((s) => s.state),
    ]);
    expect(rateComparison.rows[0]).toMatchObject({
      previous: energy.us.previous,
      current: energy.us.current,
    });
  });
  it("loads a state, calculates both costs and clears stale output when edited", () => {
    render(<ElectricityRateComparison />);
    fireEvent.change(screen.getByLabelText("State"), { target: { value: "Hawaii" } });
    fireEvent.submit(screen.getByRole("form", { name: "Compare electricity rates" }));
    // 1,000 kWh at each month's price, in cents.
    const change = (hawaii.current - hawaii.previous) * 10;
    const answer = `${dollars(change)} ${change < 0 ? "less" : "more"} per month`;
    expect(screen.getByText(answer)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Monthly electricity use (kWh)"), {
      target: { value: "" },
    });
    expect(screen.queryByText(answer)).not.toBeInTheDocument();
    fireEvent.submit(screen.getByRole("form", { name: "Compare electricity rates" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter usage and both rates");
  });
  it("labels typed prices as the visitor's own and shows decreases honestly", () => {
    render(<ElectricityRateComparison />);
    fireEvent.change(screen.getByLabelText("Earlier price (¢ per kWh)"), {
      target: { value: "20" },
    });
    fireEvent.change(screen.getByLabelText("Later price (¢ per kWh)"), { target: { value: "18" } });
    expect(screen.getByLabelText("State")).toHaveValue("custom");
    fireEvent.submit(screen.getByRole("form", { name: "Compare electricity rates" }));
    expect(screen.getByText("$20.00 less per month")).toBeInTheDocument();
  });
});
