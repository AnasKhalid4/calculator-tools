import type { Guide } from "./guides";
import { D } from "./calculations/shared";
import { calculateCommute } from "./calculations/commute";
import { commuteDefault } from "./defaults";
import type { CommuteInput } from "./validation/schemas";
import { aaaUpkeepCents, dollars, guideGas, guidePriceText, number, usd } from "./trip-guide-data";

// Every route here is an example. Gas is EIA's current U.S. average and upkeep is AAA's 2026
// average, so the guide moves with `npm run update:gas`.
export const weeks = 48;
const base: CommuteInput = {
  ...commuteDefault,
  distance: 0,
  days: 5,
  weeks,
  mpg: 30,
  gas: guideGas.us,
  parking: 0,
  tolls: 0,
  wear: aaaUpkeepCents / 100,
  minutes: 0,
  timeValue: 0,
};
const commute = (over: Partial<CommuteInput>) => calculateCommute({ ...base, ...over });

// Tax on the last dollars of a raise: a federal bracket plus Social Security (6.2%) and Medicare
// (1.45%). State income tax is left out.
export const payrollTax = 7.65;
export const brackets = [12, 22];
export const raiseNeeded = (cost: number, bracket: number) =>
  new D(cost).div(new D(100).minus(bracket).minus(payrollTax).div(100)).toNumber();
export const keptFrom = (raise: number, bracket: number) =>
  new D(raise).mul(new D(100).minus(bracket).minus(payrollTax)).div(100).toNumber();

export const extraMiles = [5, 10, 15, 20, 30];
export const milesRows = extraMiles.map((distance) => {
  const cost = (days: number) => commute({ distance, days }).direct;
  return {
    distance,
    two: cost(2),
    three: cost(3),
    five: cost(5),
    at12: raiseNeeded(cost(5), 12),
    at22: raiseNeeded(cost(5), 22),
  };
});
export const extraMinutes = [5, 10, 15, 20, 30];
export const minutesRows = extraMinutes.map((minutes) => ({
  minutes,
  two: commute({ minutes, days: 2 }).hours,
  three: commute({ minutes, days: 3 }).hours,
  five: commute({ minutes, days: 5 }).hours,
}));

// Census QuickFacts, 2020-2024: average travel time to work, one way.
export const averageMinutes = 26.4;
export const averageFive = commute({ minutes: averageMinutes, days: 5 }).hours;
export const averageThree = commute({ minutes: averageMinutes, days: 3 }).hours;

// One offer, worked through: a $5,000 raise with 12 more miles and 20 more minutes each way.
export const offerRaise = 5000;
export const offerMiles = 12;
export const offerMinutes = 20;
export const offerRoute = commute({ distance: offerMiles, minutes: offerMinutes });
export const offerKept = keptFrom(offerRaise, 22);
export const offerLeft = new D(offerKept).minus(offerRoute.direct).toNumber();
export const offerPerHour = new D(offerLeft).div(offerRoute.hours).toNumber();

// Going back to the office five days: a 20-mile, 40-minute drive with $10 parking.
export const officeRoute = { distance: 20, minutes: 40, parking: 10 };
export const officeRows = [2, 3, 4].map((days) => {
  const r = commute({ ...officeRoute, days });
  return { days, cost: r.cashSaved, month: r.cashSaved / 12, hours: r.hoursSaved };
});
const parkingYear = commute({ parking: 10 }).direct;
const gasTwentyMiles = commute({ distance: 20, wear: 0 }).direct;

