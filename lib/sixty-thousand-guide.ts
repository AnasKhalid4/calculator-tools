import type { Guide } from "./guides";
import { perHourOf } from "./calculations/salary";
import { salary, usd, usd0, count, payGuidesChecked } from "./pay-guide-data";

// $60,000 is an example salary, not an average for any job or place.
export const sixtyK = 60000;
export const sixty = salary(sixtyK);
export const sixtyByHours = [40, 45, 50, 55, 60].map((hours) => ({
  hours,
  r: salary(sixtyK, { hours }),
}));
// The Tool Design Brief's scenario 2: 45 hours, 3 paid weeks off, a 5-hour weekly commute.
export const sixtyReal = [
  { label: "45 hours a week, 52 weeks worked", r: salary(sixtyK, { hours: 45 }) },
  { label: "…with 3 paid weeks off", r: salary(sixtyK, { hours: 45, weeksOff: 3 }) },
  {
    label: "…and a 5-hour weekly commute counted",
    r: salary(sixtyK, { hours: 45, weeksOff: 3, unpaidHours: 5 }),
  },
];
export const salaryLevelWeekly = 684;
export const salaryLevelYearly = 35568;
export const sixtyWeekly = sixty.weeklyAverage;
export const sixtyFederal = perHourOf(sixtyK, 2087).toNumber();
const at45 = sixtyByHours[1].r,
  at50 = sixtyByHours[2].r;

