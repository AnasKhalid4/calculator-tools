import type { Guide } from "./guides";
import { rentDefault } from "./defaults";
import { calculateRent } from "./calculations/rent";

// Every input below is fictional. These are not average rents, average wages for any
// occupation or location, or a calculation of anybody's taxes. The upfront move-in fields
// are deliberately zero: this guide answers the monthly question, not the cash-before-keys one.
export const hourlyRentInput = {
  ...rentDefault,
  income: 18,
  incomePeriod: "hourly" as const,
  hours: 40,
  weeks: 52,
  benchmark: 30,
  rent: 900,
  utilities: 150,
  insurance: 20,
  parking: 0,
  otherHousing: 0,
  takeHome: 2560,
  debt: 320,
  essentials: 950,
  savings: 125,
  security: 0,
  proration: "full" as const,
};

// The same wage, the same rent, the same bills. Only the hours and the paid weeks move.
// 34.4 and 33.8 are BLS's August 2026 average workweeks, used here as scenarios rather
// than as a prediction of anyone's schedule.
export const hourlyRentSchedules = [
  { hours: 40, weeks: 52, label: "40 hours, 52 paid weeks" },
  { hours: 40, weeks: 48, label: "40 hours, 48 paid weeks" },
  { hours: 34.4, weeks: 52, label: "34.4 hours, 52 paid weeks" },
  { hours: 33.8, weeks: 52, label: "33.8 hours, 52 paid weeks" },
  { hours: 33.8, weeks: 48, label: "33.8 hours, 48 paid weeks" },
] as const;

export const hourlyRentCautious = { ...hourlyRentInput, hours: 33.8, weeks: 48 };
export const hourlyRentWages = [18, 20, 22, 25] as const;

const base = calculateRent(hourlyRentInput);
const cautious = calculateRent(hourlyRentCautious);
const schedules = hourlyRentSchedules.map((s) => ({
  ...s,
  annualHours: s.hours * s.weeks,
  result: calculateRent({ ...hourlyRentInput, hours: s.hours, weeks: s.weeks }),
}));
const wages = hourlyRentWages.map((wage) => ({
  wage,
  full: calculateRent({ ...hourlyRentInput, income: wage }),
  short: calculateRent({ ...hourlyRentCautious, income: wage }),
}));

const annualHoursFull = hourlyRentInput.hours * hourlyRentInput.weeks;
const annualHoursCautious = hourlyRentCautious.hours * hourlyRentCautious.weeks;
const hoursLost = annualHoursFull - annualHoursCautious;
const monthlyHoursCautious = annualHoursCautious / 12;
// The wage that reproduces the full-schedule gross on the cautious schedule, to the cent.
const equivalentWage = Math.round((base.gross / monthlyHoursCautious) * 100) / 100;
const benchmarkGap = base.rentBenchmark - cautious.rentBenchmark;

const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
// Headings and round prose amounts print without cents, as the other guides' headings do.
const whole = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
// The calculator reports the housing share to one decimal place; match it rather than re-round.
const pct = (value: number | null) =>
  value === null
    ? "Not calculated"
    : `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value)}%`;
const count = (value: number) => new Intl.NumberFormat("en-US").format(value);

