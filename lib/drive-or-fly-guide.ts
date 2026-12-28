import type { Guide } from "./guides";
import { D } from "./calculations/shared";
import {
  aaaUpkeepCents,
  dollars,
  guideGas,
  guidePriceText,
  guideTrip,
  number,
  perGallonText,
  routeMiles,
  usd,
} from "./trip-guide-data";

// Fares: BTS, second quarter 2026 (BTS 26-73, 29 September 2026). Round trip, per person.
export const roundTripFare = 549;
export const oneWayFare = 312;
// GSA standard rates for federal travel in fiscal year 2027: lodging per night, meals per day.
export const hotelNight = 113;
export const mealsPerDay = 68;
export const milesPerDay = 600; // ten hours at 60 mph

/** A round trip by car: gas, upkeep at AAA's rate and a hotel for each night on the road. */
export function driveCost(oneWay: number) {
  const trip = guideTrip({ distance: oneWay, tripType: "round" });
  const upkeep = new D(trip.miles).mul(aaaUpkeepCents).div(100).toNumber();
  const nights = 2 * (Math.ceil(oneWay / milesPerDay) - 1);
  const hotel = nights * hotelNight;
  return {
    oneWay,
    gas: trip.fuel,
    upkeep,
    nights,
    hotel,
    total: new D(trip.fuel).plus(upkeep).plus(hotel).toNumber(),
  };
}
export const distances = [300, 600, 900, 1200, 1500, 1800, 2400, 2900];
export const driveRows = distances.map(driveCost);
export const cheaperFor = (people: number, total: number) =>
  total < people * roundTripFare ? "Drive" : "Fly";
/** The longest one-way distance in the table at which driving is cheaper. */
export const drivesUpTo = (people: number) =>
  Math.max(
    ...driveRows.filter((r) => cheaperFor(people, r.total) === "Drive").map((r) => r.oneWay),
  );

/** "up to about 600 miles", or "any distance in the country" when driving wins in every row. */
export const reach = (people: number) =>
  drivesUpTo(people) === distances.at(-1)
    ? "at any distance in the country"
    : `up to about ${number(drivesUpTo(people), 0)} miles`;

// Interstates end to end: FHWA Route Log, Table 1.
export const routes = [
  { name: "I-80, San Francisco area to New Jersey", miles: 2891.59 },
  { name: "I-40, California to North Carolina", miles: 2552.9 },
  { name: "I-10, Los Angeles area to Florida", miles: 2457.62 },
];
export const crossing = (miles: number, mpg: number) => guideTrip({ distance: miles, mpg }).fuel;
export const i80 = guideTrip({ distance: 2891.59, mpg: 25, people: 2 });
// I-80's miles in each EIA price area, from the same FHWA table.
export const i80Areas = [
  { miles: 203.08, price: guideGas.california },
  { miles: 410.46, price: guideGas.westCoastLessCalifornia },
  { miles: 597.36, price: guideGas.rockyMountain },
  { miles: 1063.81, price: guideGas.midwest },
  { miles: 237.11, price: guideGas.ohio },
  { miles: 379.77, price: guideGas.centralAtlantic },
];
export const i80ByArea = i80Areas
  .reduce((s, a) => s.plus(guideTrip({ distance: a.miles, mpg: 25, gas: a.price }).fuel), new D(0))
  .toNumber();

// Speed: U.S. Department of Energy, Fact of the Week #1240: about 27% lower fuel economy at
// 80 mph than at 60, from Oak Ridge National Laboratory's tests of 74 vehicles.
export const at60 = guideTrip({ distance: 500, mpg: 30 });
export const at80 = guideTrip({ distance: 500, mpg: 30 * 0.73 });
export const hoursSaved = 500 / 60 - 500 / 80;
export const gasPerHourSaved = (at80.fuel - at60.fuel) / hoursSaved;

const lodgingNote = (nights: number) =>
  nights === 0 ? "None" : `${nights} nights, $${number(nights * hotelNight, 0)}`;

