import { calculatePay, annualPay, standardYearHours } from "./calculations/salary";
import { paySchema, type PayInput, type PayPeriod } from "./validation/pay-schema";
import { money, number } from "./format";
import type { ResultView, Metric } from "./results";
import type { GroupSpec } from "./form-specs";

// Everything the salary ↔ hourly calculator needs apart from React. The page, tests and guides
// import it on the server; components/calculator/salary-calculator.tsx is the only client code
// that loads it.

// The calculator opens on an illustrative wage (not an average or typical wage).
export const payToolDefault: PayInput = {
  amount: 20,
  period: "hour",
  hours: 40,
  weeks: 52,
  overtime: "none",
  weeksOff: 0,
  unpaidHours: 0,
};

/** "$20.00 an hour", "$60,000.00 a year": the pay unit in words. */
export const periodWords: Record<PayPeriod, string> = {
  hour: "an hour",
  week: "a week",
  biweek: "every two weeks",
  semimonth: "twice a month",
  month: "a month",
  year: "a year",
};
const periodOptions = [
  { value: "hour", label: "Per hour" },
  { value: "week", label: "Per week" },
  { value: "biweek", label: "Every two weeks (biweekly)" },
  { value: "semimonth", label: "Twice a month (semimonthly)" },
  { value: "month", label: "Per month" },
  { value: "year", label: "Per year (salary)" },
];

export const payGroups: { pay: GroupSpec; hours: GroupSpec; real: GroupSpec } = {
  pay: {
    title: "Your pay",
    description:
      "Enter the pay you know, before tax, and how often it’s quoted. The starting amounts are an example, not an average wage.",
    fields: [
      {
        key: "amount",
        label: "Pay before tax",
        unit: "$",
        max: 10000000,
        hint: "From your offer letter, job ad or pay stub (the gross pay, before deductions).",
      },
      { key: "period", label: "Paid", options: periodOptions },
    ],
  },
  hours: {
    title: "Your hours",
    description: "Hours and paid weeks turn one pay unit into another.",
    fields: [
      {
        key: "hours",
        label: "Hours you work in a typical week",
        unit: "hours",
        max: 168,
        hint: "For a salary, the hours you actually work, not the 40 in the offer. Hourly pay uses your scheduled hours.",
      },
      {
        key: "weeks",
        label: "Paid weeks a year",
        unit: "weeks",
        max: 52,
        hint: "52 if you’re paid through holidays and vacation. Take off unpaid weeks: two unpaid weeks makes 50.",
      },
      {
        key: "overtime",
        label: "Overtime",
        options: [
          { value: "none", label: "No overtime pay" },
          { value: "federal", label: "Time and a half for hours over 40 a week" },
        ],
      },
    ],
  },
  real: {
    title: "Pay per hour you actually work (optional)",
    description:
      "These change only the pay per hour you actually work, never your pay. Leave them at 0 to skip.",
    advanced: true,
    fields: [
      {
        key: "weeksOff",
        label: "Paid weeks off a year",
        unit: "weeks",
        max: 52,
        hint: "Paid vacation and holidays you don’t work. 10 paid holidays and 5 vacation days make 3 weeks.",
      },
      {
        key: "unpaidHours",
        label: "Unpaid hours for the job each week",
        unit: "hours",
        max: 168,
        hint: "Unpaid extra hours, or your commute if you want to count it.",
      },
    ],
  },
};
export const payQualityGroups = ["Pay and how often it’s paid", "Hours a week", "Paid weeks"];
const labels: Record<string, string> = Object.fromEntries(
  [...payGroups.pay.fields, ...payGroups.hours.fields, ...payGroups.real.fields].map((f) => [
    f.key,
    f.label,
  ]),
);
export const payFieldLabel = (path: PropertyKey[]) => labels[String(path[0])] ?? String(path[0]);

const numeric = ["amount", "hours", "weeks", "weeksOff", "unpaidHours"];
export function normalizePay(raw: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [
      k,
      numeric.includes(k) ? (v === "" ? NaN : Number(v)) : v,
    ]),
  );
}

const m = (label: string, value: string): Metric => ({ label, value });
const hrs = (n: number) => number(n, 2) + (n === 1 ? " hour" : " hours");
const wks = (n: number) => number(n, 2) + (n === 1 ? " week" : " weeks");
const periodMath: Record<Exclude<PayPeriod, "hour">, string> = {
  week: "",
  biweek: "26 paychecks",
  semimonth: "24 paychecks",
  month: "12 months",
  year: "",
};

