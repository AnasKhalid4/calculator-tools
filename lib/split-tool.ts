import { calculateSplit } from "./calculations/split";
import { people, type SplitInput } from "./validation/split-schema";
import { money } from "./format";
import type { ResultView } from "./results";
import type { FieldSpec } from "./form-specs";

export const splitDefault: SplitInput = {
  count: 2,
  rent: 1800,
  utilities: 100,
  ...Object.fromEntries(
    people.flatMap((id) => [
      ["area" + id, null],
      ["income" + id, null],
      ["extra" + id, 0],
    ]),
  ),
  areaA: 150,
  areaB: 100,
  incomeA: 3000,
  incomeB: 4500,
  extraA: 75,
};
export const sharedFields: FieldSpec[] = [
  {
    key: "count",
    label: "People sharing rent",
    options: people.slice(1).map((_, i) => ({ value: String(i + 2), label: String(i + 2) })),
  },
  {
    key: "rent",
    label: "Total monthly rent",
    min: 0.01,
    unit: "$",
    hint: "Leave out bills you enter separately.",
  },
  {
    key: "utilities",
    label: "Shared monthly bills",
    unit: "$",
    hint: "Split equally. Enter 0 if included in rent.",
  },
];
export const personFields = (id: string): FieldSpec[] => [
  { key: "area" + id, label: id + "’s bedroom area", unit: "sq ft", optional: true },
  { key: "income" + id, label: id + "’s monthly take-home pay", unit: "$", optional: true },
  {
    key: "extra" + id,
    label: id + "’s personal monthly charge",
    unit: "$",
    hint: "Only for " + id + ", such as separate parking. Enter 0 for none.",
  },
];
export function normalizeSplit(raw: Record<string, unknown>) {
  const count = Number(raw.count);
  const out: Record<string, number | null> = {};
  for (const key of Object.keys(splitDefault)) {
    const v = raw[key],
      inactive = people.slice(count).includes(key.slice(-1));
    const optional = key.startsWith("area") || key.startsWith("income");
    out[key] = inactive
      ? optional
        ? null
        : 0
      : v === "" || v == null
        ? optional
          ? null
          : NaN
        : Number(v);
  }
  return out;
}
export const dollars = (n: number) => money(n, 2);
export function splitResult(input: unknown): ResultView {
  const r = calculateSplit(input);
  const show = (list: number[] | null, i: number) => (list ? dollars(list[i]) : "—");
  const note = [
    !r.area && "For room size, enter a positive area for everyone.",
    !r.income && "For income, enter everyone’s take-home pay with a total above zero.",
  ]
    .filter(Boolean)
    .join(" ");
  const metric = (label: string, value: number) => ({ label, value: dollars(value) });
  return {
    primary: r.total,
    label: "Total rent, bills and personal charges",
    unit: "per month",
    interpretation:
      "Read down one column to cover the full bill. Only rent changes. Shared bills split evenly and personal charges stay with their owner. " +
      note,
    metrics: r.ids.map((id, i) => metric(id + " with equal rent", r.equal[i])),
    table: {
      caption:
        "Monthly totals per person, including bills. A dash means a method needs more information.",
      headers: ["Person", "Equal", "Room size", "Income"],
      rows: r.ids.map((id, i) => [id, dollars(r.equal[i]), show(r.area, i), show(r.income, i)]),
    },
    breakdownTitle: "Rent and bills with equal rent",
    breakdown: r.ids.flatMap((id, i) => [
      metric(id + " rent", r.rent[i]),
      metric(id + " shared bills", r.bills[i]),
      metric(id + " personal charge", r.extras[i]),
    ]),
    math: r.ids.map(
      (id, i) =>
        id +
        " with equal rent pays " +
        dollars(r.rent[i]) +
        " rent + " +
        dollars(r.bills[i]) +
        " shared bills + " +
        dollars(r.extras[i]) +
        " personal charges = " +
        dollars(r.equal[i]) +
        ".",
    ),
    warnings: [
      "Room size uses only the bedroom area assigned to each person. Income uses monthly take-home pay. Neither method changes your lease.",
      "Rent and shared bills each give leftover cents to the largest fractional shares first, then in letter order for ties.",
    ],
    insightTitle: "How much does the choice change each person’s bill?",
    insights: r.ids.map((id, i) => {
      const amounts = [r.equal[i], r.area?.[i], r.income?.[i]].filter(
        (v): v is number => v !== undefined,
      );
      return metric(
        id + " highest minus lowest available total",
        Math.round((Math.max(...amounts) - Math.min(...amounts)) * 100) / 100,
      );
    }),
    comparisonValue: r.total,
    comparisonLabel: "Monthly household total",
  };
}
