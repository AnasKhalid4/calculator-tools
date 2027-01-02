import type { Guide } from "./guides";
import { rentDefault } from "./defaults";
import { calculateRent } from "./calculations/rent";
import { D } from "./calculations/shared";
import { money } from "./format";

const usd = (n: number) => money(n, 2);
const usd0 = (n: number) => money(n, 0);

// Example bills: $150 of utilities and $20 of renters insurance a month.
export const otherHousing = 170;
export const rentOn = (wage: number, hours = 40, weeks = 52) =>
  calculateRent({
    ...rentDefault,
    income: wage,
    incomePeriod: "hourly",
    hours,
    weeks,
    benchmark: 30,
    rent: 900,
    utilities: 150,
    insurance: 20,
    takeHome: 2560,
    debt: 320,
    essentials: 950,
    savings: 125,
    security: 0,
    proration: "full",
  });
export const wages = [15, 16, 18, 20, 22, 25, 28, 30];
export const schedules = [
  { hours: 40, weeks: 52, label: "40 hours, every week paid" },
  { hours: 40, weeks: 50, label: "40 hours, 2 weeks unpaid" },
  { hours: 35, weeks: 52, label: "35 hours, every week paid" },
  { hours: 35, weeks: 50, label: "35 hours, 2 weeks unpaid" },
  { hours: 30, weeks: 52, label: "30 hours, every week paid" },
  { hours: 25, weeks: 52, label: "25 hours, every week paid" },
];
const eighteen = rentOn(18);

// Census QuickFacts, 2020-2024: median gross rent, which includes utilities.
export const medianRent = 1413;
/** Full-time hourly wage at which a monthly housing cost is 30% of pay before tax. */
export const wageFor = (housing: number) => new D(housing).div(0.3).mul(12).div(2080).toNumber();
export const medianWage = wageFor(medianRent);