export function payResult(input: unknown): ResultView {
  const d = paySchema.parse(input),
    r = calculatePay(d),
    hourly = d.period === "hour",
    ot = hourly && d.overtime === "federal";
  const real = d.weeksOff > 0 || d.unpaidHours > 0;
  const pay = `${money(d.amount, 2)} ${periodWords[d.period]}`;
  const paidHoursText = `${number(r.paidHours, 2)} paid hours (${hrs(d.hours)} × ${wks(d.weeks)})`;
  const annualMath = hourly
    ? ot && r.overtimeHours > 0
      ? [
          `Each paid week = ${hrs(d.hours)} × ${money(d.amount, 2)} = ${money(r.straightWeek!, 2)}, plus half the rate again for the ${hrs(r.overtimeHours)} over 40: ${hrs(r.overtimeHours)} × ${money(d.amount, 2)} × 0.5 = ${money(r.perPaidWeek - r.straightWeek!, 2)}. Total ${money(r.perPaidWeek, 2)}.`,
          `Yearly pay = ${money(r.perPaidWeek, 2)} × ${wks(d.weeks)} = ${money(r.annual, 2)}.`,
        ]
      : [
          `Paid hours a year = ${hrs(d.hours)} × ${wks(d.weeks)} = ${number(r.paidHours, 2)} hours.`,
          `Yearly pay = ${money(d.amount, 2)} × ${number(r.paidHours, 2)} hours = ${money(r.annual, 2)}.`,
        ]
    : [
        d.period === "year"
          ? `Yearly pay = ${money(r.annual, 2)}.`
          : d.period === "week"
            ? `Yearly pay = ${money(d.amount, 2)} × ${wks(d.weeks)} paid = ${money(r.annual, 2)}.`
            : `Yearly pay = ${money(d.amount, 2)} × ${periodMath[d.period as Exclude<PayPeriod, "hour">]} = ${money(r.annual, 2)}.`,
        `Paid hours a year = ${hrs(d.hours)} × ${wks(d.weeks)} = ${number(r.paidHours, 2)} hours.`,
      ];
  const withOvertime =
    hourly && !ot && d.hours > 40 ? annualPay({ ...d, overtime: "federal" }).toNumber() : null;
  const ownRow = r.hoursRows.findIndex((row) => row.hours === d.hours);
  return {
    primary: hourly ? r.annual : r.perPaidHour,
    label: `Your ${pay}`,
    unit: hourly ? "a year before tax" : "an hour before tax",
    interpretation: hourly
      ? `That’s ${money(r.monthly, 2)} a month and ${money(r.biweekly, 2)} every two weeks on average, for ${paidHoursText}${ot && r.overtimeHours > 0 ? ", with overtime" : ""}.`
      : `That’s ${money(r.annual, 2)} a year, spread over ${paidHoursText}.`,
    metrics: [
      m(ot ? "Per paid hour, overtime included" : "Per paid hour", money(r.perPaidHour, 2)),
      m("Per year", money(r.annual, 2)),
      m("Per month", money(r.monthly, 2)),
      m("Every two weeks", money(r.biweekly, 2)),
    ],
    breakdown: [
      m("Per paid hour", money(r.perPaidHour, 2)),
      m("Per paid week", money(r.perPaidWeek, 2)),
      m("Every two weeks (÷ 26)", money(r.biweekly, 2)),
      m("Twice a month (÷ 24)", money(r.semimonthly, 2)),
      m("Per month (÷ 12)", money(r.monthly, 2)),
      m("Per year", money(r.annual, 2)),
      m("Paid hours a year", number(r.paidHours, 2)),
      ...(ot ? [m("Overtime pay a year", money(r.overtimeYearly, 2))] : []),
      ...(real
        ? [
            m("Hours worked a year, unpaid hours included", number(r.workedHours, 2)),
            m("Per hour you actually work", money(r.perWorkedHour, 2)),
          ]
        : []),
    ],
    math: [
      ...annualMath,
      ...(hourly && !ot
        ? []
        : [
            `Per paid hour = ${money(r.annual, 2)} ÷ ${number(r.paidHours, 2)} hours = ${money(r.perPaidHour, 2)}.`,
          ]),
      `Per month = ${money(r.annual, 2)} ÷ 12 = ${money(r.monthly, 2)}.`,
      `Every two weeks = ${money(r.annual, 2)} ÷ 26 = ${money(r.biweekly, 2)}.`,
      ...(real
        ? [
            `Hours worked a year = (${hrs(d.hours)} + ${hrs(d.unpaidHours)} unpaid) × (${wks(d.weeks)} − ${number(d.weeksOff, 2)} paid ${d.weeksOff === 1 ? "week" : "weeks"} off = ${wks(r.workedWeeks)} worked) = ${number(r.workedHours, 2)} hours.`,
            `Per hour you actually work = ${money(r.annual, 2)} ÷ ${number(r.workedHours, 2)} hours = ${money(r.perWorkedHour, 2)}.`,
          ]
        : []),
      ...(hourly
        ? []
        : [
            `On a ${number(standardYearHours, 0)}-hour year (40 hours × 52 weeks): ${money(r.annual, 2)} ÷ ${number(standardYearHours, 0)} = ${money(r.standardHourly, 2)} an hour.`,
          ]),
    ],
    warnings: [
      "Before tax. Income taxes, Social Security and Medicare, and deductions such as health insurance or retirement aren’t taken out. The IRS Tax Withholding Estimator works out federal withholding from your pay stub.",
      "Every paid week is assumed to have the same hours. Real schedules vary, and overtime is counted week by week: federal law doesn’t allow hours to be averaged over two or more weeks.",
      ...(hourly
        ? [
            ot
              ? "Overtime here is the federal rule for employees the Fair Labor Standards Act covers and doesn’t exempt: at least time and a half for hours over 40 in a workweek. Your state’s law or your employer’s policy can differ; this calculator applies the federal rule only."
              : "No overtime is added. If you’re paid time and a half for hours over 40 in a week, choose that option.",
          ]
        : [
            "Salary and paycheck amounts are the same whatever hours you work, so more hours mean less pay per hour. The overtime option applies to hourly pay only. Whether a salaried job must pay overtime depends on the Department of Labor’s duties tests and salary level, not on being salaried; this calculator doesn’t decide that.",
          ]),
      "Pay every two weeks, twice a month and per month are averages of the yearly pay. Hourly pay with unpaid weeks or changing hours arrives unevenly.",
      ...(real
        ? [
            "Paid weeks off and unpaid hours change only the pay per hour you actually work, never your pay.",
          ]
        : []),
      "Amounts are rounded to the cent for display; each one is worked from the unrounded yearly pay.",
    ],
    insightTitle: "Other ways to look at it",
    insights: [
      ...(real ? [m("Per hour you actually work", money(r.perWorkedHour, 2))] : []),
      hourly
        ? m(
            "Per paid week",
            money(r.perPaidWeek, 2) +
              (ot && r.overtimeHours > 0
                ? `, including ${money(r.perPaidWeek - r.straightWeek!, 2)} of overtime premium`
                : ""),
          )
        : m(
            `On a ${number(standardYearHours, 0)}-hour year`,
            money(r.standardHourly, 2) + " an hour",
          ),
      ...(ot ? [m("Overtime adds, per year", money(r.overtimeYearly, 2))] : []),
      ...(withOvertime !== null
        ? [m("With time and a half over 40 hours", money(withOvertime, 2) + " a year")]
        : []),
    ],
    table: hourly
      ? {
          caption: `Your pay before tax at other weekly hours, ${wks(d.weeks)} paid${ot ? ", with overtime over 40 hours" : ""}`,
          headers: ["Hours a week", "Per year", "Per month"],
          rows: r.hoursRows.map((row) => [
            number(row.hours, 2),
            money(row.annual, 2),
            money(row.monthly, 2),
          ]),
          selected: ownRow,
          selectedNote: "(your hours)",
        }
      : {
          caption: `What ${money(r.annual, 2)} a year pays per hour at other weekly hours, ${wks(d.weeks)} paid`,
          headers: ["Hours a week", "Per hour", "Paid hours a year"],
          rows: r.hoursRows.map((row) => [
            number(row.hours, 2),
            money(row.perHour, 2),
            number(row.hours * d.weeks, 2),
          ]),
          selected: ownRow,
          selectedNote: "(your hours)",
        },
    comparisonValue: r.annual,
    comparisonLabel: "Pay per year, before tax",
    breakdownTitle: "See every pay unit",
  };
}
