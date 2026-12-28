// Number formats shared by every tool. Kept apart from lib/results.ts so a tool's own code can
// format money without importing every other tool's engine.
export const money = (n: number, digits = 0) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Object.is(n, -0) ? 0 : n);
export const number = (n: number, digits = 1) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(n);
/** Whole cents for "about 29 cents". The hair added makes an exact half round up, as it does on paper. */
export const wholeCents = (dollars: number) => Math.round(dollars * 100 + 1e-7);
