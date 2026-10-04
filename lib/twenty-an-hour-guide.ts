import type { Guide } from "./guides";
import { pay, usd, usd0, count, payGuidesChecked } from "./pay-guide-data";

// $20 an hour is an example wage, not an average for any job or place.
export const wage = 20;
export const twenty = pay({ amount: wage });
export const twentyPerDay = wage * 8;
export const twentySchedules = [
  { hours: 40, weeks: 52 },
  { hours: 40, weeks: 50 },
  { hours: 40, weeks: 48 },
  { hours: 36, weeks: 52 },
  { hours: 32, weeks: 52 },
  { hours: 30, weeks: 52 },
  { hours: 25, weeks: 52 },
  { hours: 20, weeks: 52 },
].map((s) => ({ ...s, r: pay({ amount: wage, ...s }) }));
export const twentyOvertime = [42, 45, 50].map((hours) => ({
  hours,
  without: pay({ amount: wage, hours }),
  with: pay({ amount: wage, hours, overtime: "federal" }),
}));
export const minimumWage = 7.25;
export const minimumWageYear = pay({ amount: minimumWage });
const fifty = twentySchedules[1].r,
  thirtyTwo = twentySchedules[4].r;
const ot45 = twentyOvertime[1];

export const twentyAnHourGuide: Guide = {
  slug: "20-an-hour-is-how-much-a-year",
  tool: "salary",
  title: "$20 an Hour Is How Much a Year? $41,600, and When It’s Less",
  heading: "$20 an hour is how much a year?",
  description: `$20 an hour is ${usd0(twenty.annual)} a year before tax at 40 hours a week for 52 paid weeks: ${usd(twenty.monthly)} a month. Two unpaid weeks make it ${usd0(fifty.annual)}; 32 hours a week, ${usd0(thirtyTwo.annual)}.`,
  intro: `${usd0(twenty.annual)} a year before tax, if you’re paid for 40 hours a week for all 52 weeks. That’s ${usd(twenty.monthly)} a month, ${usd(twenty.biweekly)} every two weeks and ${usd(twenty.perPaidWeek)} a week. The yearly figure moves with your hours and paid weeks: with two unpaid weeks it’s ${usd0(fifty.annual)}, and at 32 hours a week it’s ${usd0(thirtyTwo.annual)}. These are gross amounts, before any tax or deduction.`,
  quickAnswer: [
    `$20 × 40 hours × 52 weeks = ${usd0(twenty.annual)} a year before tax (${count(twenty.paidHours)} paid hours).`,
    `Per month ${usd(twenty.monthly)}; every two weeks ${usd(twenty.biweekly)}; twice a month ${usd(twenty.semimonthly)}; per week ${usd(twenty.perPaidWeek)}.`,
    `Fewer paid hours lower it: ${usd0(fifty.annual)} with two unpaid weeks, ${usd0(thirtyTwo.annual)} at 32 hours a week.`,
    `Time and a half over 40 hours raises it: a steady 45-hour week pays ${usd0(ot45.with.annual)} a year with federal overtime, against ${usd0(ot45.without.annual)} at the straight rate.`,
  ],
  cta: "Convert my hourly wage",
  ctaNote:
    "Enter your wage, the hours you’re scheduled and the weeks you’re paid. Choose overtime if you’re paid time and a half over 40 hours.",
  published: "2026-09-27",
  reviewed: "2026-10-04",
  image: {
    src: "/images/guides/20-an-hour-is-how-much-a-year.webp",
    alt: "A café worker at closing time hanging a green apron on a wall hook while checking a phone, with chairs upturned on the tables behind and the sun setting outside.",
    caption:
      "An hourly wage becomes a yearly figure only once you know the hours and the paid weeks. The illustration shows no real pay; the tables below do the arithmetic.",
    width: 1672,
    height: 941,
  },
  exampleId: "pay-20",
  sections: [
    {
      id: "every-pay-unit",
      heading: "$20 an hour in every pay unit",
      paragraphs: [
        `At 40 hours a week for 52 paid weeks, $20 an hour is ${count(twenty.paidHours)} paid hours and ${usd0(twenty.annual)} a year. Every other unit comes from that yearly figure, so they all agree.`,
      ],
      table: {
        caption: "$20 an hour at 40 hours a week and 52 paid weeks, before tax",
        headers: ["Pay unit", "Amount", "How it’s worked out"],
        rows: [
          ["Per hour", usd(wage), "The wage"],
          ["Per 8-hour day", usd(twentyPerDay), "$20 × 8 hours"],
          ["Per week", usd(twenty.perPaidWeek), "$20 × 40 hours"],
          ["Every two weeks", usd(twenty.biweekly), "Yearly pay ÷ 26"],
          ["Twice a month", usd(twenty.semimonthly), "Yearly pay ÷ 24"],
          ["Per month", usd(twenty.monthly), "Yearly pay ÷ 12"],
          ["Per year", usd(twenty.annual), "$20 × 40 hours × 52 weeks"],
        ],
        notes: [
          "Twice-a-month and monthly amounts are averages: months have different numbers of workdays, so hourly paychecks vary from month to month.",
        ],
      },
    },
    {
      id: "when-it-is-less",
      heading: "When $20 an hour comes to less than $41,600",
      paragraphs: [
        "The $41,600 figure assumes you’re paid every week of the year. An hourly wage pays for hours worked, and the Department of Labor says the Fair Labor Standards Act doesn’t require payment for time not worked, such as vacations or holidays; whether those are paid is up to your employer or your agreement with them. Each unpaid 40-hour week takes $800 off the year.",
        "Fewer scheduled hours lower it the same way. Here is $20 an hour on other schedules.",
      ],
      table: {
        caption: "$20 an hour on other schedules, before tax, no overtime",
        headers: ["Hours a week", "Paid weeks", "Per year", "Per month"],
        rows: twentySchedules.map(({ hours, weeks, r }) => [
          count(hours),
          String(weeks),
          usd(r.annual),
          usd(r.monthly),
        ]),
        notes: ["Per year = $20 × hours a week × paid weeks. Per month = per year ÷ 12."],
      },
      sourceIndexes: [1],
    },
    {
      id: "overtime",
      heading: "When it’s more: overtime",
      paragraphs: [
        "Under federal law, employees the Fair Labor Standards Act covers and doesn’t exempt must be paid at least time and a half for hours over 40 in a workweek. At $20 an hour, that’s $30 for each overtime hour. Each workweek stands alone: hours can’t be averaged over two or more weeks.",
        `So a steady 45-hour week pays ${usd(ot45.with.perPaidWeek)} (${usd(ot45.with.straightWeek!)} for 45 hours at $20, plus half the rate again for the 5 hours over 40), and ${usd0(ot45.with.annual)} over 52 weeks.`,
      ],
      table: {
        caption: "$20 an hour with and without federal overtime, 52 paid weeks, before tax",
        headers: [
          "Hours a week",
          "Straight time, per year",
          "With time and a half over 40",
          "Difference",
        ],
        rows: twentyOvertime.map((o) => [
          String(o.hours),
          usd(o.without.annual),
          usd(o.with.annual),
          usd(o.with.annual - o.without.annual),
        ]),
        notes: [
          "Assumes the same hours every week. State law or your employer can pay more; this table applies the federal rule only.",
        ],
      },
      sourceIndexes: [0],
      links: [
        {
          href: "/guides/hourly-vs-salary",
          label: "Compare an hourly job with overtime against a salary",
        },
      ],
    },
    {
      id: "before-tax",
      heading: "These are before-tax amounts",
      paragraphs: [
        "Every figure here is gross pay. Income taxes, Social Security and Medicare, and deductions such as health insurance or retirement come out of your pay, and how much depends on your filing status, where you live and your benefits. This guide doesn’t estimate them.",
        "For a real figure, look at the net pay on a recent pay stub. For federal income tax, the IRS Tax Withholding Estimator works out what your employer should withhold.",
        "If you’re paid federal overtime, one rule is worth knowing: for tax years 2025 through 2028, the IRS says the part of required overtime pay above your regular rate (generally the “half” of time and a half) may be deducted from federal income tax, up to $12,500 a year ($25,000 filing jointly), phasing out at higher incomes. Other conditions apply, such as a valid Social Security number and, if you’re married, filing jointly; the IRS page lists them. It doesn’t change any gross amount on this page.",
      ],
      sourceIndexes: [3, 4, 5],
    },
    {
      id: "rent-and-minimum-wage",
      heading: "Rent, and the minimum wage",
      paragraphs: [
        `Whether $20 an hour covers the rent is a different calculation: it needs your other housing costs and your take-home pay. Our guide to rent on an hourly wage works it through at $18 to $25 an hour.`,
        `For scale, the federal minimum wage is $7.25 an hour, in effect since July 24, 2009. At 40 hours for 52 weeks that’s ${usd0(minimumWageYear.annual)} a year. Many states also have minimum wage laws, and employers must comply with both; this guide doesn’t list state rates.`,
      ],
      links: [
        {
          href: "/guides/rent-affordability-hourly-wage",
          label: "See what rent an hourly wage supports",
        },
      ],
      sourceIndexes: [2],
    },
    {
      id: "your-numbers",
      heading: "Use the calculator with your numbers",
      paragraphs: [
        "The salary to hourly calculator works any wage, schedule and number of paid weeks, with or without overtime, and shows the same wage at other weekly hours. The example below is the one in this guide.",
      ],
      example: true,
    },
    {
      id: "about-this-guide",
      heading: "About this guide",
      paragraphs: [
        `Prepared by RealCostTools with AI-assisted research and drafting. Sources and calculations were checked ${payGuidesChecked}. $20 an hour is an example wage, not an average for any job or place; every amount is calculated with the salary to hourly calculator’s engine.`,
      ],
    },
  ],
  sources: [
    {
      title: "U.S. Department of Labor: Overtime Pay",
      url: "https://www.dol.gov/agencies/whd/overtime",
      context: `At least time and a half for hours over 40 in a workweek for covered, non-exempt employees; no averaging of hours over two or more weeks; checked ${payGuidesChecked}. Federal rule only.`,
    },
    {
      title: "U.S. Department of Labor: Vacation Leave",
      url: "https://www.dol.gov/general/topic/workhours/vacation_leave",
      context: `The FLSA doesn’t require payment for time not worked, such as vacations, sick leave or holidays; checked ${payGuidesChecked}.`,
    },
    {
      title: "U.S. Department of Labor: Minimum Wage",
      url: "https://www.dol.gov/agencies/whd/minimum-wage",
      context: `The federal minimum wage is $7.25 an hour, effective July 24, 2009; many states have their own minimum wage laws; checked ${payGuidesChecked}. State rates aren’t used.`,
    },
    {
      title: "IRS: Tax Withholding Estimator",
      url: "https://www.irs.gov/individuals/tax-withholding-estimator",
      context: `Estimates the federal income tax an employer should withhold; page updated June 27, 2026, checked ${payGuidesChecked}. We don’t estimate taxes.`,
    },
    {
      title: "IRS: What to know about the No Tax on Overtime deduction",
      url: "https://www.irs.gov/newsroom/what-to-know-about-the-no-tax-on-overtime-deduction",
      context: `If you receive qualified overtime compensation, you may deduct the pay that exceeds your regular rate; maximum $12,500 a year ($25,000 filing jointly); phases out above $150,000 of modified adjusted gross income ($300,000 jointly); page updated September 10, 2026, checked ${payGuidesChecked}. Not a tax estimate.`,
    },
    {
      title:
        "IRS: Treasury, IRS issue FAQs on the deduction for qualified overtime compensation (IR-2026-10)",
      url: "https://www.irs.gov/newsroom/treasury-irs-issue-faqs-to-address-the-new-deduction-for-qualified-overtime-compensation-under-the-one-big-beautiful-bill",
      context: `For tax years 2025 through 2028, the amount above the regular rate (generally the “half” of time and a half) may be deducted; checked ${payGuidesChecked}.`,
    },
    {
      title: "RealCostTools: salary to hourly methodology",
      url: "https://realcosttools.online/methodology/salary-to-hourly",
      context:
        "The formulas behind every amount in this guide: rate × hours a week × paid weeks, and federal overtime week by week.",
    },
  ],
};
