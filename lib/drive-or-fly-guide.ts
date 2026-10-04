import type { Guide } from "./guides";
import { D } from "./calculations/shared";
import {
  dollars,
  guideGas,
  guidePriceText,
  guideTrip,
  number,
  perGallonText,
  perMileText,
  usd,
} from "./trip-guide-data";

// BTS, "Second Quarter 2026 Average Air Fare Increased 2.0% from First Quarter 2026" (BTS 26-73),
// dated September 29, 2026 (read October 4, 2026). BTS revised its September 25 release after
// carriers re-submitted data: $436 → $445, round trips $535 → $549, one-way $307 → $312.
// Domestic itinerary fares, dollars.
export const btsFare = {
  average: 445,
  roundTrip: 549,
  oneWay: 312,
  quarter: "second quarter of 2026",
};
// An authored example drive: 600 miles each way in a 30-MPG car.
export const flyDrive = guideTrip({ distance: 600, tripType: "round", mpg: 30, people: 5 });
export const flyDrivePeople = [1, 2, 3, 4, 5].map((people) => ({
  people,
  fares: new D(btsFare.roundTrip).mul(people).toNumber(),
  gasEach: flyDrive.shares[people - 1].everyone!,
}));
// How many round-trip miles of gas the same fares would buy, at the example car's cost per mile.
export const breakEven = [1, 2].map((people) => {
  const fares = new D(btsFare.roundTrip).mul(people);
  const miles = fares.div(flyDrive.costPerMile);
  return {
    people,
    fares: fares.toNumber(),
    miles: miles.toNumber(),
    eachWay: miles.div(2).toNumber(),
  };
});
const tens = (n: number) => number(Math.round(n / 10) * 10, 0);
// FHWA Route Log Table 1: I-80 end to end, the longest of the guide's cross-country examples.
export const i80Miles = 2891.59;
export const drivingHours = new D(flyDrive.miles).div(60).toNumber();

