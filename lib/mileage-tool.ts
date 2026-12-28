import irs from "../data/irs-mileage-rates.json";
import { calculateMileage, irsRate } from "./calculations/mileage";
import { mileageSchema, type MileageInput } from "./validation/mileage-schema";
import { usGas, gasWeek, perGallon } from "./trip-tool";
import { money, number } from "./format";
import { longDate } from "./catalog";
import type { ResultView, Metric } from "./results";
import { formFields, type FormSpec } from "./form-specs";

// Everything the mileage reimbursement calculator needs apart from React. The page and tests import
// it on the server; components/calculator/mileage-calculator.tsx is the only client code that does.

const monthName = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" }).format(
    new Date(iso + "T12:00:00Z"),
  );
/** "July to December 2026", or "2025" for a whole year. */
export function periodName(id: string) {
  const p = irs.periods.find((x) => x.id === id)!;
  const year = p.from.slice(0, 4);
  return p.from.endsWith("-01-01") && p.to.endsWith("-12-31")
    ? year
    : `${monthName(p.from)} to ${monthName(p.to)} ${year}`;
}
export { irsRate };
export const irsPeriods = irs.periods;
export const irsLatest = irs.periods[0];
// The IRS posts the new notice before it adds the year to the historical table.
export const irsUrl = (period: string) =>
  period === irsLatest.id ? irs.sourceUrl : irs.historyUrl;
/** "76¢", "72.5¢" */
export const perMile = (cents: number, digits = 2) => number(cents, digits) + "¢";

// AAA's 2026 average for maintenance, repairs and tires (see aaaCosts in lib/sources.ts).
export const aaaUpkeepCents = 11.7;
// The calculator opens on an illustrative month of work driving, not an average.
export const mileageToolDefault: MileageInput = {
  miles: 500,
  period: irsLatest.id,
  rateSource: "irs",
  rate: irsLatest.business,
  mpg: 30,
  gas: usGas.value,
  upkeep: aaaUpkeepCents,
  tolls: 0,
  tollsPaid: "yes",
  miles2: 0,
  period2: irs.periods[1].id,
};

const periodOptions = irs.periods.map((p) => ({ value: p.id, label: periodName(p.id) }));
export const mileageForm: FormSpec = {
  main: [
    { key: "miles", label: "Work miles you drove", unit: "miles", max: 200000 },
    { key: "period", label: "When you drove them", options: periodOptions },
    {
      key: "rateSource",
      label: "You’re paid at",
      options: [
        { value: "irs", label: "The IRS rate" },
        { value: "own", label: "My employer’s own rate" },
      ],
    },
    { key: "rate", label: "Rate per mile", unit: "¢ / mile", max: 500 },
    { key: "mpg", label: "Your car’s fuel economy", unit: "MPG", min: 0.1, max: 300 },
    {
      key: "gas",
      label: "Gas price per gallon",
      unit: "$ / gal",
      max: 100,
      hint: `EIA’s U.S. average for the week of ${gasWeek}.`,
    },
    {
      key: "upkeep",
      label: "Maintenance, repairs and tires",
      unit: "¢ / mile",
      max: 500,
      hint: `AAA’s 2026 average for a new car is ${perMile(aaaUpkeepCents)}.`,
    },
  ],
  more: [
    {
      title: "Parking, tolls and miles at another rate",
      fields: [
        { key: "tolls", label: "Business parking and tolls", unit: "$", max: 100000 },
        {
          key: "tollsPaid",
          label: "Does your employer pay those back?",
          options: [
            { value: "yes", label: "Yes, on top of the mileage" },
            { value: "no", label: "No" },
          ],
        },
        {
          key: "miles2",
          label: "Work miles in other dates",
          unit: "miles",
          max: 200000,
          hint: "The IRS rate changed in the middle of 2026.",
        },
        { key: "period2", label: "When you drove those", options: periodOptions },
      ],
    },
  ],
};
export const mileageQualityGroups = [
  "Your mileage log",
  "The rate you’re paid",
  "Your car’s costs",
];
const labels = Object.fromEntries(formFields(mileageForm).map((f) => [f.key, f.label]));
export const mileageFieldLabel = (path: PropertyKey[]) =>
  labels[String(path[0])] ?? String(path[0]);

