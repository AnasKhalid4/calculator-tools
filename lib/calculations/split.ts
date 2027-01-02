import { D, sum } from "./shared";
import { people, splitSchema, type SplitInput } from "../validation/split-schema";

// Floor shares in cents. Compare integer remainders, avoiding rounded ratios even for ties.
function allocate(amount: number, weights: number[]) {
  const cents = new D(amount).times(100);
  const units = weights.map((w) => new D(w).times(100));
  const divisor = D.sum(...units);
  const rows = units.map((w, i) => {
    const product = cents.times(w);
    return { i, base: product.divToInt(divisor).toNumber(), rem: product.mod(divisor) };
  });
  const shares = rows.map((r) => r.base);
  const left = cents.minus(sum(shares)).toNumber();
  for (const row of rows.sort((a, b) => b.rem.cmp(a.rem) || a.i - b.i).slice(0, left))
    shares[row.i]++;
  return shares.map((c) => c / 100);
}
export function calculateSplit(input: unknown) {
  const d = splitSchema.parse(input) as SplitInput;
  const ids = people.slice(0, d.count);
  const equal = ids.map(() => 1);
  const bills = allocate(d.utilities, equal);
  const extras = ids.map((id) => d["extra" + id]!);
  const add = (rent: number[]) => rent.map((v, i) => sum([v, bills[i], extras[i]]));
  function weighted(key: "area" | "income") {
    const values = ids.map((id) => d[key + id]);
    if (
      values.some((v) => v === null || (key === "area" && v === 0)) ||
      !values.some((v) => v! > 0)
    )
      return null;
    return allocate(d.rent, values as number[]);
  }
  const rent = allocate(d.rent, equal),
    area = weighted("area"),
    income = weighted("income");
  return {
    ids,
    rent,
    bills,
    extras,
    equal: add(rent),
    area: area && add(area),
    income: income && add(income),
    total: sum([d.rent, d.utilities, ...extras]),
  };
}