export const driveOrFlyGuide: Guide = {
  slug: "drive-or-fly-cost",
  tool: "trip",
  title: "Is It Cheaper to Drive or Fly? Costs by Distance & People",
  heading: "Is it cheaper to drive or fly?",
  description: `Driving is cheaper for one person ${reach(1)} each way, and for four people ${reach(4)}. See gas, upkeep and hotels by distance.`,
  intro: `It depends on how far you’re going and how many of you there are. The average U.S. round-trip fare is $${roundTripFare} a person, while one car costs the same whoever is in it. Counting gas, upkeep and hotels, driving is cheaper for one person ${reach(1)} each way, for two people ${reach(2)}, and for four ${reach(4)}.`,
  quickAnswer: [
    `One car, one bill: a 600-mile drive each way costs about ${dollars(driveCost(600).total)} in gas and upkeep, whether one person goes or five.`,
    `Hotels are what turn it around. Past about ${milesPerDay} miles a day you need a room, and each night adds about $${hotelNight}.`,
    `Gas to cross the country once runs from ${dollars(crossing(2457.62, 40))} to ${dollars(crossing(2891.59, 20))}, depending on the route and your car.`,
    `Slowing down helps too. At 80 mph a car gets about 27% fewer miles from each gallon than at 60.`,
  ],
  cta: "Price the gas for my drive",
  ctaNote: "Type your miles, your car’s MPG and how many people are going.",
  published: "2026-10-04",
  reviewed: "2026-12-28",
  image: {
    src: "/images/guides/drive-or-fly-cost.webp",
    alt: "A family packing a car on one side and travelers waiting at an airport gate on the other, comparing driving with flying.",
    caption: "Illustration. A car’s costs are shared; airfare is paid per person.",
    width: 1672,
    height: 941,
  },
  exampleId: "trip-cross-country",
  sections: [
    {
      id: "by-distance",
      heading: "Drive or fly, by distance and number of people",
      paragraphs: [
        "This table adds up a round trip by car and sets it against the average round-trip fare for one, two and four people.",
      ],
      table: {
        caption: `Round trip by car in a 30-MPG car at ${perGallonText(guideGas.us)} a gallon, against $${roundTripFare} a person to fly`,
        headers: [
          "One way",
          "Gas",
          "Upkeep",
          "Hotels",
          "Total by car",
          "Cheaper for 1",
          "Cheaper for 2",
          "Cheaper for 4",
        ],
        rows: driveRows.map((r) => [
          `${number(r.oneWay, 0)} miles`,
          dollars(r.gas),
          dollars(r.upkeep),
          lodgingNote(r.nights),
          dollars(r.total),
          cheaperFor(1, r.total),
          cheaperFor(2, r.total),
          cheaperFor(4, r.total),
        ]),
        notes: [
          `Gas is ${guidePriceText}. Upkeep is ${aaaUpkeepCents}¢ a mile, AAA’s 2026 average for maintenance, repairs and tires on a new car; an older car can cost more or less.`,
          `Hotels are one room for each night after ${milesPerDay} miles of driving, about ten hours at 60 mph, at $${hotelNight}. That’s what the federal government allows its own travelers in most of the country.`,
          `Food isn’t included, because you eat either way. If you want to budget for eating out, the same federal rate is $${mealsPerDay} a day for each person.`,
        ],
      },
      sourceIndexes: [0, 1, 2, 3],
    },
    {
      id: "real-fares",
      heading: "Your fare won’t be the average",
      paragraphs: [
        `The $${roundTripFare} comes from the Bureau of Transportation Statistics, for tickets in the second quarter of 2026. It includes taxes and required fees, but not bags, seat choices or upgrades. The average one-way ticket was $${oneWayFare}.`,
        "Real fares depend on the route, the dates and how early you book. Look up your own first, then add:",
      ],
      checklist: [
        "Bags and seats, for every person and in both directions.",
        "Getting to the airport, or parking there.",
        "A rental car or rides at the other end. If you’d need a car there, that alone can settle it.",
      ],
      sourceIndexes: [0],
    },
    {
      id: "across-the-country",
      heading: "What gas costs to drive across the country",
      paragraphs: [
        "There’s no single cross-country distance, so here are three Interstates from end to end. Your own route will be a little longer.",
      ],
      table: {
        caption: `Gas for one crossing, one way, at ${perGallonText(guideGas.us)} a gallon`,
        headers: ["Route and miles", "20 MPG", "25 MPG", "30 MPG", "40 MPG"],
        rows: routes.map((r) => [
          `${r.name} (${routeMiles(r.miles)})`,
          ...[20, 25, 30, 40].map((mpg) => usd(crossing(r.miles, mpg))),
        ]),
        notes: [
          `Your car’s MPG matters more than the route. Driving back doubles it.`,
          `Priced state by state instead of at the national average, I-80 at 25 MPG comes to ${usd(i80ByArea)}, not ${usd(i80.fuel)}.`,
        ],
      },
      sourceIndexes: [1, 4],
    },
    {
      id: "where-you-fill-up",
      heading: "Where you fill up",
      paragraphs: [
        `Gas prices vary a lot by region. Twenty gallons cost about ${usd(20 * (guideGas.california - guideGas.westCoastLessCalifornia))} more at California’s average price than in the rest of the West Coast region, so fill up before you cross the state line.`,
      ],
      table: {
        caption: `Average regular gas price, week of ${guideGas.week} (EIA)`,
        headers: ["Area", "Per gallon", "500 miles at 25 MPG"],
        rows: guideGas.areas.map(([area, price]) => [
          area,
          perGallonText(price),
          usd(guideTrip({ distance: 500, mpg: 25, gas: price }).fuel),
        ]),
        notes: [
          "Averages for a whole area, all taxes included. The station in front of you will differ.",
        ],
      },
      sourceIndexes: [1],
    },
    {
      id: "driving-slower",
      heading: "Does driving slower save gas?",
      paragraphs: [
        "Yes, at highway speeds. Oak Ridge National Laboratory tested 74 cars and light trucks and found most get their best mileage between 40 and 50 mph. The Department of Energy says a typical vehicle gets about 27% fewer miles per gallon at 80 mph than at 60.",
        `Take 500 miles in a car that gets 30 MPG at 60 mph. The gas costs ${usd(at60.fuel)} at 60 and ${usd(at80.fuel)} at 80. You arrive two hours and five minutes sooner and pay ${usd(at80.fuel - at60.fuel)} more, or about ${usd(gasPerHourSaved)} for each hour saved.`,
        "A roof box and hard acceleration cost you gas as well. FuelEconomy.gov puts a large roof box at 10% to 25% fewer miles per gallon at Interstate speeds, so pack inside the car if you can.",
      ],
      sourceIndexes: [5, 6],
    },
    {
      id: "your-trip",
      heading: "Work out your own trip",
      paragraphs: [
        "Put your real miles and MPG into the calculator, then compare the total with real fares for your dates. Here’s a coast-to-coast example for two people.",
      ],
      example: true,
      links: [
        {
          href: "/guides/how-much-gas-money-to-give",
          label: "Split the gas fairly between everyone in the car",
        },
      ],
    },
  ],
  sources: [
    {
      title: "BTS: average air fare, second quarter 2026",
      url: "https://www.bts.gov/newsroom/second-quarter-2026-average-air-fare-increased-20-first-quarter-2026",
      context:
        "Average domestic fares: $549 round trip, $312 one way. Dated September 29, 2026; the next release is due around January 8, 2027. Checked December 28, 2026.",
    },
    {
      title: "EIA: Gasoline and Diesel Fuel Update",
      url: "https://www.eia.gov/petroleum/gasdiesel/",
      context: `Regular gasoline for the week of ${guideGas.week}, released ${guideGas.released}. All taxes included.`,
    },
    {
      title: "AAA: Your Driving Costs 2026 fact sheet",
      url: "https://newsroom.aaa.com/asset/2026_factsheet_your_driving_cost/",
      context:
        "Maintenance, repairs and tires: 11.7¢ a mile, averaged over five years and 75,000 miles for new vehicles. Checked December 28, 2026.",
    },
    {
      title: "GSA: federal travel rates for fiscal year 2027",
      url: "https://www.federalregister.gov/documents/2026/09/10/2026-18439/maximum-per-diem-reimbursement-rates-for-the-continental-united-states-conus",
      context:
        "Standard rate for most of the lower 48 states: $113 a night for lodging and $68 a day for meals and incidentals, from October 1, 2026. Checked December 28, 2026.",
    },
    {
      title: "FHWA: Interstate route lengths",
      url: "https://www.fhwa.dot.gov/planning/national_highway_system/interstate_highway_system/routefinder/table01.cfm",
      context:
        "I-80 2,891.59 miles, I-40 2,552.90 and I-10 2,457.62, as of December 31, 2025. Checked October 4, 2026.",
    },
    {
      title: "U.S. Department of Energy: Fact of the Week #1240",
      url: "https://www.energy.gov/cmei/vehicles/articles/fotw-1240-may-30-2022-slow-down-save-fuel-fuel-economy-decreases-about-27",
      context:
        "Fuel economy at 80 mph is about 27% lower than at 60 mph, from Oak Ridge National Laboratory’s study of 74 vehicles. Published May 30, 2022; checked December 28, 2026.",
    },
    {
      title: "FuelEconomy.gov: driving more efficiently",
      url: "https://www.fueleconomy.gov/feg/driveHabits.jsp",
      context: "Effect of roof boxes on fuel economy. Checked September 27, 2026.",
    },
  ],
};