const numeric = ["miles", "rate", "mpg", "gas", "upkeep", "tolls", "miles2"];
const blankIsZero = ["tolls", "miles2"];
export function normalizeMileage(raw: Record<string, unknown>) {
  const d = Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [
      k,
      numeric.includes(k) ? (v === "" ? (blankIsZero.includes(k) ? 0 : NaN) : Number(v)) : v,
    ]),
  );
  // The IRS rate always follows the dates, whatever is left in the box.
  if (d.rateSource === "irs" && irs.periods.some((p) => p.id === d.period))
    d.rate = irsRate(String(d.period));
  return d;
}

const m = (label: string, value: string): Metric => ({ label, value });
const mi = (n: number) => `${number(n, 1)} ${n === 1 ? "mile" : "miles"}`;
export function mileageResult(input: unknown): ResultView {
  const d = mileageSchema.parse(input),
    r = calculateMileage(d),
    own = d.rateSource === "own",
    two = r.lines.length > 1,
    withTolls = d.tolls > 0,
    difference = r.mileagePay - r.atIrs;
  const rateText = own
    ? `${perMile(d.rate)} a mile`
    : two
      ? "the IRS rate for each date"
      : `the IRS rate of ${perMile(r.lines[0].irsCents)} a mile`;
  const costs = withTolls ? "Gas, upkeep, parking and tolls" : "Gas and upkeep";
  const irsRates = r.lines.map((l) => l.irsCents);
  const rates = [...new Set([30, 40, 50, 60, 70, ...irsRates, ...(own ? [d.rate] : [])])].sort(
    (a, b) => a - b,
  );
  const single = own ? d.rate : two ? null : r.lines[0].irsCents;
  return {
    primary: r.paid,
    label: `Your ${mi(r.miles)} of work driving`,
    unit: `paid back at ${rateText}`,
    interpretation:
      r.left >= 0
        ? `${costs} for those miles cost you about ${money(r.cost, 2)}. That leaves ${money(r.left, 2)} toward insurance, registration and the value your car loses.`
        : `${costs} for those miles cost you about ${money(r.cost, 2)}, which is ${money(-r.left, 2)} more than you’re paid.`,
    metrics: [
      m("Gas for those miles", money(r.gas, 2)),
      m("Maintenance, repairs and tires", money(r.upkeep, 2)),
      m(
        r.left >= 0
          ? withTolls
            ? "Left after those costs"
            : "Left after gas and upkeep"
          : "Not covered",
        money(Math.abs(r.left), 2),
      ),
      m(
        "Compared with the IRS rate",
        difference === 0
          ? "The same"
          : `${money(Math.abs(difference), 2)} ${difference > 0 ? "more" : "less"}`,
      ),
    ],
    breakdown: [
      ...r.lines.map((l) =>
        m(`${mi(l.miles)} at ${perMile(l.paidCents)}, ${periodName(l.period)}`, money(l.paid, 2)),
      ),
      ...(withTolls ? [m("Parking and tolls paid back", money(r.tollsBack, 2))] : []),
      m("Total you’re paid", money(r.paid, 2)),
      m("Gas", money(r.gas, 2)),
      m("Maintenance, repairs and tires", money(r.upkeep, 2)),
      ...(withTolls ? [m("Parking and tolls you paid", money(r.tolls, 2))] : []),
      m(r.left >= 0 ? "Left over" : "Not covered", money(Math.abs(r.left), 2)),
      m("The same miles at the IRS rate", money(r.atIrs, 2)),
    ],
    math: [
      ...r.lines.map(
        (l) =>
          `${periodName(l.period)}: ${number(l.miles, 2)} miles × ${perMile(l.paidCents)} = ${money(l.paid, 2)}.`,
      ),
      ...(two
        ? [
            `Mileage pay = ${r.lines.map((l) => money(l.paid, 2)).join(" + ")} = ${money(r.mileagePay, 2)}.`,
          ]
        : []),
      ...(withTolls && d.tollsPaid === "yes"
        ? [
            `Total paid = ${money(r.mileagePay, 2)} + ${money(r.tollsBack, 2)} parking and tolls = ${money(r.paid, 2)}.`,
          ]
        : []),
      `Gas = ${number(r.miles, 2)} miles ÷ ${number(d.mpg, 2)} MPG × ${perGallon(d.gas)} = ${money(r.gas, 2)}.`,
      `Maintenance, repairs and tires = ${number(r.miles, 2)} miles × ${perMile(d.upkeep)} = ${money(r.upkeep, 2)}.`,
      r.left >= 0
        ? `Left over = ${money(r.paid, 2)} − ${money(r.gas, 2)} − ${money(r.upkeep, 2)}${withTolls ? ` − ${money(r.tolls, 2)}` : ""} = ${money(r.left, 2)}.`
        : `Not covered = ${money(r.gas, 2)} + ${money(r.upkeep, 2)}${withTolls ? ` + ${money(r.tolls, 2)}` : ""} − ${money(r.paid, 2)} = ${money(-r.left, 2)}.`,
      `Rate that covers gas and upkeep = ${perGallon(d.gas)} ÷ ${number(d.mpg, 2)} MPG + ${perMile(d.upkeep)} = ${perMile(r.breakEvenCents, 1)} a mile.`,
    ],
    warnings: [
      "Work miles only. The IRS counts the drive between home and your regular workplace as commuting, not business.",
      "What’s left isn’t profit. Insurance, registration and the value the car loses still come out of it, and they depend on your car.",
      `The IRS rate is a tax figure. Your employer’s rate may differ. This calculator covers trips through ${longDate(irs.validThrough)}. Choose the dates you drove.`,
      ...(r.aboveIrs > 0
        ? [
            `${money(r.aboveIrs, 2)} of this is above the IRS rate. The IRS treats that part as wages, so it’s added to box 1 of your W-2.`,
          ]
        : []),
      "Pay up to the IRS rate stays tax-free only if you report the miles, dates and business reason to your employer and return anything extra.",
      "One MPG and one gas price apply to all the miles. AAA’s upkeep figure covers new vehicles over five years and 75,000 miles, so your car can cost more or less.",
      "Amounts are rounded to the cent for display.",
    ],
    insightTitle: "Other ways to look at it",
    insights: [
      m("Rate that covers gas and upkeep", `${perMile(r.breakEvenCents, 1)} a mile`),
      m("Gas alone", `${perMile(r.gasCents, 1)} a mile`),
      ...(r.belowIrs > 0 ? [m("Short of the IRS rate by", money(r.belowIrs, 2))] : []),
      ...(r.aboveIrs > 0 ? [m("Taxed as wages, above the IRS rate", money(r.aboveIrs, 2))] : []),
    ],
    table: {
      caption: `What ${mi(r.miles)} pay at different rates, and what’s left after ${withTolls ? "gas, upkeep, parking and tolls" : "gas and upkeep"}`,
      headers: ["Rate per mile", "Mileage pay", "Left after costs"],
      rows: rates.map((cents) => {
        const row = r.atRate(cents);
        return [
          perMile(cents) + (irsRates.includes(cents) ? " (IRS)" : ""),
          money(row.paid, 2),
          row.left < 0 ? "−" + money(-row.left, 2) : money(row.left, 2),
        ];
      }),
      ...(single === null ? {} : { selected: rates.indexOf(single), selectedNote: "· yours" }),
    },
    comparisonValue: r.paid,
    comparisonLabel: "Total paid back",
  };
}
