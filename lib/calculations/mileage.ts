import irs from "../../data/irs-mileage-rates.json";
import { mileageSchema, type MileageInput } from "../validation/mileage-schema";
import { D } from "./shared";
import { fuelCost } from "./fuel";

/** The IRS business rate, in cents a mile, for a date range in data/irs-mileage-rates.json. */
export const irsRate = (period: string) => irs.periods.find((p) => p.id === period)!.business;

export function calculateMileage(input: MileageInput) {
  const d = mileageSchema.parse(input);
  const lines = [
    { period: d.period, miles: d.miles },
    ...(d.miles2 > 0 ? [{ period: d.period2, miles: d.miles2 }] : []),
  ].map((line) => {
    const irsCents = irsRate(line.period);
    const paidCents = d.rateSource === "irs" ? irsCents : d.rate;
    return {
      ...line,
      irsCents,
      paidCents,
      paid: new D(line.miles).mul(paidCents).div(100),
      atIrs: new D(line.miles).mul(irsCents).div(100),
    };
  });
  const total = (pick: (line: (typeof lines)[number]) => InstanceType<typeof D>) =>
    lines.reduce((sum, line) => sum.plus(pick(line)), new D(0));
  const miles = total((l) => new D(l.miles)),
    mileagePay = total((l) => l.paid),
    atIrs = total((l) => l.atIrs),
    // Compared date range by date range: only the part above the IRS rate counts as wages.
    aboveIrs = total((l) => D.max(0, l.paid.minus(l.atIrs))),
    belowIrs = total((l) => D.max(0, l.atIrs.minus(l.paid))),
    tollsBack = new D(d.tollsPaid === "yes" ? d.tolls : 0),
    paid = mileagePay.plus(tollsBack),
    gas = fuelCost(miles, d.mpg, d.gas),
    upkeep = miles.mul(d.upkeep).div(100),
    cost = gas.plus(upkeep).plus(d.tolls),
    gasCents = new D(d.gas).div(d.mpg).mul(100);
  /** What a single rate for all the miles would leave. */
  const atRate = (cents: number) => {
    const pay = miles.mul(cents).div(100);
    return {
      cents,
      paid: pay.toNumber(),
      left: pay.plus(tollsBack).minus(cost).toNumber(),
    };
  };
  return {
    lines: lines.map((l) => ({ ...l, paid: l.paid.toNumber(), atIrs: l.atIrs.toNumber() })),
    miles: miles.toNumber(),
    mileagePay: mileagePay.toNumber(),
    tollsBack: tollsBack.toNumber(),
    paid: paid.toNumber(),
    gas: gas.toNumber(),
    upkeep: upkeep.toNumber(),
    tolls: d.tolls,
    cost: cost.toNumber(),
    left: paid.minus(cost).toNumber(),
    atIrs: atIrs.toNumber(),
    aboveIrs: aboveIrs.toNumber(),
    belowIrs: belowIrs.toNumber(),
    /** Cents a mile. */
    gasCents: gasCents.toNumber(),
    breakEvenCents: gasCents.plus(d.upkeep).toNumber(),
    atRate,
  };
}
