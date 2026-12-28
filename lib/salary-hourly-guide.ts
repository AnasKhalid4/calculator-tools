import type { Guide } from "./guides";
import {
  blsWeekly,
  breakEven,
  calendarHours,
  count,
  holidayHours,
  offerA,
  offerB,
  offerBShort,
  offerBWage,
  perHour,
  salaryRows,
  sixty,
  sixtyBelowMedian,
  sixtyBreakEven,
  twenty,
  usd,
  usd0,
  vacationHours,
  wageRows,
  workYear,
} from "./pay-guide-data";

const blsRow = (label: string, weekly: number) => [
  label,
  usd0(weekly),
  usd0(weekly * 52),
  usd(weekly / 40),
];

export const salaryHourlyGuide: Guide = {
  slug: "60000-a-year-is-how-much-an-hour",
  tool: "salary",
  title: "$60,000 a Year Is How Much an Hour? $30K–$150K Table",
  heading: "$60,000 a year is how much an hour?",
  description: `$60,000 a year is ${usd(sixty.at40.perPaidHour)} an hour at 40 hours a week. See $30,000 to $150,000 by the hour, $15 to $50 an hour by the year, and what overtime changes.`,
  intro: `${usd(sixty.at40.perPaidHour)} an hour before tax, if you work 40 hours a week and are paid for all 52 weeks. If the job really takes 45 hours, the same salary pays ${usd(sixty.at45.perPaidHour)} an hour. The tables below do this for other salaries, turn hourly wages into yearly pay, and show when an hourly job beats a salary.`,
  quickAnswer: [
    `$60,000 ÷ 2,080 hours = ${usd(sixty.at40.perPaidHour)} an hour. That’s ${usd(sixty.at40.biweekly)} every two weeks or ${usd(sixty.at40.monthly)} a month, before tax.`,
    `Going the other way, $20 an hour is ${usd0(twenty.full.annual)} a year. At full-time hours, every extra $1 an hour adds $2,080 a year.`,
    `Half of full-time workers earn more than ${usd0(blsWeekly.all)} a week, the Bureau of Labor Statistics says. $60,000 is ${usd(sixty.at40.perPaidWeek)} a week, about ${Math.round(sixtyBelowMedian)}% less.`,
    `If both jobs take 45 hours, an hourly job with overtime matches a $60,000 salary at ${usd(sixtyBreakEven.at45)} an hour.`,
  ],
  cta: "Convert my pay",
  ctaNote: "Works both ways: salary to hourly or hourly to salary, with overtime and time off.",
  published: "2026-10-04",
  reviewed: "2026-12-28",
  image: {
    src: "/images/guides/60000-a-year-is-how-much-an-hour.webp",
    alt: "An office desk at dusk with a lit desk lamp, an open laptop, a suit jacket over the chair, a plain wall clock and city lights through the window.",
    caption: "Illustration. The longer the week, the less a salary pays per hour.",
    width: 1672,
    height: 941,
  },
  exampleId: "pay-60k",
  sections: [
    {
      id: "salary-to-hourly",
      heading: "Salary to hourly: $30,000 to $150,000",
      paragraphs: [
        "Divide the salary by the hours you’re paid for in a year. Forty hours a week for 52 weeks is 2,080 hours.",
        "A salary doesn’t grow when the week runs long, so use the hours the job really takes. The 45- and 50-hour columns show how quickly the rate drops.",
      ],
      table: {
        caption: "What each salary pays per hour and per paycheck, before tax",
        headers: [
          "Salary",
          "Per hour, 40-hour week",
          "45-hour week",
          "50-hour week",
          "Every two weeks",
          "Per month",
        ],
        rows: salaryRows.map((r) => [
          usd0(r.amount),
          usd(r.at40.perPaidHour),
          usd(r.at45.perPaidHour),
          usd(r.at50.perPaidHour),
          usd(r.at40.biweekly),
          usd(r.at40.monthly),
        ]),
        notes: [
          "Per hour = salary ÷ (hours a week × 52). Every two weeks = salary ÷ 26. Per month = salary ÷ 12.",
        ],
      },
    },
    {
      id: "hourly-to-salary",
      heading: "Hourly to salary: what $15 to $50 an hour pays in a year",
      paragraphs: [
        `Multiply the wage by your weekly hours, then by the weeks you’re paid. $20 an hour for 40 hours and 52 weeks is ${usd0(twenty.full.annual)}, or ${usd(twenty.full.monthly)} a month.`,
        `The same wage can add up to very different years, because hourly pay covers only the hours you’re paid for. Federal law doesn’t require employers to pay for vacations or holidays, and two unpaid weeks cut $20 an hour to ${usd0(twenty.fifty.annual)} a year. A steady 45-hour week with overtime raises it to ${usd0(twenty.overtime45.annual)}.`,
      ],
      table: {
        caption: "What each hourly wage pays in a year, before tax",
        headers: [
          "Hourly wage",
          "40 hours, 52 weeks",
          "Two weeks unpaid",
          "32 hours a week",
          "45 hours with overtime",
          "Per month at 40 hours",
        ],
        rows: wageRows.map((r) => [
          usd(r.amount),
          usd0(r.full.annual),
          usd0(r.fifty.annual),
          usd0(r.thirtyTwo.annual),
          usd0(r.overtime45.annual),
          usd(r.full.monthly),
        ]),
        notes: [
          "The overtime column pays time and a half for the 5 hours over 40, every week of the year.",
        ],
      },
      sourceIndexes: [3, 0],
      links: [
        {
          href: "/guides/rent-affordability-hourly-wage",
          label: "See what rent $18 to $25 an hour covers",
        },
      ],
    },
    {
      id: "compare-with-others",
      heading: "How $60,000 compares with what full-time workers earn",
      paragraphs: [
        `The Bureau of Labor Statistics asks households what people usually earn. In the third quarter of 2026, the median for the country’s 122.2 million full-time wage and salary workers was ${usd0(blsWeekly.all)} a week: half earned more, half earned less.`,
        `Schooling moves the middle a lot. $60,000 is above the median for workers aged 25 and over with a high school diploma, about level with those who have some college, and well below the median with a bachelor’s degree.`,
      ],
      table: {
        caption: "Median earnings of full-time workers, third quarter of 2026, before tax",
        headers: ["Workers", "Per week (BLS)", "Over 52 weeks", "Per hour at 40 hours"],
        rows: [
          blsRow("All full-time workers, 16 and over", blsWeekly.all),
          blsRow("High school diploma, 25 and over", blsWeekly.highSchool),
          blsRow("Some college or associate degree, 25 and over", blsWeekly.someCollege),
          blsRow("Bachelor’s degree or higher, 25 and over", blsWeekly.bachelors),
          [
            "$60,000 salary, for comparison",
            usd0(sixty.at40.perPaidWeek),
            "$60,000",
            usd(sixty.at40.perPaidHour),
          ],
        ],
        notes: [
          "BLS publishes the weekly figures. The yearly and hourly columns are worked out here: weekly × 52 and weekly ÷ 40.",
        ],
      },
      sourceIndexes: [5, 6],
    },
    {
      id: "work-hours-in-a-year",
      heading: "How many work hours are in a year?",
      paragraphs: [
        `2,080 is a schedule: 40 hours in each of 52 weeks, holidays and vacation included. The calendar comes out slightly different. 2027 has ${workYear.weekdays2027} weekdays, which is ${count(calendarHours)} hours at 8 hours a day.`,
        `You work fewer hours than that. In 2027, ${workYear.holidays2027} federal holiday dates fall on weekdays; that’s one more than usual, because New Year’s Day 2028 is observed on Friday, December 31. Take those out and ${count(holidayHours)} hours remain. With ${workYear.vacationDays} vacation days as well, it’s ${count(vacationHours)}.`,
        "If your time off is paid, it raises what you earn for each hour you actually work. If it isn’t, it lowers your yearly pay instead.",
      ],
      table: {
        caption: "The same $60,000 over different counts of a work year, before tax",
        headers: ["Hours", "What it counts", "Per hour"],
        rows: [
          ["2,080", "40 hours × 52 weeks, the usual shortcut", usd(perHour(2080))],
          ["2,087", "The number federal agencies divide by", usd(perHour(2087))],
          [count(calendarHours), `Every weekday in 2027 × 8 hours`, usd(perHour(calendarHours))],
          [count(holidayHours), "2027 without federal holidays", usd(perHour(holidayHours))],
          [
            count(vacationHours),
            "2027 without holidays and 10 vacation days",
            usd(perHour(vacationHours)),
          ],
        ],
        notes: [
          "The last two rows are hours worked, assuming the days off are paid. Private employers choose their own holidays; 10 vacation days is an example.",
        ],
      },
      sourceIndexes: [7, 8],
    },
    {
      id: "hourly-or-salary",
      heading: "Is it better to be paid hourly or salary?",
      paragraphs: [
        "It depends on your real hours. Under federal law, covered workers who aren’t exempt get at least time and a half for every hour over 40 in a workweek. A salary usually pays the same whether the week was 40 hours or 50.",
        `So compare both jobs at the hours they really take. If they both take 45 hours, an hourly job with overtime needs to pay only ${usd(sixtyBreakEven.at45)} an hour to match a $60,000 salary. At 50 hours, ${usd(sixtyBreakEven.at50)} is enough.`,
        "Being paid a salary doesn’t always rule out overtime. To be exempt as an executive, administrative or professional employee, you generally have to be paid at least $684 a week on a salary basis and pass a test of your job duties. Your job title doesn’t settle it.",
      ],
      table: {
        caption: "Hourly wage that matches each salary over a year, with overtime over 40 hours",
        headers: ["Salary", "40 hours a week", "45 hours", "50 hours", "45 hours, no overtime pay"],
        rows: breakEven.map((r) => [
          usd0(r.amount),
          usd(r.at40),
          usd(r.at45),
          usd(r.at50),
          usd(r.at45straight),
        ]),
        notes: [
          "Both jobs on the same hours and 52 paid weeks. With overtime, a 45-hour week pays like 47.5 straight hours and a 50-hour week like 55.",
        ],
      },
      sourceIndexes: [0, 1, 2],
    },
    {
      id: "compare-two-offers",
      heading: "Comparing two offers",
      paragraphs: [
        `Say one job pays $60,000 for 45-hour weeks and gives you 3 paid weeks off. Another pays $${offerBWage} an hour for the same 45 hours, with overtime, but 2 weeks a year are unpaid.`,
        `The hourly job pays ${usd0(offerB.annual)}, which is ${usd0(offerB.annual - offerA.annual)} more. But if its schedule drops to 40 hours, it pays ${usd0(offerBShort.annual)}, or ${usd0(offerA.annual - offerBShort.annual)} less than the salary. An hourly offer is only as good as the hours you’ll really get.`,
        "Before you choose, find out:",
      ],
      checklist: [
        "How many hours a normal week really takes, from someone who does the job.",
        "Whether the hourly job pays time and a half over 40 hours, and how often overtime is offered.",
        "How many weeks each job pays for, including holidays and vacation.",
        "Whether the salaried job is classified as exempt from overtime.",
        "What each offers in health insurance and retirement contributions, and what the commute costs.",
      ],
      links: [
        {
          href: "/guides/salary-increase-vs-longer-commute",
          label: "Work out whether a raise is worth a longer commute",
        },
      ],
    },
    {
      id: "before-tax",
      heading: "Taxes come out of all of these",
      paragraphs: [
        "Every figure on this page is before tax. What you take home depends on your filing status, your state and your benefits, so we don’t guess it. A recent pay stub is the best guide, and the IRS Tax Withholding Estimator covers federal income tax.",
        "One rule does treat overtime differently. For tax years 2025 through 2028, you may be able to deduct the extra half of time-and-a-half pay that federal law requires, up to $12,500 a year or $25,000 on a joint return. It phases out above $150,000 of modified adjusted gross income, or $300,000 for joint filers, and the IRS lists other conditions.",
      ],
      sourceIndexes: [4, 9, 10],
    },
    {
      id: "your-numbers",
      heading: "Work out your own pay",
      paragraphs: [
        "Enter your pay, your real weekly hours and your weeks off in the calculator. It shows what you earn per hour you actually work. Here’s one example, with the commute counted as time the job costs you.",
      ],
      example: true,
    },
  ],
  sources: [
    {
      title: "U.S. Department of Labor: Overtime Pay",
      url: "https://www.dol.gov/agencies/whd/overtime",
      context:
        "Covered, non-exempt employees get at least time and a half for hours over 40 in a workweek. Checked October 4, 2026.",
    },
    {
      title: "U.S. Department of Labor: salary levels for the overtime exemption",
      url: "https://www.dol.gov/agencies/whd/overtime/salary-levels",
      context: "$684 a week, or $35,568 a year. Checked December 28, 2026.",
    },
    {
      title: "U.S. Department of Labor: Fact Sheet #17A",
      url: "https://www.dol.gov/agencies/whd/fact-sheets/17a-overtime",
      context:
        "Exemption generally requires a job-duties test as well as the salary level; job titles don’t decide it. Checked October 4, 2026.",
    },
    {
      title: "U.S. Department of Labor: Vacation Leave",
      url: "https://www.dol.gov/general/topic/workhours/vacation_leave",
      context:
        "Federal law doesn’t require payment for time not worked, such as vacations or holidays. State law can differ. Checked October 4, 2026.",
    },
    {
      title: "IRS: Tax Withholding Estimator",
      url: "https://www.irs.gov/individuals/tax-withholding-estimator",
      context: "Where to estimate federal income tax. Checked October 4, 2026.",
    },
    {
      title: "BLS: Usual Weekly Earnings, third quarter 2026",
      url: "https://www.bls.gov/news.release/archives/wkyeng_10212026.htm",
      context:
        "Released October 21, 2026. Median weekly earnings of 122.2 million full-time wage and salary workers: $1,232, not seasonally adjusted. Checked December 28, 2026.",
    },
    {
      title: "BLS: median weekly earnings by education, third quarter 2026",
      url: "https://www.bls.gov/opub/ted/2026/median-weekly-earnings-by-educational-attainment-third-quarter-2026.htm",
      context:
        "Full-time workers aged 25 and over: $993 with a high school diploma, $1,140 with some college or an associate degree, $1,752 with a bachelor’s degree or higher. Checked December 28, 2026.",
    },
    {
      title: "OPM: federal holidays, 2027 and 2028",
      url: "https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/",
      context:
        "The 11 holidays on the 2027 schedule, and New Year’s Day 2028 observed on December 31, 2027. Checked December 28, 2026.",
    },
    {
      title: "OPM: hourly rates using the 2,087-hour divisor",
      url: "https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/",
      context:
        "How federal agencies turn yearly pay into an hourly rate. Private employers aren’t bound by it. Checked October 4, 2026.",
    },
    {
      title: "IRS: the No Tax on Overtime deduction",
      url: "https://www.irs.gov/newsroom/what-to-know-about-the-no-tax-on-overtime-deduction",
      context:
        "Maximum $12,500 a year ($25,000 filing jointly); phases out above $150,000 of modified adjusted gross income ($300,000 jointly). Checked December 28, 2026.",
    },
    {
      title: "IRS: questions and answers on the overtime deduction",
      url: "https://www.irs.gov/newsroom/treasury-irs-issue-faqs-to-address-the-new-deduction-for-qualified-overtime-compensation-under-the-one-big-beautiful-bill",
      context:
        "Covers tax years 2025 through 2028 and the part of overtime pay above your regular rate. Checked October 4, 2026.",
    },
  ],
};
