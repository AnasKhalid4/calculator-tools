import type { Guide } from "./guides";
import { weekdaysInYear, perHourOf, standardYearHours } from "./calculations/salary";
import { pay, salary, usd, usd0, count, payGuidesChecked } from "./pay-guide-data";

// Federal holidays that fall on 2027 weekdays, as observed by most federal employees: the 11 on
// OPM's 2027 schedule, plus New Year's Day 2028 (a Saturday), which OPM's 2028 schedule lists on
// Friday, December 31, 2027 (both read 27 Sep 2026, re-read 4 Oct 2026). A Saturday holiday is observed the Friday
// before, a Sunday holiday the Monday after.
export const federalHolidays2027 = [
  ["2027-01-01", "New Year’s Day"],
  ["2027-01-18", "Birthday of Martin Luther King, Jr."],
  ["2027-02-15", "Washington’s Birthday"],
  ["2027-05-31", "Memorial Day"],
  ["2027-06-18", "Juneteenth National Independence Day (observed)"],
  ["2027-07-05", "Independence Day (observed)"],
  ["2027-09-06", "Labor Day"],
  ["2027-10-11", "Columbus Day"],
  ["2027-11-11", "Veterans Day"],
  ["2027-11-25", "Thanksgiving Day"],
  ["2027-12-24", "Christmas Day (observed)"],
  ["2027-12-31", "New Year’s Day 2028 (observed)"],
] as const;
/** How many of those dates are on OPM's own 2027 schedule. */
export const opm2027Count = federalHolidays2027.filter(([, name]) => !name.includes("2028")).length;
export const holidayWeekdays2027 = federalHolidays2027.filter(([iso]) => {
  const day = new Date(iso + "T12:00:00Z").getUTCDay();
  return day !== 0 && day !== 6;
}).length;

export const hoursPerDay = 8;
// Ten vacation days is an example, not a typical or required amount.
export const exampleVacationDays = 10;
export const calendarYears = [2026, 2027, 2028].map((year) => ({
  year,
  weekdays: weekdaysInYear(year),
  hours: weekdaysInYear(year) * hoursPerDay,
}));
const y2027 = calendarYears[1];
export const workdays2027 = y2027.weekdays - holidayWeekdays2027;
export const workdays2027AfterVacation = workdays2027 - exampleVacationDays;
export const exampleSalary = 60000;
export const divisors = [
  { hours: standardYearHours, label: "40 hours × 52 weeks" },
  { hours: 2087, label: "OPM’s divisor for federal pay" },
  { hours: y2027.hours, label: `2027 weekdays × ${hoursPerDay} hours` },
  {
    hours: workdays2027 * hoursPerDay,
    label: `2027 weekdays less ${holidayWeekdays2027} federal holiday dates`,
  },
  {
    hours: workdays2027AfterVacation * hoursPerDay,
    label: `…and less ${exampleVacationDays} vacation days`,
  },
].map((d) => ({ ...d, perHour: perHourOf(exampleSalary, d.hours).toNumber() }));
export const weeklySchedules = [20, 25, 30, 32, 35, 37.5, 40, 45].map((hours) => ({
  hours,
  full: pay({ hours }).paidHours,
  fifty: pay({ hours, weeks: 50 }).paidHours,
}));
// BLS Employment Situation Table B-2, average weekly hours of all employees on private nonfarm
// payrolls, September 2026 (preliminary), last modified October 2, 2026 (read October 4, 2026).
// Dated; BLS revises it.
export const blsWeeklyHours = { total: 34.4, retail: 30.6, leisure: 25.5, manufacturing: 40.6 };
export const blsYearHours = pay({ hours: blsWeeklyHours.total }).paidHours;
// The IRS's ACA test in hours a year: 30 hours × 52 weeks, and 130 hours × 12 months.
export const acaWeekly = pay({ hours: 30 }).paidHours;
export const acaMonthly = 130 * 12;
const standard = salary(exampleSalary);
const withOff = salary(exampleSalary, { weeksOff: 3 });

