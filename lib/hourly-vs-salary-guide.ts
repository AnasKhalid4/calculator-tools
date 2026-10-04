import type { Guide } from "./guides";
import { breakEvenHourly } from "./calculations/salary";
import { pay, salary, usd, usd0, count, payGuidesChecked } from "./pay-guide-data";

// Salaries, wages and schedules below are examples, not averages for any job or place.
export const compareSalaries = [50000, 60000, 75000];
export const breakEvenRows = compareSalaries.map((annual) => ({
  annual,
  at40: breakEvenHourly(annual, 40, 52, "federal").toNumber(),
  at45: breakEvenHourly(annual, 45, 52, "federal").toNumber(),
  at50: breakEvenHourly(annual, 50, 52, "federal").toNumber(),
  at45straight: breakEvenHourly(annual, 45, 52, "none").toNumber(),
}));
const sixty = breakEvenRows[1];
// Two fictional offers for the worked comparison.
export const offerA = salary(60000, { hours: 45, weeksOff: 3 });
export const offerBWage = 26;
export const offerB = pay({ amount: offerBWage, hours: 45, weeks: 50, overtime: "federal" });
export const offerBShort = pay({ amount: offerBWage, hours: 40, weeks: 50, overtime: "federal" });

export const hourlyVsSalaryGuide: Guide = {
  slug: "hourly-vs-salary",
  tool: "salary",
  title: "Is It Better to Be Paid Hourly or Salary? The Break-Even",
  heading: "Is it better to be paid hourly or salary?",
  description: `It depends on the hours. A $60,000 salary is ${usd(sixty.at40)} an hour at 40 hours a week, but at 45 hours an hourly job with overtime matches it at ${usd(sixty.at45)} an hour.`,
  intro: `Neither is better in general; your hours decide. Take an example $60,000 salary: it’s worth ${usd(sixty.at40)} an hour only at 40 hours a week. If the salaried job really takes 45 hours and an hourly job pays time and a half over 40, an hourly wage of ${usd(sixty.at45)} pays the same $60,000 for the same 45 hours; at 50 hours, ${usd(sixty.at50)} does. Above that break-even wage the hourly job pays more, as long as it really offers those hours every week and pays for the same weeks.`,
  quickAnswer: [
    "Compare the two jobs on the same hours and the same paid weeks, not on their headline rates.",
    `Break-even for a $60,000 salary, 52 paid weeks, with time and a half over 40: ${usd(sixty.at40)} an hour at 40 hours, ${usd(sixty.at45)} at 45, ${usd(sixty.at50)} at 50.`,
    "Federal overtime applies to covered employees who aren’t exempt, salaried or hourly. A salary alone doesn’t make a job exempt; job duties and a $684-a-week salary level both count.",
    "Paid vacation and holidays aren’t required by federal law. Count the paid weeks in each offer.",
  ],
  cta: "Compare my two offers",
  ctaNote:
    "Run each offer through the calculator with the same weekly hours: one as a salary, one as an hourly wage with overtime if it applies. Save both as scenarios to compare them side by side.",
  published: "2026-09-27",
  reviewed: "2026-10-04",
  image: {
    src: "/images/guides/hourly-vs-salary.webp",
    alt: "Two plain closed folders, one green and one cream, side by side on a wooden kitchen table in daylight, with a pen, a mug of coffee and a person’s hands resting between them.",
    caption:
      "Two ways to be paid for the same work. Which one pays more depends on your hours and on whether overtime applies, as the tables below show.",
    width: 1671,
    height: 941,
  },
  exampleId: "pay-vs",
  sections: [
    {
      id: "break-even",
      heading: "The number that settles it: the break-even hourly wage",
      paragraphs: [
        "A salary pays the same for 40 hours or 50, unless the job isn’t exempt and owes overtime. An hourly wage pays for every hour, and for covered employees who aren’t exempt, federal law adds at least half the rate again for each hour over 40 in a workweek. So the more hours a job really takes, the lower the hourly wage that matches a salary.",
        "The break-even wage is the hourly rate that pays the same in a year as the salary, for the same hours and the same paid weeks. Above it, the hourly job pays more; below it, the salary does.",
      ],
      table: {
        caption:
          "Hourly wage that pays the same as each salary, 52 paid weeks, before tax (time and a half over 40 hours unless noted)",
        headers: ["Salary", "40 hours", "45 hours", "50 hours", "45 hours, no overtime"],
        rows: breakEvenRows.map((r) => [
          usd0(r.annual),
          usd(r.at40),
          usd(r.at45),
          usd(r.at50),
          usd(r.at45straight),
        ]),
        notes: [
          "Break-even wage = salary ÷ (52 × (hours + half the hours over 40)). A 45-hour week with overtime counts as 47.5 paid hours; a 50-hour week as 55.",
          "The last column is for hourly jobs that pay straight time only: salary ÷ (45 × 52).",
        ],
      },
      sourceIndexes: [0],
    },
    {
      id: "what-the-law-guarantees",
      heading: "What federal law guarantees either way",
      paragraphs: [
        "Overtime depends on exemption, not on how pay is quoted. The Department of Labor says covered employees must get at least time and a half for hours over 40 in a workweek unless they’re exempt, and each workweek stands on its own: hours can’t be averaged over two or more weeks.",
        "To be exempt as an executive, administrative or professional employee, an employee generally must be paid on a salary basis of at least $684 a week ($35,568 a year) and meet tests about their job duties; job titles don’t decide it. So a salaried job can still owe overtime, and a salary above $684 a week doesn’t by itself make a job exempt. Some hourly workers can be exempt too: DOL’s earnings thresholds include $27.63 an hour for computer employees paid on an hourly basis.",
        "Covered employees must also be paid at least the federal minimum wage of $7.25 an hour. Many states also have minimum wage laws, and employers must comply with both.",
        "Neither kind of pay comes with paid time off under federal law. The Fair Labor Standards Act doesn’t require payment for time not worked, such as vacations, sick leave or holidays; federal law leaves it to agreement between employer and employee, and state law can differ.",
      ],
      sourceIndexes: [0, 1, 2, 4, 3],
    },
    {
      id: "worked-comparison",
      heading: "A worked comparison: two example offers",
      paragraphs: [
        `Offer A is a $60,000 salary for about 45 hours a week, with 3 paid weeks off. Offer B pays $${offerBWage} an hour for 45 scheduled hours with time and a half over 40, but has 2 unpaid weeks a year. Both are examples.`,
        `At 45 hours, Offer B pays ${usd0(offerB.annual)} a year, ${usd0(offerB.annual - offerA.annual)} more than Offer A, and slightly more per hour actually worked. If Offer B’s schedule drops to 40 hours, it pays ${usd0(offerBShort.annual)}, ${usd0(offerA.annual - offerBShort.annual)} less than the salary. The hourly job’s pay follows its hours; the salary doesn’t.`,
      ],
      table: {
        caption: "Two example offers, before tax",
        headers: ["Offer", "Paid weeks", "Weeks worked", "Per year", "Per hour worked"],
        rows: [
          [
            "A: $60,000 salary, 45 hours, 3 paid weeks off",
            "52",
            count(offerA.workedWeeks),
            usd(offerA.annual),
            usd(offerA.perWorkedHour),
          ],
          [
            `B: $${offerBWage} an hour, 45 hours, overtime`,
            "50",
            count(offerB.workedWeeks),
            usd(offerB.annual),
            usd(offerB.perWorkedHour),
          ],
          [
            `B at 40 hours`,
            "50",
            count(offerBShort.workedWeeks),
            usd(offerBShort.annual),
            usd(offerBShort.perWorkedHour),
          ],
        ],
        notes: [
          "Per hour worked = yearly pay ÷ (hours a week × weeks worked). Benefits such as health insurance and retirement contributions aren’t included; compare them separately.",
        ],
      },
    },
    {
      id: "steady-pay-and-taxes",
      heading: "Steady pay, hours cuts and taxes",
      paragraphs: [
        "An hourly paycheck follows the hours on the schedule. If hours are cut, pay falls with them, as Offer B at 40 hours shows; if they rise, pay rises, with overtime for covered, non-exempt employees. A salary is a set amount for each pay period, so it doesn’t move with the week’s hours.",
        "Hours can also decide benefits. For the Affordable Care Act’s employer shared responsibility provisions, the IRS counts an employee as full time who averages at least 30 hours of service a week or 130 hours a month. Other benefits can have hour rules of their own; ask what applies before you accept fewer hours.",
        "Are you taxed more on salary or hourly pay? Not because of the pay type alone. For federal employment taxes, the IRS says wages include all pay for services, including salaries, and that it doesn’t matter how the pay is measured or paid. So the same wages are treated the same way whether they’re quoted by the hour or the year, with one exception for overtime in federal income tax.",
        "The exception: for tax years 2025 through 2028, the IRS says people who receive qualified overtime compensation, meaning overtime the Fair Labor Standards Act requires, may deduct the part above their regular rate, generally the “half” of time and a half. The deduction is capped at $12,500 a year ($25,000 filing jointly) and phases out above $150,000 of modified adjusted gross income ($300,000 jointly). Other conditions apply, such as a valid Social Security number and, if you’re married, filing jointly; the IRS page lists them. So an hourly job that pays federal overtime and a salary with the same gross pay can owe different federal income tax. This guide doesn’t estimate any tax.",
      ],
      sourceIndexes: [5, 6, 7, 8],
      links: [
        {
          href: "/guides/how-many-work-hours-in-a-year",
          label: "See how many hours a year a schedule really has",
        },
      ],
    },
    {
      id: "before-you-choose",
      heading: "Before you choose",
      checklist: [
        "The hours each job really takes in a typical week, not the hours in the ad.",
        "Whether the hourly job pays time and a half over 40, and how often overtime is actually offered.",
        "How many weeks each job pays for, including paid holidays and vacation.",
        "Whether the salaried job is classified exempt. Ask; job titles don’t decide it.",
        "Benefits and costs the pay rate leaves out, such as health insurance, retirement contributions and the commute.",
      ],
      paragraphs: [
        "Put each offer through the calculator with the same weekly hours, and compare the yearly pay and the pay per hour actually worked.",
      ],
      links: [
        {
          href: "/guides/60000-a-year-is-how-much-an-hour",
          label: "See what a $60,000 salary pays per hour worked",
        },
        {
          href: "/guides/salary-increase-vs-longer-commute",
          label: "Check whether a raise is worth a longer commute",
        },
      ],
    },
    {
      id: "your-numbers",
      heading: "Use the calculator with your numbers",
      paragraphs: [
        "The example below is Offer B from the comparison above, calculated with the salary to hourly calculator’s engine. Enter each of your offers the same way.",
      ],
      example: true,
    },
    {
      id: "about-this-guide",
      heading: "About this guide",
      paragraphs: [
        `Prepared by RealCostTools with AI-assisted research and drafting. Sources and calculations were checked ${payGuidesChecked}. Every salary, wage and schedule is an example, not an average for any job or place. This guide describes federal rules only and isn’t legal advice about any job.`,
      ],
    },
  ],
  sources: [
    {
      title: "U.S. Department of Labor: Overtime Pay",
      url: "https://www.dol.gov/agencies/whd/overtime",
      context: `Unless exempt, covered employees get at least time and a half for hours over 40 in a workweek; hours can’t be averaged over two or more weeks; checked ${payGuidesChecked}. Federal rule only.`,
    },
    {
      title: "U.S. Department of Labor: Earnings thresholds for the EAP exemption",
      url: "https://www.dol.gov/agencies/whd/overtime/salary-levels",
      context: `Standard salary level $684 a week ($35,568 a year); computer employees paid hourly, $27.63 an hour; checked ${payGuidesChecked}.`,
    },
    {
      title: "U.S. Department of Labor: Fact Sheet #17A",
      url: "https://www.dol.gov/agencies/whd/fact-sheets/17a-overtime",
      context: `Revised September 2019. Exemption generally requires job-duties tests and a salary basis of at least $684 a week; job titles don’t determine exempt status; checked ${payGuidesChecked}.`,
    },
    {
      title: "U.S. Department of Labor: Vacation Leave",
      url: "https://www.dol.gov/general/topic/workhours/vacation_leave",
      context: `The FLSA doesn’t require payment for time not worked, such as vacations, sick leave or holidays; checked ${payGuidesChecked}.`,
    },
    {
      title: "U.S. Department of Labor: Minimum Wage",
      url: "https://www.dol.gov/agencies/whd/minimum-wage",
      context: `Federal minimum wage $7.25 an hour since July 24, 2009; many states have their own; checked ${payGuidesChecked}.`,
    },
    {
      title: "IRS: Identifying full-time employees",
      url: "https://www.irs.gov/affordable-care-act/employers/identifying-full-time-employees",
      context: `For the ACA employer shared responsibility provisions, a full-time employee averages at least 30 hours of service a week or 130 hours a month; page updated September 14, 2026, checked ${payGuidesChecked}. That rule only.`,
    },
    {
      title: "IRS: Publication 15 (2026), Employer’s Tax Guide, section 5",
      url: "https://www.irs.gov/publications/p15",
      context: `“Wages subject to federal employment taxes generally include all pay you give to an employee for services performed … It includes salaries … It doesn’t matter how you measure or make the payments.” Checked ${payGuidesChecked}. Says nothing about any person’s tax bill.`,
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
        "The formulas behind every amount in this guide, including federal overtime week by week.",
    },
  ],
};
