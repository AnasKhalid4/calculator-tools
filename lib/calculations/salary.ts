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

/** Weeks with overtime: paid weeks off have no hours worked, so no overtime is earned in them. */
export const overtimeWeeks = (d: Pick<PayInput, "weeks" | "weeksOff">) =>
  D.max(0, new D(d.weeks).minus(d.weeksOff ?? 0));

/**
 * Yearly pay before tax for any pay unit, on the hours and paid weeks given. Hourly pay: every
 * paid week at the straight rate for the usual hours (paid weeks off included), plus the federal
 * overtime premium in the weeks actually worked.
 */
export function annualPay(
  d: Pick<PayInput, "amount" | "period" | "hours" | "weeks" | "overtime" | "weeksOff">,
) {
  if (d.period !== "hour") return new D(d.amount).mul(periodsPerYear(d.period, d.weeks));
  // The same rate × hours × weeks the rent tool uses, plus the overtime premium each week worked.
  const premium = hourlyWeek(d.amount, d.hours, d.overtime).premium.mul(overtimeWeeks(d));
  return annualFromHourly(d.amount, d.hours, d.weeks).plus(premium);
}

/** Monday-to-Friday days in a calendar year (U.S. calendar dates, no holidays taken out). */
export function weekdaysInYear(year: number) {
  let count = 0;
  for (let day = new Date(Date.UTC(year, 0, 1)); day.getUTCFullYear() === year;) {
    const weekday = day.getUTCDay();
    if (weekday !== 0 && weekday !== 6) count++;
    day = new Date(day.getTime() + 86400000);
  }
  return count;
}

/** Pay per hour when a yearly amount is spread over a given number of hours. */
export const perHourOf = (annual: Decimal.Value, yearHours: Decimal.Value) =>
  new D(annual).div(yearHours);

/**
 * The hourly wage that pays the same in a year as `annual`, for the same hours and paid weeks.
 * With federal overtime, each hour over 40 counts one and a half times.
 */
export function breakEvenHourly(
  annual: Decimal.Value,
  hours: number,
  weeks: Decimal.Value,
  overtime: PayInput["overtime"],
) {
  const extra = overtime === "federal" ? Math.max(0, hours - overtimeThreshold) : 0;
  const paidEquivalentHours = new D(hours).plus(new D(extra).mul(overtimeMultiple - 1));
  return new D(annual).div(paidEquivalentHours.mul(weeks));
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
    overtimeYearly: week ? week.premium.mul(overtimeWeeks(d)).toNumber() : 0,
    straightWeek: week?.straight.toNumber() ?? null,
    /** Pay for a week actually worked: straight time plus any overtime premium. */
    workedWeekPay: week?.total.toNumber() ?? null,
    overtimePremiumWeek: week?.premium.toNumber() ?? 0,
    /** Five workdays a week: per-day pay = per paid week of straight hours ÷ 5. */
    perWorkday: annual.div(d.weeks).div(5).toNumber(),
    hoursRows,
  };
}