export const workHoursGuide: Guide = {
  slug: "how-many-work-hours-in-a-year",
  tool: "salary",
  title: "How Many Work Hours Are in a Year? 2,080 and Why It Varies",
  heading: "How many work hours are in a year?",
  description: `A 40-hour week for 52 weeks is 2,080 work hours. The 2027 calendar has ${y2027.weekdays} weekdays (${count(y2027.hours)} hours); take out ${holidayWeekdays2027} federal holiday dates and ${count(workdays2027 * hoursPerDay)} remain.`,
  intro: `A full-time schedule of 40 hours a week for 52 weeks is ${count(standardYearHours)} hours a year, and the default in the online pay calculators we tried. The calendar gives a slightly different count: 2027 has ${y2027.weekdays} weekdays, or ${count(y2027.hours)} hours at ${hoursPerDay} hours a day, and ${count(workdays2027 * hoursPerDay)} once the ${holidayWeekdays2027} federal holiday dates are taken out. The federal government divides salaries by 2,087. None of these is a legal definition of a work year; the hours you’re paid for depend on your schedule and your employer.`,
  quickAnswer: [
    `${count(standardYearHours)} hours: 40 hours a week × 52 weeks. It counts holidays and vacation as paid hours.`,
    `By the calendar: ${calendarYears.map((c) => `${c.year} has ${c.weekdays} weekdays (${count(c.hours)} hours)`).join(", ")}.`,
    `Hours actually worked are fewer. In 2027, taking out the ${holidayWeekdays2027} federal holiday dates leaves ${workdays2027} workdays, or ${count(workdays2027 * hoursPerDay)} hours; ${exampleVacationDays} vacation days more leave ${count(workdays2027AfterVacation * hoursPerDay)}.`,
    `The divisor changes an hourly rate by cents, not dollars, until time off comes in: $60,000 is ${usd(divisors[0].perHour)} an hour over ${count(standardYearHours)} hours and ${usd(divisors[4].perHour)} over ${count(divisors[4].hours)}.`,
  ],
  cta: "Convert my salary with my own hours",
  ctaNote:
    "Enter your pay, the hours you work in a typical week and the weeks you’re paid. Add paid weeks off to see what you earn per hour you actually work.",
  published: "2026-10-04",
  reviewed: "2026-10-04",
  image: {
    src: "/images/guides/how-many-work-hours-in-a-year.webp",
    alt: "Twelve cloth-bound notebooks in muted colors standing in a row on a wooden desk, with a plain wall clock, a mug, a closed laptop and the sun rising outside the window.",
    caption:
      "Twelve months, one year of hours: how many of them you’re paid for depends on your schedule and your employer, not only the calendar. Every figure in this guide is in the tables below.",
    width: 1672,
    height: 941,
  },
  exampleId: "pay-hours",
  sections: [
    {
      id: "a-schedule-not-a-calendar",
      heading: "2,080 hours is a schedule, not a count of the calendar",
      paragraphs: [
        `Forty hours a week for 52 weeks is ${count(standardYearHours)} hours. It’s the default in the salary-to-hourly calculators we tried in September 2026 (Omni and thecalculatorsite, and calculator.net’s unadjusted result), and it’s a schedule: it assumes 40 paid hours in every one of 52 weeks.`,
        "But 52 weeks is 364 days, and a year has 365 or 366. So a calendar year has 260, 261 or 262 weekdays, depending on the day it starts on and whether it’s a leap year. At 8 hours a weekday, that’s a little more or less than 2,080.",
        "Does 2,080 include holidays? Yes. Forty hours in each of 52 weeks counts 260 weekdays, holidays and vacation included, as paid hours. If your holidays and vacation are paid, you’re paid for 2,080 hours but work fewer; if they’re unpaid, you’re paid for fewer.",
      ],
      table: {
        caption:
          "Weekdays (Monday to Friday) and hours at 8 a day, before any holidays or time off",
        headers: ["Year", "Weekdays", "Hours at 8 a day"],
        rows: calendarYears.map((c) => [String(c.year), String(c.weekdays), count(c.hours)]),
        notes: [
          "Counted from the U.S. calendar. 2026 and 2027 each have 52 full weeks plus one weekday; 2028 is a leap year that starts on a Saturday, so its two extra days fall on a weekend.",
        ],
      },
    },
    {
      id: "holidays-and-time-off",
      heading: "Take out holidays and time off, and you get the hours you actually work",
      paragraphs: [
        `OPM’s 2027 schedule lists ${opm2027Count} federal holidays, all on weekdays once weekend dates are moved. New Year’s Day 2028 falls on a Saturday, so OPM’s 2028 schedule observes it on Friday, December 31, 2027: ${holidayWeekdays2027} federal holiday dates fall on 2027 weekdays. Taking them out of 2027’s ${y2027.weekdays} weekdays leaves ${workdays2027} workdays, or ${count(workdays2027 * hoursPerDay)} hours. With ${exampleVacationDays} vacation days as well, ${workdays2027AfterVacation} workdays and ${count(workdays2027AfterVacation * hoursPerDay)} hours remain. The ${exampleVacationDays} days are an example, not a typical amount.`,
        "Whether those days off are paid is a separate question. The Department of Labor says the Fair Labor Standards Act doesn’t require payment for time not worked, such as vacations, sick leave or federal or other holidays; they’re a matter of agreement between employer and employee. The federal list is for federal employees; private employers set their own holidays.",
        "For pay, the difference matters. Paid holidays and vacation are paid hours you don’t work, so they raise what you earn per hour actually worked. Unpaid days off lower your yearly pay instead.",
      ],
      table: {
        caption: "Federal holidays on 2027 weekdays, as observed by most federal employees (OPM)",
        headers: ["Observed date", "Holiday"],
        rows: federalHolidays2027.map(([iso, name]) => [
          new Intl.DateTimeFormat("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
            timeZone: "UTC",
          }).format(new Date(iso + "T12:00:00Z")),
          name,
        ]),
        notes: [
          "Juneteenth, Independence Day and Christmas fall on a weekend in 2027, and New Year’s Day 2028 on a Saturday, so most federal employees observe them on the Friday before or the Monday after (5 U.S.C. 6103(b) and Executive Order 11582, as OPM explains). The last row is from OPM’s 2028 schedule.",
        ],
      },
      sourceIndexes: [0, 2],
    },
    {
      id: "why-2087",
      heading: "Why the federal government divides by 2,087",
      paragraphs: [
        "For federal employees covered by 5 U.S.C. 5504(b), OPM says hourly rates of basic pay are computed by dividing yearly basic pay by 2,087 hours. OPM explains that the calendar repeats every 28 years and that over that period there are, on average, 2,087 work hours a year, a figure from a 1981 General Accounting Office study. It’s a federal pay rule; private employers aren’t bound by it.",
        `The divisor moves an hourly rate only a little. Time off moves it more, because the same salary is spread over fewer hours actually worked. Here is one example salary of ${usd0(exampleSalary)} over each count of hours.`,
      ],
      table: {
        caption: `${usd0(exampleSalary)} a year spread over each count of hours, before tax`,
        headers: ["Hours a year", "What the count is", "Pay per hour"],
        rows: divisors.map((d) => [count(d.hours), d.label, usd(d.perHour)]),
        notes: [
          "The last two rows are hours actually worked, assuming the holidays and vacation days are paid. If they’re unpaid, yearly pay falls instead and the rate stays near the first rows.",
          "$60,000 is an example salary. Pay per hour = yearly pay ÷ hours, rounded to the cent.",
        ],
      },
      sourceIndexes: [1],
    },
    {
      id: "other-schedules",
      heading: "Hours a year on other weekly schedules",
      paragraphs: [
        "Multiply the hours you work in a typical week by the weeks you’re paid for. The second column assumes you’re paid all year; the third takes out two unpaid weeks.",
        `Average workweeks are shorter than 40 hours. The Bureau of Labor Statistics measured an average workweek of ${blsWeeklyHours.total} hours for all employees on private nonfarm payrolls in September 2026 (a preliminary figure released October 2, 2026, which BLS revises), which is ${count(blsYearHours)} hours over 52 weeks. Averages differ a lot by industry: ${blsWeeklyHours.manufacturing} hours in manufacturing, ${blsWeeklyHours.retail.toFixed(1)} in retail trade and ${blsWeeklyHours.leisure} in leisure and hospitality. They describe groups of jobs, not yours.`,
        `There’s no single federal number of hours that makes a job full time. The Department of Labor says the Fair Labor Standards Act doesn’t define full-time or part-time employment, and that it’s generally for the employer to decide. One tax rule does set a line: for the Affordable Care Act’s employer shared responsibility provisions, the IRS counts an employee as full time who averages at least 30 hours of service a week, or 130 hours a month. Either way that’s ${count(acaWeekly)} hours a year (30 × 52, or 130 × 12), and it applies to that rule only.`,
      ],
      table: {
        caption: "Paid hours a year by weekly hours",
        headers: ["Hours a week", "52 paid weeks", "50 paid weeks"],
        rows: weeklySchedules.map((s) => [count(s.hours), count(s.full), count(s.fifty)]),
        notes: [
          "Paid hours = hours a week × paid weeks. Weeks with different hours, overtime and unpaid days aren’t included.",
        ],
      },
      sourceIndexes: [5, 3, 4],
      links: [
        {
          href: "/guides/20-an-hour-is-how-much-a-year",
          label: "See what $20 an hour pays a year on 20- to 40-hour weeks",
        },
      ],
    },
    {
      id: "your-numbers",
      heading: "Use the calculator with your numbers",
      paragraphs: [
        `The salary to hourly calculator does this for any schedule. Enter your pay, your weekly hours and your paid weeks; add paid weeks off to see pay per hour actually worked. The example below uses ${usd0(exampleSalary)} a year, 40 hours a week, 52 paid weeks and 3 paid weeks off: ${usd(standard.perPaidHour)} per paid hour and ${usd(withOff.perWorkedHour)} per hour worked.`,
      ],
      example: true,
      links: [
        {
          href: "/guides/60000-a-year-is-how-much-an-hour",
          label: "See what $60,000 pays per hour at 40 to 60 hours a week",
        },
      ],
    },
    {
      id: "about-this-guide",
      heading: "About this guide",
      paragraphs: [
        `Prepared by RealCostTools with AI-assisted research and drafting. Sources and calculations were checked ${payGuidesChecked}. Weekday counts come from the U.S. calendar; every salary and schedule is an example, not an average for any job.`,
      ],
    },
  ],
  sources: [
    {
      title: "OPM: Federal Holidays (2027 and 2028 Holiday Schedules)",
      url: "https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/",
      context: `The 11 federal holidays on the 2027 schedule, plus New Year’s Day 2028, which the 2028 schedule observes on Friday, December 31, 2027, with the dates most federal employees observe them; checked ${payGuidesChecked}. Federal holidays; private employers set their own.`,
    },
    {
      title: "OPM: Computing Hourly Rates of Pay Using the 2,087-Hour Divisor",
      url: "https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/",
      context: `Federal hourly rates = yearly basic pay ÷ 2,087 hours (5 U.S.C. 5504(b)); 2,087 is the average number of work hours a year over the 28-year calendar cycle; checked ${payGuidesChecked}. A federal pay rule only.`,
    },
    {
      title: "U.S. Department of Labor: Vacation Leave",
      url: "https://www.dol.gov/general/topic/workhours/vacation_leave",
      context: `The FLSA doesn’t require payment for time not worked, such as vacations, sick leave or holidays; checked ${payGuidesChecked}. Federal law only; state law and contracts can differ.`,
    },
    {
      title: "U.S. Department of Labor: Full-Time Employment",
      url: "https://www.dol.gov/general/topic/workhours/full-time",
      context: `The FLSA doesn’t define full-time or part-time employment; it’s generally for the employer to decide; checked ${payGuidesChecked}.`,
    },
    {
      title: "IRS: Identifying full-time employees",
      url: "https://www.irs.gov/affordable-care-act/employers/identifying-full-time-employees",
      context: `For the ACA employer shared responsibility provisions, a full-time employee averages at least 30 hours of service a week or 130 hours a month; page updated September 14, 2026, checked ${payGuidesChecked}. That rule only.`,
    },
    {
      title: "BLS: Employment Situation, Table B-2 (average weekly hours)",
      url: "https://www.bls.gov/news.release/empsit.t18.htm",
      context: `Average weekly hours of all employees on private nonfarm payrolls, seasonally adjusted: 34.4 total, 40.6 manufacturing, 30.6 retail trade, 25.5 leisure and hospitality, September 2026 (preliminary; page last modified October 2, 2026); checked ${payGuidesChecked}. Monthly and revised; averages, not a schedule.`,
    },
    {
      title: "RealCostTools: salary to hourly methodology",
      url: "https://realcosttools.online/methodology/salary-to-hourly",
      context:
        "The formulas behind every amount in this guide: yearly pay ÷ paid hours, and hours a week × paid weeks.",
    },
  ],
};
