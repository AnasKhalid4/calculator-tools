import energy from "../data/state-energy-prices.json";
import { calculateElectricity } from "./calculations/electricity";
import { electricityDefault } from "./defaults";
import { D } from "./calculations/shared";

const month = (period: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(period + "-15T12:00:00Z"),
  );
/** The same month a year apart, for every state, D.C. and the U.S. average. */
export const rateComparison = {
  earlier: month(energy.electricity.previousPeriod),
  later: month(energy.electricity.currentPeriod),
  rows: [
    { state: "U.S. average", previous: energy.us.previous, current: energy.us.current },
    ...energy.states.map(({ state, previous, current }) => ({ state, previous, current })),
  ],
};

// One month's kWh priced at two rates with the calculator's engine. The yearly figure repeats that
// month twelve times.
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
