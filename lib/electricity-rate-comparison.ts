import data from "../data/electricity-rate-comparison-june-2026.json";
import { calculateElectricity } from "./calculations/electricity";
import { electricityDefault } from "./defaults";
import { D } from "./calculations/shared";

export const rateComparison = data;
export const priceChange = (previous: number, current: number) =>
  new D(current).minus(previous).div(previous).mul(100).toNumber();
export const rankedStates = data.rows
  .filter((r) => r.state !== "District of Columbia" && r.state !== "U.S. benchmark")
  .map((r) => ({ ...r, percent: priceChange(r.previous, r.current) }))
  .sort((a, b) => b.percent - a.percent || a.state.localeCompare(b.state));

// Adapt one month's constant consumption to the existing annual-kWh model.
// Annual output is a 12-identical-month sensitivity scenario, never a forecast.
export function compareElectricityRates(monthlyKwh: number, previous: number, current: number) {
  if (!Number.isFinite(monthlyKwh) || monthlyKwh < 0 || monthlyKwh > 1_000_000)
    throw new Error("Enter monthly usage between 0 and 1,000,000 kWh.");
  const input = {
    ...electricityDefault,
    appliances: [
      {
        ...electricityDefault.appliances[0],
        mode: "annual" as const,
        name: "Combined consumption",
        annualKwh: new D(monthlyKwh).mul(12).toNumber(),
        quantity: 1,
      },
    ],
    alternativeAnnualKwh: null,
  };
  const earlier = calculateElectricity({ ...input, rate: previous });
  const later = calculateElectricity({ ...input, rate: current });
  return {
    earlier: earlier.monthlyCost,
    later: later.monthlyCost,
    change: new D(later.monthlyCost).minus(earlier.monthlyCost).toNumber(),
    annualChange: new D(later.annualCost).minus(earlier.annualCost).toNumber(),
  };
}