export const sixtyThousandGuide: Guide = {
  slug: "60000-a-year-is-how-much-an-hour",
  tool: "salary",
  title: "$60,000 a Year Is How Much an Hour? $28.85, or Less",
  heading: "$60,000 a year is how much an hour?",
  description: `$60,000 a year is ${usd(sixty.perPaidHour)} an hour before tax at 40 hours a week. At 45 hours it’s ${usd(at45.perPaidHour)}; at 50, ${usd(at50.perPaidHour)}. Every two weeks it’s ${usd(sixty.biweekly)}.`,
  intro: `${usd(sixty.perPaidHour)} an hour before tax, on a 2,080-hour year of 40 hours a week for 52 weeks. A salary doesn’t change with your hours, so if you actually work 45 hours a week it pays ${usd(at45.perPaidHour)} an hour, and at 50 hours ${usd(at50.perPaidHour)}. Paid every two weeks, $60,000 is ${usd(sixty.biweekly)} a paycheck before deductions; twice a month, ${usd(sixty.semimonthly)}; monthly, ${usd(sixty.monthly)}.`,
  quickAnswer: [
    `$60,000 ÷ 2,080 hours = ${usd(sixty.perPaidHour)} an hour, before tax.`,
    `Every two weeks ${usd(sixty.biweekly)}; twice a month ${usd(sixty.semimonthly)}; per month ${usd(sixty.monthly)}; per week ${usd(sixty.weeklyAverage)}.`,
    `More hours, less per hour: ${sixtyByHours
      .slice(1)
      .map(({ hours, r }) => `${usd(r.perPaidHour)} at ${hours} hours`)
      .join(", ")}.`,
    `Being salaried doesn’t settle overtime. $60,000 is above the Department of Labor’s $684-a-week salary level, but exemption also depends on your job duties.`,
  ],
  cta: "Convert my salary with my hours",
  ctaNote:
    "Enter your salary, the hours you actually work and your paid weeks off. The calculator shows pay per paid hour and per hour you actually work.",
  published: "2026-09-27",
  reviewed: "2026-09-27",
  image: {
    src: "/images/guides/60000-a-year-is-how-much-an-hour.webp",
    alt: "An office desk at dusk with a lit desk lamp, an open laptop, a suit jacket over the chair, a plain wall clock and city lights through the window.",
    caption:
      "A salary pays the same for a 40-hour week and a 50-hour week, so its hourly value depends on the hours you actually work. Every figure in this guide comes from the tables below.",
    width: 1672,
    height: 941,
  },
  exampleId: "pay-60k",
  sections: [
    {
      id: "every-pay-unit",
      heading: "$60,000 a year in every pay unit",
      paragraphs: [
        `On 40 hours a week for 52 weeks, $60,000 covers 2,080 paid hours, or ${usd(sixty.perPaidHour)} each. The paycheck amounts are the salary divided by the number of paychecks.`,
      ],
      table: {
        caption: "$60,000 a year at 40 hours a week and 52 paid weeks, before tax",
        headers: ["Pay unit", "Amount", "How it’s worked out"],
        rows: [
          ["Per hour", usd(sixty.perPaidHour), "$60,000 ÷ 2,080 hours"],
          ["Per week", usd(sixty.weeklyAverage), "$60,000 ÷ 52"],
          ["Every two weeks", usd(sixty.biweekly), "$60,000 ÷ 26"],
          ["Twice a month", usd(sixty.semimonthly), "$60,000 ÷ 24"],
          ["Per month", usd(sixty.monthly), "$60,000 ÷ 12"],
        ],
        notes: [
          `Some employers use other divisors: federal pay, for example, divides by 2,087 hours, which gives ${usd(sixtyFederal)} an hour. Our guide to work hours in a year explains the counts.`,
          "OPM’s rule is for federal pay; it doesn’t bind private employers.",
        ],
      },
      sourceIndexes: [4],
      links: [
        {
          href: "/guides/how-many-work-hours-in-a-year",
          label: "See why 2,080, 2,087 and 2,088 hours all appear",
        },
      ],
    },
    {
      id: "hours-you-actually-work",
      heading: "The hours you actually work change the answer",
      paragraphs: [
        "A salary is a fixed amount, so each extra hour you work spreads it thinner. If the job regularly runs past 40 hours, divide by the hours it really takes.",
      ],
      table: {
        caption: "$60,000 a year per hour at different weekly hours, 52 paid weeks, before tax",
        headers: ["Hours a week", "Paid hours a year", "Per hour"],
        rows: sixtyByHours.map(({ hours, r }) => [
          String(hours),
          count(r.paidHours),
          usd(r.perPaidHour),
        ]),
        notes: ["Per hour = $60,000 ÷ (hours a week × 52)."],
      },
    },
    {
      id: "time-off-and-commute",
      heading: "Paid time off raises it; a commute lowers it",
      paragraphs: [
        "Paid vacation and holidays are weeks you’re paid for but don’t work, so they raise what you earn per hour actually worked. The Department of Labor notes that federal law doesn’t require them and leaves them to agreement between you and your employer; state law can differ. Unpaid time the job takes pulls the other way. A commute isn’t work time, but if you count it as time the job costs you, it lowers the figure too.",
        `Take an example: 45 hours a week with 3 paid weeks off, so 49 weeks worked, and a 5-hour weekly commute. The salary is still $60,000.`,
      ],
      table: {
        caption: "$60,000 a year per hour, three example situations, before tax",
        headers: ["Situation", "Hours counted a year", "Per hour"],
        rows: sixtyReal.map(({ label, r }) => [label, count(r.workedHours), usd(r.perWorkedHour)]),
        notes: [
          "Hours counted = (hours a week + commute hours) × weeks worked. 45 hours, 3 weeks off and a 5-hour commute are examples, not typical figures.",
        ],
      },
      links: [
        { href: "/tools/commute-cost", label: "Work out your commute’s yearly cost and hours" },
      ],
      sourceIndexes: [3],
    },
    {
      id: "overtime",
      heading: "Does a $60,000 salary get overtime?",
      paragraphs: [
        `Not automatically either way. Under federal law, covered employees who aren’t exempt must get at least time and a half for hours over 40 in a workweek, and being paid a salary doesn’t by itself make a job exempt.`,
        `To be exempt as an executive, administrative or professional employee, the Department of Labor says an employee generally must be paid on a salary basis of at least $684 a week (${usd0(salaryLevelYearly)} a year) and meet tests about their job duties; job titles don’t decide it. $60,000 a year is ${usd(sixtyWeekly)} a week, above that level, so for a salaried job paying $60,000 the duties tests and the salary-basis rules are what decide. DOL also says the earnings thresholds don’t apply to certain employees, including doctors, lawyers, teachers and outside sales employees.`,
        "The calculator doesn’t decide whether a job is exempt, and it doesn’t work out overtime for salaried non-exempt pay. If you think you’re owed overtime, the Department of Labor’s Wage and Hour Division is the place to ask.",
      ],
      sourceIndexes: [0, 1, 2],
      links: [
        {
          href: "/guides/hourly-vs-salary",
          label: "Compare a salary with an hourly job that pays overtime",
        },
      ],
    },
    {
      id: "your-numbers",
      heading: "Use the calculator with your numbers",
      paragraphs: [
        "Enter your salary, the hours you really work in a typical week and your paid weeks off. The calculator shows pay per paid hour, per hour actually worked and every paycheck unit. The example below is the three-situation example above.",
      ],
      example: true,
    },
    {
      id: "about-this-guide",
      heading: "About this guide",
      paragraphs: [
        `Prepared by RealCostTools with AI-assisted research and drafting. Sources and calculations were checked ${payGuidesChecked}. $60,000 is an example salary, not an average for any job or place; every amount is calculated with the salary to hourly calculator’s engine.`,
      ],
    },
  ],
  sources: [
    {
      title: "U.S. Department of Labor: Overtime Pay",
      url: "https://www.dol.gov/agencies/whd/overtime",
      context: `Unless exempt, covered employees get at least time and a half for hours over 40 in a workweek; checked ${payGuidesChecked}. Federal rule only.`,
    },
    {
      title: "U.S. Department of Labor: Earnings thresholds for the EAP exemption",
      url: "https://www.dol.gov/agencies/whd/overtime/salary-levels",
      context: `Standard salary level $684 a week ($35,568 a year); the thresholds don’t apply to certain employees, including doctors, lawyers, teachers and outside sales employees; checked ${payGuidesChecked}.`,
    },
    {
      title: "U.S. Department of Labor: Fact Sheet #17A",
      url: "https://www.dol.gov/agencies/whd/fact-sheets/17a-overtime",
      context: `Revised September 2019. Exemption generally requires job-duties tests and a salary basis of at least $684 a week; job titles don’t determine exempt status; checked ${payGuidesChecked}. General information; the regulations govern.`,
    },
    {
      title: "U.S. Department of Labor: Vacation Leave",
      url: "https://www.dol.gov/general/topic/workhours/vacation_leave",
      context: `The FLSA doesn’t require payment for time not worked, such as vacations, sick leave or holidays; checked ${payGuidesChecked}.`,
    },
    {
      title: "OPM: Computing Hourly Rates of Pay Using the 2,087-Hour Divisor",
      url: "https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/",
      context: `Federal hourly rates = yearly basic pay ÷ 2,087 hours (5 U.S.C. 5504(b)); checked ${payGuidesChecked}. A federal pay rule only.`,
    },
    {
      title: "RealCostTools: salary to hourly methodology",
      url: "https://realcosttools.online/methodology/salary-to-hourly",
      context:
        "The formulas behind every amount in this guide: yearly pay ÷ paid hours, and yearly pay ÷ hours actually worked.",
    },
  ],
};
