import { calculatePay } from "./calculations/salary";
import { payToolDefault } from "./salary-tool";
import type { PayInput } from "./validation/pay-schema";

// Shared by the week 02 pay guides. Every wage and salary in them is an example, not an average
// for any job or place; every amount is computed here with the salary ↔ hourly engine.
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

/** Date the pay guides' sources and calculations were checked (U.S. date). */
export const payGuidesChecked = "September 27, 2026";
