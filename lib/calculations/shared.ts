import Decimal from "decimal.js";
export const D = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
export const sum = (values: number[]) => values.reduce((s, v) => s.plus(v), new D(0)).toNumber();
export function loan(principal: number, apr: number, term: number, horizonMonths: number) {
  if (
    ![principal, apr, term, horizonMonths].every(Number.isFinite) ||
    principal < 0 ||
    apr < 0 ||
    apr > 100 ||
    !Number.isInteger(term) ||
    term < 1 ||
    term > 120 ||
    !Number.isInteger(horizonMonths) ||
    horizonMonths < 0
  )
    throw new Error("Enter a valid loan principal, APR, term, and horizon.");
  const p = new D(principal),
    r = new D(apr).div(1200),
    pow = r.plus(1).pow(term);
  const payment =
    r.isZero() || pow.minus(1).isZero() ? p.div(term) : p.mul(r).mul(pow).div(pow.minus(1));
  let balance = p,
    interest = new D(0);
  for (let m = 0; m < Math.min(term, horizonMonths); m++) {
    const charge = balance.mul(r);
    interest = interest.plus(charge);
    balance = D.max(0, balance.plus(charge).minus(payment));
  }
  return {
    payment: payment.toNumber(),
    interest: interest.toNumber(),
    balance: horizonMonths >= term ? 0 : balance.toNumber(),
    totalInterest: payment.mul(term).minus(p).toNumber(),
  };
}

export function finiteRatio(numerator: Decimal.Value, denominator: Decimal.Value, multiplier = 1) {
  const base = new D(denominator);
  if (base.isZero()) return null;
  const value = new D(numerator).div(base).mul(multiplier).toNumber();
  return Number.isFinite(value) ? value : null;
}
