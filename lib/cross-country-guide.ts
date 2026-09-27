import type { Guide } from "./guides";
import { D } from "./calculations/shared";
import { fuelCost } from "./calculations/fuel";
import {
  guideGas,
  guidePriceText,
  guideTrip,
  number,
  perGallonText,
  routeMiles,
  usd,
} from "./trip-guide-data";

// Interstate lengths from FHWA's Route Log and Finder List, Table 1 (routes as of December 31,
// 2025; page updated March 10, 2026; read September 27, 2026).
export const interstates = [
  { route: "I-80", ends: "California to New Jersey", miles: 2891.59 },
  { route: "I-40", ends: "California to North Carolina", miles: 2552.9 },
  { route: "I-10", ends: "California to Florida", miles: 2457.62 },
];
export const crossCountryMpgs = [20, 25, 30, 40];
export const i80 = guideTrip({ distance: interstates[0].miles, mpg: 25, people: 4 });
// I-80 priced state by state: FHWA's state miles, each at the state's own EIA average where EIA
// publishes one (California, Ohio), otherwise at the average for the region it lies in (states in
// each region from EIA's "States and cities by PADD" map, read 27 Sep 2026).
export const i80BySegment = [
  { states: "California", miles: 203.08, area: "California", price: guideGas.areas[2][1] },
  {
    states: "Nevada",
    miles: 410.46,
    area: "West Coast less California",
    price: guideGas.westCoastLessCalifornia,
  },
  {
    states: "Utah, Wyoming",
    miles: 194.77 + 402.59,
    area: "Rocky Mountain region",
    price: guideGas.areas[3][1],
  },
  {
    states: "Nebraska, Iowa, Illinois, Indiana",
    miles: 455.18 + 293.52 + 163.52 + 151.59,
    area: "Midwest region",
    price: guideGas.areas[4][1],
  },
  { states: "Ohio", miles: 237.11, area: "Ohio", price: guideGas.ohio },
  {
    states: "Pennsylvania, New Jersey",
    miles: 311.21 + 68.56,
    area: "Central Atlantic region",
    price: guideGas.centralAtlantic,
  },
].map((seg) => ({
  ...seg,
  miles: new D(seg.miles).toDecimalPlaces(2).toNumber(),
  // Each row is rounded to the cent; the total is the sum of the rows as shown.
  cost: fuelCost(new D(seg.miles).toDecimalPlaces(2), 25, seg.price).toDecimalPlaces(2).toNumber(),
}));
export const i80Weighted = i80BySegment
  .reduce((sum, seg) => sum.plus(seg.cost), new D(0))
  .toNumber();
export const i80Round = guideTrip({ distance: interstates[0].miles, mpg: 25, tripType: "round" });
// 500 miles at 25 MPG is 20 gallons: the price of the same 20 gallons in each area.
export const regionalGallons = new D(500).div(25).toNumber();
export const regional = guideGas.areas.map(([name, price]) => ({
  name,
  price,
  cost: fuelCost(500, 25, price).toNumber(),
}));

