import { calculatePay, breakEvenHourly, perHourOf, weekdaysInYear } from "./calculations/salary";
import { payToolDefault } from "./salary-tool";
import type { PayInput } from "./validation/pay-schema";

// Shared by the pay guide and its worked example. Every wage and salary is an example, not an
// average for any job or place; every amount is computed here with the salary ↔ hourly engine.
export const pay = (over: Partial<PayInput> = {}) => calculatePay({ ...payToolDefault, ...over });
export const salary = (amount: number, over: Partial<PayInput> = {}) =>
  pay({ amount, period: "year", ...over });

export const usd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
/** Whole dollars for round amounts in prose and headings ($41,600). */
export const usd0 = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
export const count = (n: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(n);

// --- Salary to hourly
export const salaries = [
  30000, 35000, 40000, 45000, 50000, 55000, 60000, 65000, 70000, 75000, 80000, 90000, 100000,
  120000, 150000,
];
export const salaryRows = salaries.map((amount) => ({
  amount,
  at40: salary(amount),
  at45: salary(amount, { hours: 45 }),
  at50: salary(amount, { hours: 50 }),
}));
export const sixty = salaryRows.find((r) => r.amount === 60000)!;

// --- Hourly to salary
export const wages = [15, 16, 18, 20, 22, 25, 28, 30, 35, 40, 50];
export const wageRows = wages.map((amount) => ({
  amount,
  full: pay({ amount }),
  fifty: pay({ amount, weeks: 50 }),
  thirtyTwo: pay({ amount, hours: 32 }),
  overtime45: pay({ amount, hours: 45, overtime: "federal" }),
}));
export const twenty = wageRows.find((r) => r.amount === 20)!;

// --- What full-time workers earn: BLS, Usual Weekly Earnings, third quarter 2026
// (USDL-26-1604, released 21 October 2026; not seasonally adjusted medians).
export const blsWeekly = {
  all: 1232,
  highSchool: 993,
  someCollege: 1140,
  bachelors: 1752,
};
export const sixtyBelowMedian = ((blsWeekly.all - sixty.at40.perPaidWeek) / blsWeekly.all) * 100;

// --- Hours in a work year. Holiday dates: OPM's 2027 schedule (11 dates on weekdays once weekend
// holidays are moved) plus New Year's Day 2028, observed on Friday, December 31, 2027.
export const workYear = {
  weekdays2027: weekdaysInYear(2027),
  holidays2027: 12,
  vacationDays: 10,
};
export const calendarHours = workYear.weekdays2027 * 8;
export const holidayHours = (workYear.weekdays2027 - workYear.holidays2027) * 8;
export const vacationHours =
  (workYear.weekdays2027 - workYear.holidays2027 - workYear.vacationDays) * 8;
export const perHour = (hours: number) => perHourOf(60000, hours).toNumber();

// --- Break-even hourly wage, with federal overtime over 40 hours
export const breakEven = [40000, 50000, 60000, 75000, 90000].map((amount) => ({
  amount,
  at40: breakEvenHourly(amount, 40, 52, "federal").toNumber(),
  at45: breakEvenHourly(amount, 45, 52, "federal").toNumber(),
  at50: breakEvenHourly(amount, 50, 52, "federal").toNumber(),
  at45straight: breakEvenHourly(amount, 45, 52, "none").toNumber(),
}));
export const sixtyBreakEven = breakEven.find((r) => r.amount === 60000)!;

// --- Two example offers
export const offerA = salary(60000, { hours: 45, weeksOff: 3 });
export const offerBWage = 26;
export const offerB = pay({ amount: offerBWage, hours: 45, weeks: 50, overtime: "federal" });
export const offerBShort = pay({ amount: offerBWage, hours: 40, weeks: 50, overtime: "federal" });
