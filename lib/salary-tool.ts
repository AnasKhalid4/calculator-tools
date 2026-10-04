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
        hint: "52 if you’re paid through holidays and vacation. Take off unpaid weeks: two unpaid weeks make 50.",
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
      "These change the pay per hour you actually work. Your pay stays the same, except that no overtime is counted in paid weeks off. Leave them at 0 to skip.",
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
/** The paid-weeks hint for a salary or a fixed paycheck, whose yearly pay doesn’t change. */
export const fixedPayWeeksHint =
  "Usually 52 for a salary or a regular paycheck. Your yearly pay stays the same; this changes only the pay per paid hour.";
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
/** Dollars with every decimal the value has (up to 6), so each line of math can be redone. */
export const exact = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(n);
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
    ot = hourly && d.overtime === "federal",
    hasOt = ot && r.overtimeHours > 0,
    fixedPay = !hourly && d.period !== "week";
  const real = d.weeksOff > 0 || d.unpaidHours > 0;
  const pay = `${money(d.amount, 2)} ${periodWords[d.period]}`;
  const rate = exact(d.amount);
  const paidHoursText = `${hrs(r.paidHours)} of pay (${hrs(d.hours)} × ${wks(d.weeks)})`;
  const annualMath = hourly
    ? hasOt
      ? [
          `Each week worked = ${hrs(d.hours)} × ${rate} = ${exact(r.straightWeek!)}, plus half the rate again for the ${hrs(r.overtimeHours)} over 40: ${number(r.overtimeHours, 2)} × ${rate} × 0.5 = ${exact(r.overtimePremiumWeek)}. Total ${exact(r.workedWeekPay!)}.`,
          ...(d.weeksOff > 0
            ? [
                `Each paid week off = ${hrs(d.hours)} × ${rate} = ${exact(r.straightWeek!)}, with no overtime because no hours are worked.`,
                `Yearly pay = ${exact(r.workedWeekPay!)} × ${wks(r.workedWeeks)} worked + ${exact(r.straightWeek!)} × ${wks(d.weeksOff)} off = ${money(r.annual, 2)}.`,
              ]
            : [
                `Yearly pay = ${exact(r.workedWeekPay!)} × ${wks(d.weeks)} = ${money(r.annual, 2)}.`,
              ]),
        ]
      : [
          `Paid hours a year = ${hrs(d.hours)} × ${wks(d.weeks)} = ${hrs(r.paidHours)}.`,
          `Yearly pay = ${rate} × ${hrs(r.paidHours)} = ${money(r.annual, 2)}.`,
        ]
    : [
        d.period === "year"
          ? `Yearly pay = ${money(r.annual, 2)}.`
          : d.period === "week"
            ? `Yearly pay = ${rate} × ${wks(d.weeks)} paid = ${money(r.annual, 2)}.`
            : `Yearly pay = ${rate} × ${periodMath[d.period as Exclude<PayPeriod, "hour">]} = ${money(r.annual, 2)}.`,
        `Paid hours a year = ${hrs(d.hours)} × ${wks(d.weeks)} = ${hrs(r.paidHours)}.`,
      ];
  const withOvertime =
    hourly && !ot && d.hours > 40 ? annualPay({ ...d, overtime: "federal" }).toNumber() : null;
  const ownRow = r.hoursRows.findIndex((row) => row.hours === d.hours);
  return {
    primary: hourly ? r.annual : r.perPaidHour,
    label: `Your ${pay}`,
    unit: hourly ? "a year before tax" : "an hour before tax",
    interpretation: hourly
      ? `That’s ${money(r.monthly, 2)} a month and ${money(r.biweekly, 2)} every two weeks on average, for ${paidHoursText}${hasOt ? ", with overtime" : ""}.`
      : `That’s ${money(r.annual, 2)} a year, spread over ${paidHoursText}.`,
    metrics: [
      m(hasOt ? "Per paid hour, overtime included" : "Per paid hour", money(r.perPaidHour, 2)),
      m("Per year", money(r.annual, 2)),
      m("Per month", money(r.monthly, 2)),
      m("Every two weeks", money(r.biweekly, 2)),
    ],
    breakdown: [
      m("Per paid hour", money(r.perPaidHour, 2)),
      m("Per day, 5-day week (average)", money(r.perWorkday, 2)),
      m(
        hasOt && d.weeksOff > 0 ? "Per paid week (average)" : "Per paid week",
        money(r.perPaidWeek, 2),
      ),
      m("Every two weeks (÷ 26)", money(r.biweekly, 2)),
      m("Twice a month (÷ 24)", money(r.semimonthly, 2)),
      m("Per month (÷ 12)", money(r.monthly, 2)),
      m("Per year", money(r.annual, 2)),
      m("Paid hours a year", number(r.paidHours, 2)),
      ...(hasOt ? [m("Overtime pay a year", money(r.overtimeYearly, 2))] : []),
      ...(real
        ? [
            m("Hours worked a year, unpaid hours included", number(r.workedHours, 2)),
            m("Per hour you actually work", money(r.perWorkedHour, 2)),
          ]
        : []),
    ],
    math: [
      ...annualMath,
      ...(hourly && !hasOt
        ? []
        : [
            `Per paid hour = ${money(r.annual, 2)} ÷ ${hrs(r.paidHours)} = ${money(r.perPaidHour, 2)}.`,
          ]),
      `Per month = ${money(r.annual, 2)} ÷ 12 = ${money(r.monthly, 2)}.`,
      `Every two weeks = ${money(r.annual, 2)} ÷ 26 = ${money(r.biweekly, 2)}.`,
      `Per day, 5-day week = ${money(r.annual, 2)} ÷ ${wks(d.weeks)} ÷ 5 days = ${money(r.perWorkday, 2)}.`,
      ...(real
        ? [
            `Hours worked a year = (${hrs(d.hours)} + ${hrs(d.unpaidHours)} unpaid) × (${wks(d.weeks)} − ${number(d.weeksOff, 2)} paid ${d.weeksOff === 1 ? "week" : "weeks"} off = ${wks(r.workedWeeks)} worked) = ${hrs(r.workedHours)}.`,
            `Per hour you actually work = ${money(r.annual, 2)} ÷ ${hrs(r.workedHours)} = ${money(r.perWorkedHour, 2)}.`,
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
            "Salary and paycheck amounts are the same whatever hours you work, so more hours mean less pay per hour. The overtime option applies to hourly pay only. Whether a salaried job must pay overtime depends on the Department of Labor’s duties tests and salary-basis rules, not on being salaried; this calculator doesn’t decide that.",
          ]),
      ...(fixedPay && d.weeks < 52
        ? [
            `Yearly pay is the ${d.period === "year" ? "salary" : "paycheck × the number of paychecks"}, so paid weeks below 52 change only the pay per paid hour, not the yearly pay.`,
          ]
        : []),
      "Pay every two weeks, twice a month and per month are averages of the yearly pay. Hourly pay with unpaid weeks or changing hours arrives unevenly.",
      ...(real
        ? [
            hasOt && d.weeksOff > 0
              ? "Paid weeks off are counted at the straight rate for your usual hours, with no overtime, because no hours are worked in them; your employer’s policy decides what vacation and holiday pay actually is. Unpaid hours change only the pay per hour you actually work."
              : "Paid weeks off and unpaid hours change only the pay per hour you actually work, never your pay.",
          ]
        : []),
      "Amounts are rounded to the cent for display; each one is worked from the unrounded yearly pay.",
    ],
    insightTitle: "Other ways to look at it",
    insights: [
      ...(real ? [m("Per hour you actually work", money(r.perWorkedHour, 2))] : []),
      hourly
        ? hasOt
          ? m(
              "Pay in a week you work",
              `${money(r.workedWeekPay!, 2)}, including ${money(r.overtimePremiumWeek, 2)} of overtime premium`,
            )
          : m("Per paid week", money(r.perPaidWeek, 2))
        : m(
            `On a ${number(standardYearHours, 0)}-hour year`,
            money(r.standardHourly, 2) + " an hour",
          ),
      m("Per day, 5-day week (average)", money(r.perWorkday, 2)),
      ...(hasOt ? [m("Overtime adds, per year", money(r.overtimeYearly, 2))] : []),
      ...(withOvertime !== null
        ? [m("With time and a half over 40 hours", money(withOvertime, 2) + " a year")]
        : []),
    ],
    table: hourly
      ? {
          caption: `Your pay before tax at other weekly hours, ${wks(d.weeks)} paid${ot ? ", with overtime over 40 hours" : ""}${ot && d.weeksOff > 0 ? `, ${wks(d.weeksOff)} off paid without overtime` : ""}`,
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