export const driveOrFlyGuide: Guide = {
  slug: "drive-or-fly-cost",
  tool: "trip",
  title: "Is It Cheaper to Drive or Fly? Gas vs. Airfare Per Person",
  heading: "Is it cheaper to drive or fly?",
  description: `BTS’s $${btsFare.roundTrip} average round-trip fare buys the gas for about ${tens(breakEven[0].eachWay)} miles each way in a 30-MPG car; two buy more than I-80 end to end. Lodging and time can flip it.`,
  intro: `In gas alone, driving costs less than one average airfare on trips up to about ${tens(breakEven[0].eachWay)} miles each way in a 30-MPG car, and less than two fares on any drive as long as I-80 end to end. The Bureau of Transportation Statistics puts the average U.S. domestic round-trip fare at $${btsFare.roundTrip} for the ${btsFare.quarter}. At ${guidePriceText}, one ticket buys the gas for about ${tens(breakEven[0].eachWay)} miles each way, and two buy it for about ${tens(breakEven[1].eachWay)} miles each way (I-80 is 2,891.59 miles). What can make flying cheaper is everything besides gas: nights in hotels, meals, days on the road and a car at the other end. The 30-MPG car is an example; the fare is a national average.`,
  quickAnswer: [
    "Fares multiply with each traveler; the gas for one car doesn’t.",
    `Gas-only break-even for one traveler: about ${tens(breakEven[0].eachWay)} miles each way (30 MPG, ${perGallonText(guideGas.us)} a gallon). For two or more travelers, about ${tens(breakEven[1].eachWay)} miles each way or more, longer than I-80’s 2,891.59 miles.`,
    "Gas is only part of driving’s cost, and the ticket is only part of flying’s. Add lodging, meals, bags, parking and a car at the other end before you decide.",
    "Time is the other side of the decision: a 1,200-mile round trip is about 20 hours of driving at an average of 60 mph.",
  ],
  cta: "Price the gas for my drive",
  ctaNote: "Type your route’s miles, your car’s MPG and how many people are going.",
  published: "2026-09-27",
  reviewed: "2026-10-04",
  image: {
    src: "/images/guides/drive-or-fly-cost.webp",
    alt: "A family packing a car on one side and travelers waiting at an airport gate on the other, comparing driving with flying.",
    caption:
      "Illustration. Driving costs are shared by everyone in the car; airfares are paid per traveler.",
    width: 1672,
    height: 941,
  },
  exampleId: "trip-drive-fly",
  sections: [
    {
      id: "per-person",
      heading: "Fares are per person; gas is per car",
      paragraphs: [
        `The table compares the average round-trip fare with the gas for an example drive of 600 miles each way (1,200 miles) in a 30-MPG car. The gas total stays at ${usd(flyDrive.fuel)} however many people ride; the fares grow with each traveler.`,
      ],
      table: {
        caption: `BTS average domestic round-trip fare ($${btsFare.roundTrip}, ${btsFare.quarter}) vs. gas for a 1,200-mile round trip at 30 MPG and ${perGallonText(guideGas.us)} a gallon`,
        headers: [
          "Travelers",
          "Round-trip fares, all travelers",
          "Gas for the car",
          "Gas per person",
        ],
        rows: flyDrivePeople.map((p) => [
          String(p.people),
          dollars(p.fares),
          usd(flyDrive.fuel),
          usd(p.gasEach),
        ]),
        notes: [
          "Fares are a national average across all domestic routes, not the fare for your route or dates. Gas uses EIA’s U.S. average and the trip gas cost engine.",
          "Neither column is a full trip cost; the sections below list what each leaves out.",
        ],
      },
      sourceIndexes: [0, 1],
    },
    {
      id: "break-even",
      sourceIndexes: [0, 1, 2],
      heading: "How far could you drive for the price of the tickets?",
      paragraphs: [
        `Divide the fares by the car’s gas cost per mile. At 30 MPG and ${perGallonText(guideGas.us)} a gallon, gas costs ${perMileText(flyDrive.costPerMile, 5)} a mile (${perGallonText(guideGas.us)} ÷ 30).`,
        `For one traveler, gas matches the average fare at about ${tens(breakEven[0].eachWay)} miles each way. For two, it takes about ${tens(breakEven[1].eachWay)} miles each way, which is longer than driving I-80 from end to end (${number(i80Miles, 2)} miles by FHWA’s count), so for two or more travelers, the gas for a drive as long as I-80 end to end still costs less than their average fares.`,
      ],
      table: {
        caption: `Round-trip miles of gas the average fares would buy (30 MPG, ${perGallonText(guideGas.us)} a gallon)`,
        headers: ["Travelers", "Round-trip fares", "Miles of gas, round trip", "Each way"],
        rows: breakEven.map((b) => [
          String(b.people),
          dollars(b.fares),
          number(b.miles, 0),
          number(b.eachWay, 0),
        ]),
        notes: [
          "A derived comparison: fares ÷ gas cost per mile, from unrounded values. It counts gas only, so it overstates how far driving stays cheaper once lodging, meals and wear are added.",
          "A car that gets fewer miles per gallon, or higher gas prices, shortens these distances in proportion.",
        ],
      },
    },
    {
      id: "fare-leaves-out",
      heading: "What the average fare leaves out",
      paragraphs: [
        `BTS counts the ticket price including taxes and required fees. It does not include fees for optional services, such as baggage fees, seat upgrades and choosing an assigned seat. For one-way tickets, the ${btsFare.quarter} average was $${btsFare.oneWay}.`,
        "Flying also brings costs that aren’t on the ticket: getting to and from the airport, parking there, and a rental car or rides at your destination if you need them.",
      ],
      sourceIndexes: [0],
    },
    {
      id: "drive-leaves-out",
      heading: "What the gas figure leaves out",
      paragraphs: [
        "Driving adds tolls, parking at the destination, and lodging and meals on a trip long enough to need them. The miles also add wear and depreciation to the car, which you don’t pay at the pump.",
        `Then there’s time. At an average of 60 mph, used here only as an example, the 1,200-mile round trip is ${number(drivingHours, 0)} hours behind the wheel, before stops. Whether that time is a cost or part of the trip is your call.`,
      ],
    },
    {
      id: "decide",
      heading: "A quick way to decide",
      paragraphs: ["Compare the two trips on the same basis:"],
      checklist: [
        "Price the actual fares for your dates and add bag and seat fees for everyone flying.",
        "Enter your route’s miles and your car’s MPG in the trip calculator, with the gas price for your region.",
        "Add tolls and parking to the drive, and airport parking or rides to the flight.",
        "Add lodging and meals for any overnight stops on the drive.",
        "Look at the difference per person, then weigh the hours each option takes.",
      ],
      links: [{ href: "/tools/trip-gas-cost#calculator", label: "Price the gas for your drive" }],
    },
    {
      id: "your-numbers",
      heading: "Use the calculator with your numbers",
      paragraphs: [
        "The worked example below is the 1,200-mile round trip for four people, from the trip gas cost calculator’s engine.",
      ],
      example: true,
    },
    {
      id: "about-this-guide",
      heading: "About this guide",
      paragraphs: [
        `Prepared by RealCostTools with AI-assisted research and drafting. Sources and calculations were checked October 4, 2026. Fares are BTS national averages for the ${btsFare.quarter}; gas uses EIA’s U.S. average for the week of ${guideGas.week}. The drive is an example, not a typical trip.`,
      ],
    },
  ],
  sources: [
    {
      title: "BTS: Second Quarter 2026 Average Air Fare Increased 2.0% from First Quarter 2026",
      url: "https://www.bts.gov/newsroom/second-quarter-2026-average-air-fare-increased-20-first-quarter-2026",
      context: `BTS 26-73, dated September 29, 2026, which revised the September 25 release after carriers re-submitted data; checked October 4, 2026. Average domestic itinerary fare $${btsFare.average} in the ${btsFare.quarter}; round trips $${btsFare.roundTrip}, one-way trips $${btsFare.oneWay}. Includes taxes and fees required to board; excludes optional fees such as bags and seats. Next release on or around January 8, 2027.`,
    },
    {
      title: "EIA: Gasoline and Diesel Fuel Update",
      url: "https://www.eia.gov/petroleum/gasdiesel/",
      context: `U.S. regular gasoline, $${guideGas.us.toFixed(3)} a gallon for the week of ${guideGas.week}, released ${guideGas.released}; all taxes included. Checked October 4, 2026; the trip calculator opens on EIA’s newest week.`,
    },
    {
      title: "FHWA: Route Log and Finder List, Table 1 (Main Routes)",
      url: "https://www.fhwa.dot.gov/planning/national_highway_system/interstate_highway_system/routefinder/table01.cfm",
      context:
        "I-80 is 2,891.59 miles end to end (routes as of December 31, 2025; page updated March 10, 2026). Checked October 4, 2026. Used only to put the break-even distance in context.",
    },
    {
      title: "RealCostTools: trip gas cost methodology",
      url: "https://realcosttools.online/methodology/trip-gas-cost",
      context: "The formulas behind the gas amounts in this guide.",
    },
  ],
};
