import type Decimal from "decimal.js";
import { paySchema, type PayInput, type PayPeriod } from "../validation/pay-schema";
import { D } from "./shared";
import { annualFromHourly } from "./pay";

/** A 40-hour week for 52 weeks: the conversion most pay calculators and job ads assume. */
export const standardYearHours = 2080;
/** Federal overtime: hours over 40 in a workweek at not less than time and one-half (DOL). */
export const overtimeThreshold = 40;
export const overtimeMultiple = 1.5;
/** Weekly hours shown in the comparison table, plus the visitor's own. */
export const tableHours = [20, 25, 30, 32, 35, 40, 45, 50, 55, 60];

/** Paychecks a year for pay quoted per period. Weekly pay counts only the weeks you're paid. */
export function periodsPerYear(period: Exclude<PayPeriod, "hour">, paidWeeks: Decimal.Value) {
  if (period === "week") return new D(paidWeeks);
  return new D({ biweek: 26, semimonth: 24, month: 12, year: 1 }[period]);
}

/** One paid week at an hourly rate, with or without federal overtime for hours over 40. */
export function hourlyWeek(rate: number, hours: number, overtime: PayInput["overtime"]) {
  const extra = overtime === "federal" ? Math.max(0, hours - overtimeThreshold) : 0;
  const straight = new D(rate).mul(hours);
  const premium = new D(rate).mul(overtimeMultiple - 1).mul(extra);
  return { straight, premium, total: straight.plus(premium), overtimeHours: extra };
}

/** Yearly pay before tax for any pay unit, on the hours and paid weeks given. */
export function annualPay(d: Pick<PayInput, "amount" | "period" | "hours" | "weeks" | "overtime">) {
  if (d.period !== "hour") return new D(d.amount).mul(periodsPerYear(d.period, d.weeks));
  // The same rate × hours × weeks the rent tool uses, plus the overtime premium each paid week.
  const premium = hourlyWeek(d.amount, d.hours, d.overtime).premium.mul(d.weeks);
  return annualFromHourly(d.amount, d.hours, d.weeks).plus(premium);
}

export function calculatePay(input: PayInput) {
  const d = paySchema.parse(input);
  const hourly = d.period === "hour";
  const annual = annualPay(d);
  const week = hourly ? hourlyWeek(d.amount, d.hours, d.overtime) : null;
  const paidHours = new D(d.hours).mul(d.weeks);
  const workedWeeks = new D(d.weeks).minus(d.weeksOff);
  const workedHours = new D(d.hours).plus(d.unpaidHours).mul(workedWeeks);
  // The same pay at other weekly hours: yearly pay for an hourly rate, the hourly rate for a
  // fixed amount (a salary or a paycheck doesn't change with the hours).
  const hoursRows = [...new Set([...tableHours, d.hours])]
    .filter((h) => h <= 168)
    .sort((a, b) => a - b)
    .map((h) => {
      const yearly = annualPay({ ...d, hours: h });
      return {
        hours: h,
        annual: yearly.toNumber(),
        monthly: yearly.div(12).toNumber(),
        perHour: yearly.div(new D(h).mul(d.weeks)).toNumber(),
      };
    });
  return {
    hourly,
    annual: annual.toNumber(),
    monthly: annual.div(12).toNumber(),
    semimonthly: annual.div(24).toNumber(),
    biweekly: annual.div(26).toNumber(),
    weeklyAverage: annual.div(52).toNumber(),
    perPaidWeek: annual.div(d.weeks).toNumber(),
    paidHours: paidHours.toNumber(),
    perPaidHour: annual.div(paidHours).toNumber(),
    workedWeeks: workedWeeks.toNumber(),
    workedHours: workedHours.toNumber(),
    perWorkedHour: annual.div(workedHours).toNumber(),
    standardHourly: annual.div(standardYearHours).toNumber(),
    overtimeHours: week?.overtimeHours ?? 0,
    overtimeYearly: week ? week.premium.mul(d.weeks).toNumber() : 0,
    straightWeek: week?.straight.toNumber() ?? null,
    hoursRows,
  };
}
