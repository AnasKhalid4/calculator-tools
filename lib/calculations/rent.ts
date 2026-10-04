import { rentSchema, type RentInput } from "../validation/schemas";
import { D, sum, finiteRatio } from "./shared";
import { annualFromHourly } from "./pay";
export function proratedRent(
  rent: number,
  mode: RentInput["proration"],
  date: string,
  custom: number,
) {
  if (mode === "full") return { amount: rent, days: null, monthDays: null };
  if (mode === "custom") return { amount: custom, days: null, monthDays: null };
  const dt = new Date(date + "T12:00:00Z");
  if (!Number.isFinite(dt.getTime()) || dt.toISOString().slice(0, 10) !== date)
    throw new Error("Enter a valid move-in date.");
  const actualDays = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0)).getUTCDate();
  const monthDays = mode === "thirty" ? 30 : actualDays;
  const days =
    mode === "thirty"
      ? Math.max(1, 31 - Math.min(dt.getUTCDate(), 30))
      : actualDays - dt.getUTCDate() + 1;
  return { amount: new D(rent).div(monthDays).mul(days).toNumber(), days, monthDays };
}
export function calculateRent(input: RentInput) {
  const d = rentSchema.parse(input);
  const gross = (
    d.incomePeriod === "hourly" ? annualFromHourly(d.income, d.hours, d.weeks) : new D(d.income)
  ).div(d.incomePeriod === "monthly" ? 1 : 12);
  const housing = sum([d.utilities, d.insurance, d.parking, d.otherHousing]);
  const benchmark = gross.mul(d.benchmark).div(100),
    standard = gross.mul(0.3);
  const rentBenchmark = D.max(0, benchmark.minus(housing));
  const cashFlow =
    d.takeHome === null
      ? null
      : new D(d.takeHome).minus(d.debt).minus(d.essentials).minus(d.savings).minus(housing);
  const due = proratedRent(d.rent, d.proration, d.moveDate, d.customRent);
  const deposits = sum([d.security, d.petDeposit, d.parkingDeposit]);
  const fees = sum([d.application, d.admin, d.holding, d.petFee]);
  const setup = sum([d.utilitySetup, d.moving, d.insuranceUpfront, d.other]);
  const subtotal = sum([due.amount, deposits, fees, setup, d.lastMonth, d.petRent]);
  const signedTotal = new D(subtotal).minus(d.credits);
  return {
    gross: gross.toNumber(),
    housing,
    benchmark: benchmark.toNumber(),
    standard: standard.toNumber(),
    rentBenchmark: rentBenchmark.toNumber(),
    conservative: D.max(0, gross.mul(0.25).minus(housing)).toNumber(),
    cashFlow: cashFlow?.toNumber() ?? null,
    remaining: cashFlow?.minus(d.rent).toNumber() ?? null,
    housingShare: finiteRatio(new D(d.rent).plus(housing), gross, 100),
    due,
    deposits,
    fees,
    setup,
    subtotal,
    moveIn: D.max(0, signedTotal).toNumber(),
    unusedCredit: D.max(0, signedTotal.negated()).toNumber(),
    multiple: D.max(0, signedTotal).div(d.rent).toNumber(),
    benchmarkOverage: D.max(0, new D(housing).minus(benchmark)).toNumber(),
  };
}