export const crossCountryGuide: Guide = {
  slug: "cost-to-drive-across-the-country",
  tool: "trip",
  title: "How Much Does It Cost to Drive Across the Country in Gas?",
  heading: "How much does it cost to drive across the country?",
  description: `Gas for the full length of I-80, 2,891.59 miles, is ${usd(i80.fuel)} at 25 MPG and $${guideGas.us.toFixed(3)} a gallon. See the gas by route and MPG, and what else to budget.`,
  intro: `In gas alone, driving I-80 from end to end, 2,891.59 miles by the Federal Highway Administration’s count, takes ${number(i80.gallons, 4)} gallons in a car that gets 25 MPG. At ${guidePriceText}, that’s ${usd(i80.fuel)}, or ${usd(i80.shares[1].everyone!)} each for two people. The car’s MPG is an example and the price is a national average, and gas is only one line of a cross-country budget.`,
  quickAnswer: [
    `Gas for one crossing: ${usd(guideTrip({ distance: interstates[2].miles, mpg: 40 }).fuel)} to ${usd(guideTrip({ distance: interstates[0].miles, mpg: 20 }).fuel)} across the three routes and 20 to 40 MPG in the table below, at the U.S. average price.`,
    `Priced state by state at each area’s average, I-80 at 25 MPG comes to ${usd(i80Weighted)}, not ${usd(i80.fuel)}, because California and Nevada gas costs more.`,
    "Your car’s MPG moves the total more than the choice of route does.",
    "Where you fill up matters: the same week’s regional averages ran from $3.972 on the Gulf Coast to $5.600 on the West Coast.",
    "Lodging, food, tolls and wear are separate from the gas.",
  ],
  cta: "Price my cross-country drive",
  ctaNote:
    "Type your own route’s miles from a map app. The calculator can split the gas between drivers and passengers.",
  published: "2026-09-27",
  reviewed: "2026-09-27",
  image: {
    src: "/images/guides/cost-to-drive-across-the-country.webp",
    alt: "A car on an open interstate crossing the western plains toward distant mountains on a cross-country drive.",
    caption:
      "Illustration. Gas is one line of a cross-country budget; lodging, food and wear are separate.",
    width: 1672,
    height: 941,
  },
  exampleId: "trip-cross-country",
  sections: [
    {
      id: "gas-by-route",
      heading: "Gas for three cross-country Interstates",
      paragraphs: [
        "There’s no single cross-country distance. The Federal Highway Administration lists the length of each Interstate, which gives three well-defined cross-country drives to compare. Your door-to-door route will be longer or shorter, and your map app gives the real miles.",
      ],
      table: {
        caption: `Gas to drive each Interstate end to end, one way, at ${perGallonText(guideGas.us)} a gallon (EIA U.S. average, week of ${guideGas.week})`,
        headers: ["Route (FHWA miles)", ...crossCountryMpgs.map((mpg) => `At ${mpg} MPG`)],
        rows: interstates.map((i) => [
          `${i.route}, ${i.ends} (${routeMiles(i.miles)})`,
          ...crossCountryMpgs.map((mpg) => usd(guideTrip({ distance: i.miles, mpg }).fuel)),
        ]),
        notes: [
          "Miles ÷ MPG × price, calculated with the trip gas cost engine. The route lengths are FHWA’s end-to-end Interstate lengths, which include sections shared with other Interstates.",
          "A national average price is used for the whole drive. Real prices change from state to state, which the next sections show.",
        ],
      },
      sourceIndexes: [0, 1],
    },
    {
      id: "where-you-fill-up",
      heading: "Where you fill up changes the bill",
      paragraphs: [
        `A cross-country drive buys gas in many places. For the same week, EIA’s regional averages differed by more than $1.60 a gallon. Here is what the same ${number(regionalGallons, 0)} gallons, 500 miles at 25 MPG, cost at each area’s average.`,
      ],
      table: {
        caption: `Cost of ${number(regionalGallons, 0)} gallons (500 miles at 25 MPG) at EIA’s average for each area, week of ${guideGas.week}`,
        headers: ["Area", "Price per gallon", "Cost of 500 miles"],
        rows: regional.map((r) => [r.name, perGallonText(r.price), usd(r.cost)]),
        notes: [
          "EIA regional and state averages, all taxes included. California is a state average within the West Coast region.",
          "If most of your miles are in one region, use that region’s average in the calculator, or type the prices you expect.",
        ],
      },
      sourceIndexes: [0],
    },
    {
      id: "i80-by-region",
      heading: "I-80 priced where you’d actually buy the gas",
      paragraphs: [
        "Using one national price for the whole drive is a shortcut. FHWA lists I-80’s miles in each state, and EIA publishes an average for each region and for some states, so the crossing can be priced piece by piece.",
      ],
      table: {
        caption: `I-80 end to end at 25 MPG, each stretch at EIA’s average for its area (week of ${guideGas.week})`,
        headers: ["States", "FHWA miles", "EIA area", "Price per gallon", "Gas"],
        rows: i80BySegment.map((seg) => [
          seg.states,
          routeMiles(seg.miles),
          seg.area,
          perGallonText(seg.price),
          usd(seg.cost),
        ]),
        notes: [
          `Total: ${usd(i80Weighted)}, the sum of the rows, compared with ${usd(i80.fuel)} at the U.S. average. Each row is its miles ÷ 25 MPG × its area’s price, rounded to the cent.`,
          "California and Ohio use their own EIA state averages. The other states use the average for the EIA region they fall in: Nevada “West Coast less California”, Pennsylvania and New Jersey Central Atlantic. Where exactly you fill up still moves the total.",
        ],
      },
      sourceIndexes: [0, 1, 4],
    },
    {
      id: "round-trip",
      heading: "Moving one way, or driving back?",
      paragraphs: [
        `A one-way move pays for one crossing. If you’re driving back, the gas doubles: ${usd(i80Round.fuel)} for I-80 end to end and back at 25 MPG and ${perGallonText(guideGas.us)} a gallon.`,
        "If you’re driving a rental truck or towing a trailer, use that vehicle’s own fuel economy, not your car’s rating, and if it takes diesel, type a diesel price in the calculator. The estimate changes in proportion.",
      ],
    },
    {
      id: "split",
      heading: "Splitting the gas between drivers and passengers",
      paragraphs: [
        `The ${usd(i80.fuel)} I-80 crossing at 25 MPG divides like this, with the driver paying a share or not:`,
      ],
      table: {
        caption: `Each person’s share of ${usd(i80.fuel)} in gas (I-80 end to end, 25 MPG, ${perGallonText(guideGas.us)} a gallon)`,
        headers: ["People in the car", "Everyone pays, driver included", "Passengers only"],
        rows: i80.shares
          .slice(0, 4)
          .map((s) => [
            String(s.people),
            usd(s.everyone!),
            s.passengers === null ? "—" : usd(s.passengers),
          ]),
        notes: ["Shares rounded to the cent. A solo driver has no passengers to share with."],
      },
      links: [
        {
          href: "/guides/how-much-gas-money-to-give",
          label: "Decide how to split gas money fairly",
        },
      ],
    },
    {
      id: "speed",
      heading: "Your speed changes the MPG",
      paragraphs: [
        "In a model the Department of Energy publishes for a midsize gasoline car, fuel economy is 45 MPG at 55 mph, 38 MPG at 65 mph and 32 MPG at 75 mph. Over thousands of miles, the speed you hold changes the gas bill.",
      ],
      links: [
        {
          href: "/guides/does-driving-slower-save-gas",
          label: "See what driving slower saves on a long drive",
        },
      ],
      sourceIndexes: [2],
    },
    {
      id: "beyond-gas",
      heading: "What the gas figure leaves out",
      paragraphs: [
        "A cross-country trip takes several days of driving, so the budget also needs lodging, food, tolls and parking. Wear, maintenance and depreciation are real costs of the miles too, even though you don’t pay them at the pump.",
        "Those depend on your route, stops and car, so this guide doesn’t put a number on them. Add the tolls you expect in the calculator’s tolls and parking field; list the rest separately.",
      ],
    },
    {
      id: "your-numbers",
      heading: "Use the calculator with your numbers",
      paragraphs: [
        "The worked example below comes from the trip gas cost calculator’s engine: the I-80 crossing for two people. Enter your own route’s miles, your car’s MPG and the price where you’ll fill up.",
      ],
      example: true,
    },
    {
      id: "about-this-guide",
      heading: "About this guide",
      paragraphs: [
        `Prepared by RealCostTools with AI-assisted research and drafting. Sources and calculations were checked September 27, 2026. Prices are EIA averages for the week of ${guideGas.week}; route lengths are FHWA’s. Every car and trip in this guide is an example.`,
      ],
    },
  ],
  sources: [
    {
      title: "EIA: Gasoline and Diesel Fuel Update",
      url: "https://www.eia.gov/petroleum/gasdiesel/",
      context: `Regular gasoline retail prices for the week of ${guideGas.week}, released ${guideGas.released}: U.S. $4.478, West Coast $5.600, California $6.003, Rocky Mountain $4.510, Midwest $4.386, East Coast $4.285, Gulf Coast $3.972 a gallon, all taxes included. Checked September 27, 2026.`,
    },
    {
      title: "FHWA: Route Log and Finder List, Table 1 (Main Routes)",
      url: "https://www.fhwa.dot.gov/planning/national_highway_system/interstate_highway_system/routefinder/table01.cfm",
      context:
        "Interstate lengths as of December 31, 2025 (page updated March 10, 2026): I-80 2,891.59 miles, I-40 2,552.90 miles, I-10 2,457.62 miles. Checked September 27, 2026. Route lengths, not door-to-door trips.",
    },
    {
      title: "DOE Alternative Fuels Data Center: Fuel economy at various driving speeds",
      url: "https://afdc.energy.gov/data/10312",
      context:
        "Modeled fuel economy of a midsize conventional gasoline car: 45 MPG at 55 mph, 38 MPG at 65 mph and 32 MPG at 75 mph (Oak Ridge National Laboratory, Transportation Energy Data Book #39, Table 4.33; worksheet updated May 2021). Checked September 27, 2026.",
    },
    {
      title: "RealCostTools: trip gas cost methodology",
      url: "https://realcosttools.online/methodology/trip-gas-cost",
      context: "The formulas behind every amount in this guide.",
    },
    {
      title: "EIA: States and cities by PADD for retail motor gasoline",
      url: "https://www.eia.gov/petroleum/gasdiesel/gas_geographies.php#statesmap",
      context:
        "EIA’s map of which states fall in each gasoline price region (Nevada in the West Coast region; Utah and Wyoming in Rocky Mountain; Nebraska, Iowa, Illinois and Indiana in the Midwest; Pennsylvania and New Jersey in Central Atlantic). Checked September 27, 2026.",
    },
  ],
};