export const hourlyRentGuide: Guide = {
  slug: "rent-affordability-hourly-wage",
  tool: "rent",
  title: "How Much Rent Can I Afford at $18 an Hour? $15–$30 Table",
  heading: "How much rent can you afford on an hourly wage?",
  description:
    "At $18 an hour full time, 30% of your pay is $936 a month for rent and utilities. See $15 to $30 an hour, shorter weeks, and what’s left after bills.",
  intro: `At $18 an hour, full time, about ${usd0(eighteen.benchmark)} a month for rent and utilities together. That’s 30% of your pay before tax. If utilities and renters insurance take $${otherHousing}, about ${usd0(eighteen.rentBenchmark)} is left for rent. Shorter weeks and unpaid time off bring it down fast, so use the hours you really get.`,
  quickAnswer: [
    `Quick math: at full-time hours, every $1 an hour supports about $52 a month of housing.`,
    `$15 an hour: about ${usd0(rentOn(15).benchmark)} a month for rent and utilities. $20: ${usd0(rentOn(20).benchmark)}. $25: ${usd0(rentOn(25).benchmark)}.`,
    `The typical U.S. renter pays ${usd0(medianRent)} a month with utilities. To keep that at 30%, you’d need about ${usd(medianWage)} an hour, full time.`,
    "Then check your real budget. Your take-home pay and your other bills decide what you can carry, not a percentage.",
  ],
  cta: "Check the rent my wage supports",
  ctaNote:
    "You need your hourly rate, the hours you’re really scheduled and, ideally, a recent pay stub.",
  published: "2026-09-23",
  reviewed: "2026-12-28",
  image: {
    src: "/images/guides/rent-affordability-hourly-wage.webp",
    alt: "A small white model house, a set of keys, a green calculator and a round clock on a wooden table, with an open notebook and pencil in front and apartment buildings outside the window.",
    caption: "Illustration. On an hourly wage, the clock matters as much as the rate.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "rent-by-wage",
      heading: "Rent by hourly wage: $15 to $30",
      paragraphs: [
        "The third column is 30% of your pay before tax, for all your housing costs. The fourth takes out utilities and renters insurance, so it’s the rent itself.",
      ],
      table: {
        caption: `Monthly rent at 30% of pay, with $${otherHousing} a month of utilities and insurance`,
        headers: [
          "Hourly wage",
          "Monthly pay before tax",
          "30% for housing",
          "Rent you could pay",
          "Rent at 35 hours a week",
        ],
        rows: wages.map((wage) => {
          const full = rentOn(wage);
          return [
            usd(wage),
            usd0(full.gross),
            usd0(full.benchmark),
            usd0(full.rentBenchmark),
            usd0(rentOn(wage, 35).rentBenchmark),
          ];
        }),
        notes: [
          "Full time here means 40 hours a week, 52 paid weeks a year. Utilities are an example; ask what the last tenant paid.",
        ],
      },
    },
    {
      id: "your-real-hours",
      heading: "Use your real hours, not 40",
      paragraphs: [
        `Your schedule can change the answer as much as a raise would. On the same $18 an hour, going from 40 hours to 35 takes ${usd0(eighteen.rentBenchmark - rentOn(18, 35).rentBenchmark)} a month off the rent you can support.`,
        "If your hours move around, use the worst month you’ve had lately, not the best. And count a week only if you’re paid for it. Federal law doesn’t require pay for holidays or vacation.",
      ],
      table: {
        caption: "$18 an hour on different schedules",
        headers: ["Schedule", "Monthly pay before tax", "30% for housing", "Rent you could pay"],
        rows: schedules.map((s) => {
          const r = rentOn(18, s.hours, s.weeks);
          return [s.label, usd0(r.gross), usd0(r.benchmark), usd0(r.rentBenchmark)];
        }),
        notes: [],
      },
      sourceIndexes: [1],
      links: [
        {
          href: "/guides/60000-a-year-is-how-much-an-hour",
          label: "Turn any hourly wage into yearly and monthly pay",
        },
      ],
    },
    {
      id: "check-your-budget",
      heading: "Check it against your real budget",
      paragraphs: [
        `Say you make $18 an hour and take home $2,560 a month. You pay $320 toward debt, $950 for food, transport and other basics, and save $125. After $${otherHousing} for utilities and insurance, you have ${usd0(eighteen.cashFlow!)} for rent.`,
        `A ${usd0(900)} apartment would leave you ${usd0(eighteen.remaining!)} a month. It’s above the 30% line, at ${eighteen.housingShare!.toFixed(0)}% of your pay before tax, but the bills get paid. Whether ${usd0(eighteen.remaining!)} is enough of a cushion is up to you.`,
        "The two checks can disagree in either direction. Trust the lower one.",
      ],
      links: [
        {
          href: "/tools/rent-affordability-move-in#calculator",
          label: "Run both checks with your own numbers",
        },
      ],
    },
    {
      id: "thirty-percent",
      heading: "Where the 30% rule comes from",
      paragraphs: [
        "It’s how the Department of Housing and Urban Development measures strain, not a rule you have to follow. HUD calls 30% to 50% of income a moderate cost burden and more than 50% a severe one.",
        `By that measure, a lot of full-time workers are stretched. The median rent with utilities was ${usd0(medianRent)} a month in 2020–2024, the Census Bureau says. At 30%, that takes about ${usd(medianWage)} an hour for 40 hours a week, all year.`,
      ],
      sourceIndexes: [0, 2],
    },
    {
      id: "make-it-work",
      heading: "If the rent you find is higher",
      paragraphs: ["A few things move the number more than hunting for a cheaper listing:"],
      checklist: [
        "Split it. With a roommate, you compare your share of the rent and utilities with your own pay.",
        "Get your hours in writing. A steady 40 supports a lot more than an average of 33.",
        "Ask what’s included. A place with heat and water in the rent can beat a cheaper one without.",
        "Add the drive. A lower rent farther out can cost you more in gas and time.",
        "Plan the cash too. Moving in can take two or three months’ rent up front.",
      ],
      links: [
        {
          href: "/tools/rent-split#calculator",
          label: "Compare your share of rent and bills with a roommate",
        },
        {
          href: "/guides/apartment-move-in-costs",
          label: "See how much cash you need to move in",
        },
        {
          href: "/guides/nyc-rent-affordability-40x",
          label: "Renting in New York City? See the 40x income rule",
        },
      ],
    },
  ],
  sources: [
    {
      title: "HUD: housing cost burdens",
      url: "https://www.huduser.gov/portal/worstcase.html",
      context:
        "30% to 50% of income is a moderate burden, above 50% a severe one. Checked September 23, 2026.",
    },
    {
      title: "U.S. Department of Labor: Vacation Leave",
      url: "https://www.dol.gov/general/topic/workhours/vacation_leave",
      context:
        "Federal law doesn’t require payment for time not worked, such as vacations or holidays. Checked October 4, 2026.",
    },
    {
      title: "Census Bureau: median gross rent",
      url: "https://www.census.gov/quickfacts/fact/table/US/HSG860224",
      context:
        "$1,413 a month in 2020–2024. Gross rent includes utilities. Checked December 28, 2026.",
    },
  ],
};