export const hourlyRentGuide: Guide = {
  slug: "rent-affordability-hourly-wage",
  tool: "rent",
  title: "How Much Rent Can You Afford Making $18 an Hour?",
  heading: "What rent can you actually cover on an hourly wage?",
  description: `At $18 an hour, full time is ${whole(base.gross)} a month before tax and 30% of it is ${whole(base.benchmark)} for housing. See $18 to $25 an hour, shorter schedules and what rent leaves.`,
  intro:
    "An hourly wage becomes a rent budget only once you fix hours a week and paid weeks a year. This guide works the arithmetic at $18, $20, $22 and $25 an hour and shows how much those two assumptions move it.",
  quickAnswer: [
    `Full time at $18 an hour (40 hours, 52 paid weeks) is ${money(base.gross * 12)} a year, or ${money(base.gross)} a month before tax. Thirty percent of that is ${money(base.benchmark)} for all housing costs.`,
    `Take out ${money(base.housing)} of utilities and renters insurance and the rent-only figure is ${money(base.rentBenchmark)}. On the same terms, $20 an hour gives ${money(wages[1].full.rentBenchmark)}, $22 gives ${money(wages[2].full.rentBenchmark)} and $25 gives ${money(wages[3].full.rentBenchmark)}.`,
    `Fewer paid hours lower it: at 33.8 hours a week over 48 paid weeks, the same $18 an hour supports ${money(cautious.rentBenchmark)}, which is ${money(benchmarkGap)} less.`,
    "Thirty percent is the line HUD uses to measure housing cost burden, not a rule you must meet. Check any rent against your take-home pay as well.",
  ],
  cta: "Check what rent my wage supports",
  ctaNote:
    "Bring your hourly rate, the hours you are actually scheduled, the paid weeks you actually get, and take-home pay from a real pay stub. The calculator does not estimate your taxes.",
  published: "2026-09-23",
  reviewed: "2026-09-20",
  author: "RealCostTools",
  showDefaultExample: false,
  image: {
    src: "/images/guides/rent-affordability-hourly-wage.webp",
    alt: "A small white model house, a set of keys, a green calculator and a round clock on a wooden table, with an open notebook and pencil in front and apartment buildings outside the window.",
    caption:
      "The clock is the point: an hourly wage becomes monthly rent money only once hours and paid weeks are set. Any writing in the illustration is decorative; every figure in this guide is in the tables below.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "not-a-salary-yet",
      heading: "$18 an hour is how much a year? It depends on two numbers",
      paragraphs: [
        "By RealCostTools. Sources checked September 20, 2026. For renters in the United States; all amounts are U.S. dollars.",
        "One way to answer what rent $18 an hour supports multiplies by 2,080 — forty hours, fifty-two weeks — then takes 30 percent. Both steps are assumptions, and the first one is doing more work than the second. Forty hours is a schedule your employer sets, and fifty-two paid weeks assumes you are paid for weeks you do not work.",
        `At 40 hours and 52 paid weeks, $18 an hour is ${money(base.gross * 12)} a year before tax; at ${hourlyRentCautious.hours} hours over ${hourlyRentCautious.weeks} paid weeks it is ${money(cautious.gross * 12)}.`,
        `On the fictional inputs below, moving from forty hours over fifty-two paid weeks to ${hourlyRentCautious.hours} hours over ${hourlyRentCautious.weeks} changes the rent this wage supports by ${whole(benchmarkGap)} a month, at the same ${whole(hourlyRentInput.income)} an hour. Across the range the effect is larger than the range itself: ${whole(25)} an hour on the cautious schedule leaves less room than ${whole(20)} an hour on the generous one.`,
        "This guide answers the monthly question only. What you need in cash before the keys is a different calculation with its own guide.",
      ],
      links: [
        {
          href: "/about",
          label: "About RealCostTools and how the calculations are checked",
        },
        {
          href: "/guides/20-an-hour-is-how-much-a-year",
          label: "See $20 an hour a year on other schedules and with overtime",
        },
        {
          href: "/tools/salary-to-hourly",
          label: "Convert any hourly wage to monthly and yearly pay",
        },
      ],
    },
    {
      id: "what-to-collect",
      heading: "What to write down before you can answer this",
      paragraphs: [
        "Every item here is something you can look up rather than estimate. Where you cannot look one up — a schedule that changes week to week, for example — use the worst recent month rather than the best, and note that you did.",
      ],
      checklist: [
        "Your hourly rate, before any deduction.",
        "The hours a week you are actually scheduled, not the hours the job was advertised at.",
        "The paid weeks a year: 52 only if you are paid when you do not work, which depends on your employer rather than on the calendar.",
        "Take-home pay from a recent pay stub. The calculator derives no tax and invents no rate.",
        "Recurring non-rent housing costs: tenant-paid utilities, renters insurance, parking, storage.",
        "Monthly debt payments, monthly essentials, and whatever you intend to save each month.",
      ],
    },
    {
      id: "what-thirty-percent-is",
      heading: "What the 30 percent figure actually is",
      paragraphs: [
        "The 30 percent rule is real, but it is a measuring instrument rather than a budget. HUD uses it to count households with housing problems: it treats a housing cost burden of 30 to 50 percent of income as moderate, and a burden above 50 percent as severe. Its worst case needs measure applies that severe threshold to renter households with very low incomes — at or below 50 percent of area median income — who receive no government housing assistance.",
        "Two other numbers get mistaken for the same thing. HUD's income limits are eligibility thresholds for assisted housing programs, built from Median Family Income estimates and Fair Market Rent area definitions; the FY 2026 limits took effect on May 1, 2026. And the housing share reported by the Bureau of Labor Statistics is a share of spending, not of income.",
        "The table says what each one measures, so you can stop borrowing authority from the wrong one.",
      ],
      table: {
        caption: "Four figures near 30 percent, and the different questions they answer",
        headers: ["Figure", "What it measures", "What it is not"],
        rows: [
          [
            "A cost burden of 30 to 50 percent of income",
            "HUD's moderate band, used to classify households with housing problems in its Worst Case Housing Needs series.",
            "Not a budget recommendation, not a legal limit, and not a threshold any household must stay under.",
          ],
          [
            "A cost burden above 50 percent of income",
            "HUD's severe band. Combined with very low income and no housing assistance, it is part of the worst case needs definition for renters.",
            "Not a prediction about any individual household, and not a statement that a lower share is comfortable.",
          ],
          [
            "33.4 percent, BLS Consumer Expenditure Survey, 2024",
            "Housing's share of average annual expenditures across all consumer units: $26,266 of $78,535.",
            "Not a share of income, and not rent. The category is broader than shelter, and it averages owners and renters together.",
          ],
          [
            "HUD income limits",
            "Eligibility thresholds for assisted housing programs, set by area from Median Family Income estimates and Fair Market Rent area definitions.",
            "Not an affordability benchmark, not a rent cap, and not a rule that applies to a private-market lease.",
          ],
        ],
        notes: [
          "The calculator's benchmark is a percentage of gross monthly income applied to total housing cost, then reduced by the non-rent housing costs you enter, which is why the rent-only figure it reports is lower than a flat 30 percent of income.",
        ],
      },
      sourceIndexes: [0, 1, 2, 3],
    },
    {
      id: "worked-example",
      heading: `Worked example: ${whole(hourlyRentInput.income)} an hour, ${whole(hourlyRentInput.rent)} rent, ${whole(base.remaining ?? 0)} left over`,
      paragraphs: [
        "Every input here is fictional. These are not average rents, average wages for any occupation or metropolitan area, average utility bills, or a calculation of anybody's taxes. Replace all of them with your own.",
        `Assume ${whole(hourlyRentInput.income)} an hour, ${hourlyRentInput.hours} hours a week, ${hourlyRentInput.weeks} paid weeks a year, and the benchmark set to ${hourlyRentInput.benchmark} percent. Assume tenant-paid utilities of ${whole(hourlyRentInput.utilities)} a month and renters insurance of ${whole(hourlyRentInput.insurance)}, with no parking and no other recurring housing charge. Take-home pay of ${whole(hourlyRentInput.takeHome)} a month is an input, not a result: the tool derives no tax from the wage. Against it sit ${whole(hourlyRentInput.debt)} of debt payments, ${whole(hourlyRentInput.essentials)} of essentials and a ${whole(hourlyRentInput.savings)} savings target.`,
        "Excluded: every upfront cost is set to zero, so no deposit, fee, first or last month's rent or moving expense appears in any figure below. Excluded too are annual rent increases, a raise, a change in hours, and any month in which the bills differ. These are this month's dollars repeated, not a lease modeled over time.",
      ],
      table: {
        caption: `Fictional monthly budget: ${whole(hourlyRentInput.income)} an hour at ${hourlyRentInput.hours} hours a week and ${hourlyRentInput.weeks} paid weeks`,
        headers: ["Item", "Amount"],
        rows: [
          [
            `Gross monthly income: ${money(hourlyRentInput.income)} × ${hourlyRentInput.hours} hours × ${hourlyRentInput.weeks} weeks ÷ 12`,
            money(base.gross),
          ],
          [`${hourlyRentInput.benchmark} percent of gross monthly income`, money(base.benchmark)],
          ["Non-rent housing: utilities and renters insurance", money(base.housing)],
          [
            `Rent-only benchmark at ${hourlyRentInput.benchmark} percent`,
            money(base.rentBenchmark),
          ],
          ["Rent-only benchmark at the tool's 25 percent comparison", money(base.conservative)],
          ["The rent actually being considered", money(hourlyRentInput.rent)],
          ["Total housing as a share of gross income", pct(base.housingShare)],
          ["Cash-flow rent ceiling, from take-home pay", money(base.cashFlow ?? 0)],
          [
            `What is left in the month after paying ${whole(hourlyRentInput.rent)}`,
            money(base.remaining ?? 0),
          ],
        ],
        notes: [
          `The income line is the whole hourly problem in one row: ${money(hourlyRentInput.income)} × ${hourlyRentInput.hours} × ${hourlyRentInput.weeks} = ${money(hourlyRentInput.income * annualHoursFull)} a year, and ${money(hourlyRentInput.income * annualHoursFull)} ÷ 12 = ${money(base.gross)} a month. The rent-only benchmark then subtracts the non-rent housing: ${money(base.benchmark)} − ${money(base.housing)} = ${money(base.rentBenchmark)}.`,
          `The cash-flow ceiling is a different subtraction on a different number: ${money(hourlyRentInput.takeHome)} − ${money(hourlyRentInput.debt)} − ${money(hourlyRentInput.essentials)} − ${money(hourlyRentInput.savings)} − ${money(base.housing)} = ${money(base.cashFlow ?? 0)}.`,
          `The two ceilings disagree, and both are correct. The percentage says ${money(base.rentBenchmark)} while the rent is ${money(hourlyRentInput.rent)}, putting total housing at ${pct(base.housingShare)} of gross income, inside the band HUD classifies as a moderate cost burden. The budget says the payment clears, with ${money(base.remaining ?? 0)} a month behind it. Whether ${whole(base.remaining ?? 0)} is enough margin is the actual decision, and no percentage answers it.`,
        ],
      },
      sourceIndexes: [0],
    },
    {
      id: "hours-assumption",
      heading: `Change only the hours and the answer moves ${whole(benchmarkGap)} a month`,
      paragraphs: [
        "The next table holds the wage, the rent and every bill exactly as above. Only the hours a week and the paid weeks a year change, and the rows are scenarios rather than forecasts.",
        "Two of them come from what BLS measured in August 2026: the average workweek for all employees on private nonfarm payrolls was 34.4 hours, and for production and nonsupervisory employees on private nonfarm payrolls it was 33.8 hours. Both are seasonally adjusted averages for an entire group of employees, so neither is a statement about what any individual is scheduled. In the same month, 4.4 million people were working part time for economic reasons — they wanted full-time work, but their hours had been cut or they could not find it.",
        "The paid-weeks rows are an assumption about your employer rather than about the calendar. In March 2025, paid vacation was available to 93 percent of full-time private industry workers and 40 percent of part-time ones; paid holidays, 92 percent against 50 percent. Among occupations whose average wage fell in the lowest 25 percent, 55 percent of private industry workers had access to paid vacation and 61 percent to paid holidays. Those wage groupings are built from the average wage for the occupation and include workers earning both above and below the threshold.",
      ],
      table: {
        caption: `Fictional schedules at the same ${whole(hourlyRentInput.income)} an hour, with the same ${whole(hourlyRentInput.rent)} rent and the same ${whole(base.housing)} of non-rent housing`,
        headers: [
          "Hours a week and paid weeks",
          "Hours a year",
          "Gross monthly income",
          `Rent-only benchmark at ${hourlyRentInput.benchmark}%`,
          `Housing share if rent is ${whole(hourlyRentInput.rent)}`,
        ],
        rows: schedules.map((s) => [
          s.label,
          count(s.annualHours),
          money(s.result.gross),
          money(s.result.rentBenchmark),
          pct(s.result.housingShare),
        ]),
        notes: [
          `The gap between the first row and the last is ${count(hoursLost)} hours a year, which at ${money(hourlyRentInput.income)} an hour is ${money(hourlyRentInput.income * hoursLost)} of gross pay, or ${money((hourlyRentInput.income * hoursLost) / 12)} a month. Thirty percent of that monthly amount is ${money(benchmarkGap)} — exactly the distance between ${money(base.rentBenchmark)} and ${money(cautious.rentBenchmark)} in the benchmark column.`,
          `The same ${whole(hourlyRentInput.rent)} rent moves from ${pct(base.housingShare)} of gross income to ${pct(cautious.housingShare)} without the rent or the wage changing. Both readings sit in HUD's 30-to-50-percent band; the second sits near the top of it.`,
          "The cash-flow ceiling is deliberately absent from this table. Take-home pay is an input the tool does not derive from hours, so cutting the hours here would leave it wrong rather than lower. Fewer hours would reduce it too: not calculated.",
        ],
      },
      sourceIndexes: [0, 4, 5],
    },
    {
      id: "across-the-range",
      heading: `${whole(18)}, ${whole(20)}, ${whole(22)} and ${whole(25)} an hour, on both schedules`,
      paragraphs: [
        "People search this question at four wages in particular, so here are all four, each run twice: once on forty hours over fifty-two paid weeks, and once on the cautious schedule from the table above. Everything else is held at the worked example's values.",
        "Read it across rather than down. The columns are further apart than the rows.",
      ],
      table: {
        caption: `Fictional comparison: four hourly wages, two schedules, the same ${whole(base.housing)} of non-rent housing`,
        headers: [
          "Hourly wage",
          `Gross monthly at ${hourlyRentInput.hours}×${hourlyRentInput.weeks}`,
          "Rent-only benchmark",
          `Gross monthly at ${hourlyRentCautious.hours}×${hourlyRentCautious.weeks}`,
          "Rent-only benchmark",
        ],
        rows: wages.map((w) => [
          `${money(w.wage)} an hour`,
          money(w.full.gross),
          money(w.full.rentBenchmark),
          money(w.short.gross),
          money(w.short.rentBenchmark),
        ]),
        notes: [
          `The two schedules are worth more than the wage range. ${whole(25)} an hour on the cautious schedule supports ${money(wages[3].short.rentBenchmark)} of rent, which is less than the ${money(wages[1].full.rentBenchmark)} that ${whole(20)} an hour supports on the generous one. Seven dollars an hour disappears into hours that were assumed rather than worked.`,
          `Put the other way: to reach the ${money(base.gross)} of gross monthly income that ${money(hourlyRentInput.income)} × ${hourlyRentInput.hours} × ${hourlyRentInput.weeks} produces, while working ${hourlyRentCautious.hours} hours over ${hourlyRentCautious.weeks} paid weeks, you would need ${money(base.gross)} ÷ ${monthlyHoursCautious} hours a month = ${money(equivalentWage)} an hour, rounded to the cent. That is ${money(equivalentWage - hourlyRentInput.income)} more than the wage in the question.`,
        ],
      },
    },
    {
      id: "benchmark-versus-budget",
      heading: "The percentage and your budget answer different questions",
      paragraphs: [
        "The benchmark asks what share of income housing would take. The cash-flow ceiling asks what is left once the commitments you listed are paid. They can disagree in either direction, and the useful one is whichever is lower.",
        "The benchmark's weakness is that it knows nothing about you: two people on the same gross income, one with a car loan and one without, get the same number. The cash-flow ceiling's weakness is the opposite — it is exactly as honest as the essentials figure you typed, and an omitted expense makes it too generous. Leave take-home blank and the tool reports the benchmark alone rather than inventing a tax rate to fill the gap.",
        "Neither ceiling is a landlord's decision. Income multiples, credit checks and screening criteria belong to the property, vary between them, and are not modeled here. Where an income multiple is the gate, as with New York City's 40 times rule, it is worth seeing exactly what it permits and what it leaves out.",
      ],
      links: [
        {
          href: "/guides/nyc-rent-affordability-40x",
          label: "How a landlord's 40x income rule decides the answer instead",
        },
      ],
    },
    {
      id: "what-this-does-not-price",
      heading: "What this guide does not price",
      paragraphs: [
        "It does not price the move. Deposits, fees, first and last month's rent, utility setup and the truck are a separate total on a separate calendar, and a rent you can cover monthly can still need more cash up front than you have. That total is worked through in its own guide, using the same calculator.",
        "It does not price getting to work. In the 2024 Consumer Expenditure Survey, transportation was the second-largest category of household spending at 17.0 percent, or $13,318 a year, behind housing at 33.4 percent. A cheaper rent farther out moves money between those two categories rather than removing it, and the amount moved is worth calculating before you sign.",
        "It does not tell you what rent costs where you are looking. It does not model an irregular schedule beyond letting you enter a lower one, it excludes a second job and tips unless you fold them into the hourly rate yourself, and it assumes the rent stays fixed for as long as you look at it.",
      ],
      links: [
        {
          href: "/guides/apartment-move-in-costs",
          label: "What you need in cash before you get the keys",
        },
        {
          href: "/guides/salary-increase-vs-longer-commute",
          label: "How to weigh extra pay against a longer journey to work",
        },
      ],
      sourceIndexes: [3],
    },
    {
      id: "run-your-own-wage",
      heading: "Run your own wage through it",
      paragraphs: [
        "Set the income period to hourly, enter your rate, then enter the hours and paid weeks deliberately rather than accepting forty and fifty-two. Add your non-rent housing, and take-home pay from a pay stub if you want the second ceiling.",
        "Then change the hours alone and watch the benchmark move. If a plausible schedule takes the rent you are considering from comfortable to burdened, the schedule is the thing to get confirmed in writing before the lease is.",
      ],
      links: [
        {
          href: "/tools/rent-affordability-move-in#calculator",
          label: "Check what rent my wage supports",
        },
      ],
    },
  ],
  sources: [
    {
      title: "HUD USER: Worst Case Housing Needs, housing trends data",
      url: "https://www.huduser.gov/portal/worstcase.html",
      context:
        "Used for HUD's cost-burden bands: moderate burdens of 30 to 50 percent of income, severe burdens above 50 percent, and very low income defined as at or below 50 percent of HUD Area Median Family Income. No count, estimate or trend from the underlying American Housing Survey tabulations is taken, and the bands are reported as classification thresholds rather than as budgeting advice. Checked September 20, 2026.",
    },
    {
      title: "HUD USER: Worst Case Housing Needs",
      url: "https://www.huduser.gov/portal/AFWCN.html",
      context:
        "Used for the worst case needs definition: renter households with very low incomes who receive no government housing assistance and pay more than one-half of their income for rent, live in severely inadequate conditions, or both. The 2025 report itself was not opened and nothing is taken from it, so no figure from any report in the series appears in this guide. Checked September 20, 2026.",
    },
    {
      title: "HUD: Income Limits",
      url: "https://www.huduser.gov/portal/datasets/il.html",
      context:
        "Used only for what income limits are for: eligibility for assisted housing programs, developed from Median Family Income estimates and Fair Market Rent area definitions, with the FY 2026 limits effective May 1, 2026. No income limit for any area is quoted, the documentation system and the official PDF and Excel files were not opened, and the separate Multifamily Tax Subsidy Project and Homeowner Assistance Fund limits are not covered. Checked September 20, 2026.",
    },
    {
      title: "BLS: Consumer Expenditures — 2024",
      url: "https://www.bls.gov/news.release/cesan.nr0.htm",
      context:
        "News release USDL-25-1586, issued December 19, 2025. Used for average annual expenditures of $78,535 per consumer unit, housing at $26,266 or 33.4 percent, and transportation at $13,318 or 17.0 percent. Both are shares of total expenditures rather than of income, and this guide says so rather than converting them. The rented-dwellings line, the income quintile table and average income before taxes are not used as an affordability benchmark, and no figure here is applied to an individual household. Checked September 20, 2026.",
    },
    {
      title: "BLS: The Employment Situation — August 2026",
      url: "https://www.bls.gov/news.release/empsit.nr0.htm",
      context:
        "News release USDL-26-1435, issued September 4, 2026. Used for the seasonally adjusted average workweek of 34.4 hours for all employees on private nonfarm payrolls and 33.8 hours for production and nonsupervisory employees, and for the 4.4 million people employed part time for economic reasons. These are group averages and counts, used here as scenario inputs; they are not a prediction of any reader's schedule. The earnings, employment and unemployment figures in the release are not used. Checked September 20, 2026.",
    },
    {
      title: "BLS: Employee Benefits in the United States — March 2025, Table 6",
      url: "https://www.bls.gov/news.release/ebs2.t06.htm",
      context:
        "News release USDL-25-1464, issued September 25, 2025. Used for private industry access to paid vacation and paid holidays by work status (93 and 92 percent full time, 40 and 50 percent part time) and for occupations whose average wage falls in the lowest 25 percent (55 and 61 percent). Access is not participation, and the wage categories are built from an occupation's average wage and include workers earning above and below the threshold, as the table's own footnote states. Paid sick leave, the civilian and government columns, and every other benefit in the release are not used. Checked September 20, 2026.",
    },
  ],
};
