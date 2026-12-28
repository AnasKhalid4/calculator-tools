import type { Guide } from "./guides";
import irs from "../data/irs-mileage-rates.json";
import { longDate } from "./catalog";
import { wholeCents } from "./format";
import {
  aaaUpkeepCents,
  guideGas,
  guidePriceText,
  guideTrip,
  number,
  perGallonText,
  perMileText,
  usd,
} from "./trip-guide-data";

// Example rides in a 30-MPG car, priced at EIA's current U.S. average.
export const ride = guideTrip({ distance: 120, people: 2 });
export const exampleMph = 60;
export const byHours = [1, 2, 3, 4, 6, 8].map((hours) => ({
  hours,
  r: guideTrip({ distance: hours * exampleMph, people: 4 }),
}));
// A weekend round trip, 120 miles each way, for the split table.
export const weekend = guideTrip({ distance: 120, tripType: "round", people: 5 });
export const weekendTolls = guideTrip({
  distance: 120,
  tripType: "round",
  people: 3,
  tolls: 12,
});
export const byMpg = [20, 25, 30, 40, 50].map((mpg) => ({ mpg, r: guideTrip({ mpg }) }));
const perMile = ride.costPerMile;

export const gasMoneyGuide: Guide = {
  slug: "how-much-gas-money-to-give",
  tool: "trip",
  title: "How Much Gas Money Should I Give? Fair Share by Miles",
  heading: "How much gas money should I give?",
  description:
    "Give your share of the gas the drive really burns: miles ÷ MPG × price, split between the people paying. See it by hours, miles and MPG.",
  intro: `For a 2-hour, 120-mile ride with one driver and one passenger, about ${usd(ride.perPerson)} is fair if you split the gas evenly, or ${usd(ride.fuel)} if you cover all of it. That’s for a car that gets 30 MPG at ${guidePriceText}. For any other ride, use the table or the formula: miles ÷ MPG × price per gallon ÷ people paying.`,
  quickAnswer: [
    `A 30-MPG car burns about ${usd(byHours[0].r.fuel)} of gas for each hour at 60 mph.`,
    `Per mile, that’s about ${wholeCents(perMile)} cents. A 20-MPG car costs about ${wholeCents(byMpg[0].r.costPerMile)} cents.`,
    "Agree first on whether the driver pays a share. Letting them ride free is a fair thank-you for the car and the driving.",
    "Add tolls and parking to the gas before you split it.",
  ],
  cta: "Split the gas for my drive",
  ctaNote: "Type the miles from your map app, the car’s MPG and how many people are paying.",
  published: "2026-10-04",
  reviewed: "2026-12-28",
  image: {
    src: "/images/guides/how-much-gas-money-to-give.webp",
    alt: "Two friends at a gas pump settling how to split the cost of fuel for a shared drive.",
    caption: "Illustration. It’s easier to agree on a number before the drive than after it.",
    width: 1672,
    height: 941,
  },
  exampleId: "trip-gas-money",
  sections: [
    {
      id: "by-hours",
      heading: "Gas money by length of the drive",
      paragraphs: [
        "Gas depends on miles, not time. If you only know the hours, this table assumes an average of 60 mph, which fits a highway trip better than a city one.",
      ],
      table: {
        caption: `Gas for a one-way drive in a 30-MPG car at ${perGallonText(guideGas.us)} a gallon`,
        headers: ["Drive", "Miles", "Gas for the car", "Each of 2", "Each of 3", "Each of 4"],
        rows: byHours.map(({ hours, r }) => [
          `${hours} ${hours === 1 ? "hour" : "hours"}`,
          number(r.miles, 0),
          usd(r.fuel),
          usd(r.shares[1].everyone!),
          usd(r.shares[2].everyone!),
          usd(r.shares[3].everyone!),
        ]),
        notes: [
          "The last three columns split the gas between everyone in the car, driver included. Double everything for a round trip.",
        ],
      },
      sourceIndexes: [0],
    },
    {
      id: "by-mpg",
      heading: "Adjust it for the car",
      paragraphs: [
        "A 20-MPG SUV burns twice as much gas as a 40-MPG hybrid. Ask the driver what the car gets, or look it up on FuelEconomy.gov.",
      ],
      table: {
        caption: `Gas per 100 miles at ${perGallonText(guideGas.us)} a gallon`,
        headers: ["Car’s MPG", "Gas for 100 miles", "Per mile"],
        rows: byMpg.map(({ mpg, r }) => [`${mpg} MPG`, usd(r.fuel), perMileText(r.costPerMile, 3)]),
        notes: [],
      },
      sourceIndexes: [0, 2],
    },
    {
      id: "driver-share",
      heading: "Should the driver pay too?",
      paragraphs: [
        "There’s no rule, so settle it before you leave. Splitting between everyone treats it as a shared trip. Letting the passengers pay thanks the driver for the car, the wear on it and the driving.",
      ],
      table: {
        caption: `Each person’s share of ${usd(weekend.fuel)}: a weekend trip of 120 miles each way`,
        headers: ["People in the car", "Everyone pays", "Only passengers pay"],
        rows: weekend.shares
          .slice(1, 5)
          .map((s) => [String(s.people), usd(s.everyone!), usd(s.passengers!)]),
        notes: [
          `With three people and $12 of tolls, the total is ${usd(weekendTolls.total)}, or ${usd(weekendTolls.perPerson)} each.`,
        ],
      },
      sourceIndexes: [0],
    },
    {
      id: "beyond-gas",
      heading: "Gas isn’t all the driver pays for",
      paragraphs: [
        `Every mile also wears the car. AAA’s 2026 average for maintenance, repairs and tires on a new car is ${aaaUpkeepCents} cents a mile, on top of about ${wholeCents(perMile)} cents for gas in our example car. You don’t have to pay it, but it’s a good reason to round up.`,
        `For a shared ride, split the cost of the fuel you use. The IRS business rate of ${irs.periods[0].business} cents a mile for ${irs.periods[0].from.slice(0, 4)} includes other costs of running a car, too.`,
      ],
      sourceIndexes: [3, 1],
    },
    {
      id: "receipts",
      heading: "Or split the receipts",
      paragraphs: [
        "On a long trip, fill the tank before you leave and again at the end. Add up what you paid from the second fill-up on, and split that. It covers detours, traffic and idling without any math about MPG.",
      ],
    },
    {
      id: "your-ride",
      heading: "Work out your ride",
      paragraphs: ["Here’s the weekend trip above, as the calculator shows it."],
      example: true,
      links: [
        {
          href: "/guides/drive-or-fly-cost",
          label: "Going far? See when flying is cheaper",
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
      title: "IRS standard mileage rates",
      url: irs.sourceUrl,
      context: `The business rate covers fixed and variable costs from ${longDate(irs.periods[0].from)} through ${longDate(irs.validThrough)}. Checked ${longDate(irs.retrievedAt)}.`,
    },
    {
      title: "FuelEconomy.gov: find a car’s MPG",
      url: "https://www.fueleconomy.gov/feg/findacar.shtml",
      context: "EPA ratings by year, make and model. Checked September 27, 2026.",
    },
    {
      title: "AAA: Your Driving Costs 2026 fact sheet",
      url: "https://newsroom.aaa.com/asset/2026_factsheet_your_driving_cost/",
      context:
        "Maintenance, repairs and tires: 11.7¢ a mile, averaged over five years and 75,000 miles for new vehicles. Checked December 28, 2026.",
    },
  ],
};
