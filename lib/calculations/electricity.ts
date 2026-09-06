import {
  electricitySchema,
  applianceSchema,
  type ElectricityInput,
  type ApplianceInput,
} from "../validation/schemas";
import { D, finiteRatio } from "./shared";
export function calculateAppliance(input: ApplianceInput, rateCents: number) {
  const d = applianceSchema.parse(input);
  if (!Number.isFinite(rateCents) || rateCents < 0 || rateCents > 1000)
    throw new Error("Enter a valid electricity rate.");
  const annual =
    d.mode === "annual"
      ? new D(d.annualKwh).mul(d.quantity)
      : new D(d.watts)
          .div(1000)
          .mul(d.hours)
          .mul(d.quantity)
          .mul(
            d.schedule === "weekly"
              ? new D(d.daysWeek).mul("365.2425").div(7)
              : new D(d.days).mul(12),
          );
  const cost = annual.mul(rateCents).div(100);
  return {
    id: d.id,
    name: d.name,
    annualKwh: annual.toNumber(),
    monthlyKwh: annual.div(12).toNumber(),
    annualCost: cost.toNumber(),
    monthlyCost: cost.div(12).toNumber(),
  };
}
export function calculateElectricity(input: ElectricityInput) {
  const d = electricitySchema.parse(input);
  const rows = d.appliances
    .map((a) => calculateAppliance(a, d.rate))
    .sort((a, b) => b.monthlyCost - a.monthlyCost);
  const annualKwh = rows.reduce((s, a) => s.plus(a.annualKwh), new D(0)),
    annualCost = annualKwh.mul(d.rate).div(100);
  const current = calculateAppliance(d.appliances[0], d.rate),
    alternative =
      d.alternativeAnnualKwh === null
        ? null
        : new D(d.alternativeAnnualKwh).mul(d.appliances[0].quantity).mul(d.rate).div(100);
  return {
    rows: rows.map((r) => ({
      ...r,
      share: annualKwh.isZero() ? 0 : new D(r.annualKwh).div(annualKwh).mul(100).toNumber(),
    })),
    annualKwh: annualKwh.toNumber(),
    monthlyKwh: annualKwh.div(12).toNumber(),
    annualCost: annualCost.toNumber(),
    monthlyCost: annualCost.div(12).toNumber(),
    comparison:
      alternative === null
        ? null
        : {
            current: current.annualCost,
            alternative: alternative.toNumber(),
            annualSavings: new D(current.annualCost).minus(alternative).toNumber(),
            monthlySavings: new D(current.annualCost).minus(alternative).div(12).toNumber(),
            percent: finiteRatio(
              new D(current.annualCost).minus(alternative),
              current.annualCost,
              100,
            ),
          },
  };
}