export const commuteRaiseGuide: Guide = {
  slug: "salary-increase-vs-longer-commute",
  tool: "commute",
  title: "How Much of a Raise Is Worth a Longer Commute?",
  heading: "How much of a raise is worth a longer commute?",
  description:
    "See what extra miles and office days cost a year, and the raise you’d need before tax to break even, for 5 to 30 more miles each way.",
  intro: `Ten more miles each way, five days a week, costs about ${dollars(milesRows[1].five)} a year in gas and upkeep. After tax, you’d need a raise of about ${dollars(milesRows[1].at22)} just to break even in the 22% federal bracket. Anything above that is pay for your extra time in the car.`,
  quickAnswer: [
    `Every extra mile each way costs about ${dollars(commute({ distance: 1 }).direct)} a year for a five-day driver, counting gas and upkeep.`,
    `Every extra 10 minutes each way takes ${number(minutesRows[1].five, 0)} hours a year. That’s ten 8-hour days.`,
    `Parking can matter more than gas. At $10 a day it’s ${dollars(parkingYear)} a year; the gas for 20 more miles each way is ${dollars(gasTwentyMiles)}.`,
    "Compare your take-home raise, not the number in the offer letter. Tax takes its share first.",
  ],
  cta: "Compare my two commutes",
  ctaNote: "Enter each route with its own miles, time and parking, and save both to compare them.",
  published: "2026-09-08",
  reviewed: "2026-12-28",
  image: {
    src: "/images/guides/salary-increase-vs-longer-commute.webp",
    alt: "A job offer and cash beside rush-hour traffic, with signs comparing higher salary and a longer commute.",
    caption: "Illustration. The offer pays more; the road takes some of it back.",
    width: 1672,
    height: 941,
  },
  exampleId: "commute-raise",
  sections: [
    {
      id: "extra-miles",
      heading: "What extra miles cost, and the raise that covers them",
      paragraphs: [
        "Find how many more miles you’d drive each way. The first three columns are the yearly cost for two, three or five days in the office. The last two are the raise you’d need, before tax, to cover the five-day cost.",
      ],
      table: {
        caption: `Yearly cost of a longer drive in a 30-MPG car, ${weeks} working weeks`,
        headers: [
          "Extra miles each way",
          "2 days a week",
          "3 days",
          "5 days",
          "Raise needed, 12% bracket",
          "Raise needed, 22% bracket",
        ],
        rows: milesRows.map((r) => [
          `${r.distance} miles`,
          dollars(r.two),
          dollars(r.three),
          dollars(r.five),
          dollars(r.at12),
          dollars(r.at22),
        ]),
        notes: [
          `Gas at ${guidePriceText}, plus AAA’s 2026 average of ${aaaUpkeepCents}¢ a mile for maintenance, repairs and tires. Parking and tolls are extra.`,
          "The raise covers federal income tax at that bracket plus 7.65% for Social Security and Medicare. State income tax would push it higher.",
        ],
      },
      sourceIndexes: [0, 1, 2, 3],
    },
    {
      id: "extra-time",
      heading: "What the extra time adds up to",
      paragraphs: [
        "A few minutes sound small until you multiply them by every trip in the year.",
        `The average U.S. commute is ${averageMinutes} minutes one way, the Census Bureau says. Five days a week, that’s about ${number(averageFive, 0)} hours a year. Three days a week, it’s about ${number(averageThree, 0)}.`,
      ],
      table: {
        caption: `Extra hours a year, ${weeks} working weeks`,
        headers: ["Extra minutes each way", "2 days a week", "3 days", "5 days"],
        rows: minutesRows.map((r) => [
          `${r.minutes} minutes`,
          `${number(r.two, 0)} hours`,
          `${number(r.three, 0)} hours`,
          `${number(r.five, 0)} hours`,
        ]),
        notes: [],
      },
      sourceIndexes: [4],
    },
    {
      id: "one-offer",
      heading: "One offer, worked through",
      paragraphs: [
        `Say a new job pays ${dollars(offerRaise)} more but adds ${offerMiles} miles and ${offerMinutes} minutes each way, five days a week. You’re in the 22% federal bracket.`,
        `About ${dollars(offerKept)} of the raise reaches you after tax. The longer drive takes ${dollars(offerRoute.direct)} of that, which leaves ${dollars(offerLeft)}. You also spend ${number(offerRoute.hours, 0)} more hours a year on the road, so the job pays you about ${usd(offerPerHour)} for each of them.`,
        "Is that enough? Compare it with what an hour of your time is worth to you. If you’d turn down that hourly rate for extra work, the raise is too small.",
      ],
      example: true,
      links: [
        {
          href: "/guides/60000-a-year-is-how-much-an-hour",
          label: "Work out what your current job pays per hour",
        },
      ],
    },
    {
      id: "more-office-days",
      heading: "Back to the office five days: what the extra days cost",
      paragraphs: [
        "A return-to-office rule works like a longer commute with no raise attached. What counts is the difference from your old schedule, since you were already paying for some of those trips.",
      ],
      table: {
        caption: "Moving to five office days: a 20-mile, 40-minute drive each way with $10 parking",
        headers: ["Old schedule", "Extra cost a year", "Per month", "Extra hours a year"],
        rows: officeRows.map((r) => [
          `${r.days} days a week`,
          dollars(r.cost),
          dollars(r.month),
          `${number(r.hours, 0)} hours`,
        ]),
        notes: [
          "Same car, gas price and upkeep as above. Swap in your own route in the calculator.",
          "A monthly parking permit you already pay for doesn’t cost more when you use it more.",
        ],
      },
      checklist: [
        "Ask your employer about parking, transit passes or a travel allowance. Bring the yearly number.",
        "Lunches, childcare and clothes may change too. Count only what you’d spend on top of today.",
        "If you take transit, a monthly pass may already cover the extra days.",
      ],
      links: [
        {
          href: "/guides/commuter-benefit-pretax-savings",
          label: "Pay for transit or parking with pre-tax money",
        },
      ],
    },
    {
      id: "before-you-decide",
      heading: "Before you accept",
      paragraphs: ["Two commutes with the same miles can feel very different. Check these first:"],
      checklist: [
        "Drive or ride the route once at the time you’d really travel.",
        "Ask how many office days are required, and whether that’s in writing.",
        "Compare health insurance, retirement contributions and paid time off, not only pay.",
        "If you’d move closer instead, compare the rent as well.",
      ],
      links: [
        {
          href: "/tools/commute-cost#calculator",
          label: "Compare the cost of both routes",
        },
      ],
    },
  ],
  sources: [
    {
      title: "EIA: Gasoline and Diesel Fuel Update",
      url: "https://www.eia.gov/petroleum/gasdiesel/",
      context: `U.S. regular gasoline for the week of ${guideGas.week}, released ${guideGas.released}. All taxes included.`,
    },
    {
      title: "AAA: Your Driving Costs 2026 fact sheet",
      url: "https://newsroom.aaa.com/asset/2026_factsheet_your_driving_cost/",
      context:
        "Maintenance, repairs and tires: 11.7¢ a mile, averaged over five years and 75,000 miles for new vehicles. Checked December 28, 2026.",
    },
    {
      title: "IRS: 2027 tax brackets (Rev. Proc. 2026-35)",
      url: "https://www.irs.gov/pub/irs-drop/rp-26-35.pdf",
      context:
        "Federal income tax rates for 2027 include 12% and 22%. Which one applies depends on your taxable income and filing status. Checked December 28, 2026.",
    },
    {
      title: "Social Security Administration: tax rate and yearly limit",
      url: "https://www.ssa.gov/OACT/COLA/cbb.html",
      context:
        "Employees pay 6.2% on earnings up to $192,300 in 2027. Medicare adds 1.45%. Checked December 28, 2026.",
    },
    {
      title: "Census Bureau: average travel time to work",
      url: "https://www.census.gov/quickfacts/fact/table/US/LFE305224",
      context:
        "26.4 minutes one way for workers aged 16 and over, 2020–2024. Checked December 28, 2026.",
    },
  ],
};
