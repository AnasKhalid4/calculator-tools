import type { Guide } from "./guides";
import { D } from "./calculations/shared";
import { guideGas, guidePriceText, guideTrip, number, perGallonText, usd } from "./trip-guide-data";

// DOE Alternative Fuels Data Center, "Fuel Economy at Various Driving Speeds" (data 10312):
// Oak Ridge National Laboratory, Transportation Energy Data Book #39, Table 4.33, modeled with
// Argonne's Autonomie model; worksheet last updated May 2021; read September 27, 2026.
// Midsize conventional gasoline car, miles per gallon.
export const speedMpg = [
  { mph: 45, mpg: 43 },
  { mph: 55, mpg: 45 },
  { mph: 65, mpg: 38 },
  { mph: 75, mpg: 32 },
];
export const speedMiles = 500;
// Gas is shown to the cent and time to a tenth of a minute; the comparisons below are worked
// from those shown figures, so a reader subtracting the table's numbers gets the same answers.
const cents = (n: number) => new D(n).toDecimalPlaces(2);
const tenths = (n: number) => new D(n).toDecimalPlaces(1);
export const speedRows = speedMpg.map(({ mph, mpg }) => ({
  mph,
  mpg,
  r: guideTrip({ distance: speedMiles, mpg }),
  minutes: tenths(new D(speedMiles).div(mph).mul(60).toNumber()).toNumber(),
}));
const at = (mph: number) => speedRows.find((row) => row.mph === mph)!;
export const speedPairs = [
  [55, 65],
  [65, 75],
  [55, 75],
].map(([slow, fast]) => {
  const extraGas = cents(at(fast).r.fuel).minus(cents(at(slow).r.fuel));
  const minutesSaved = new D(at(slow).minutes).minus(at(fast).minutes);
  return {
    slow,
    fast,
    extraGas: extraGas.toNumber(),
    minutesSaved: minutesSaved.toNumber(),
    perHour: extraGas.div(minutesSaved.div(60)).toNumber(),
  };
});
export const fastVsSlow = speedPairs[1];
// Your own car: the same 1,000 miles at your usual MPG and at 10% fewer MPG, an example inside
// FuelEconomy.gov's 7% to 14% range for slowing down 5 to 10 mph.
export const ownCar = {
  usual: guideTrip({ distance: 1000, mpg: 30 }),
  slower: guideTrip({ distance: 1000, mpg: 27 }),
};

export const drivingSpeedGuide: Guide = {
  slug: "does-driving-slower-save-gas",
  tool: "trip",
  title: "Does Driving Slower Save Gas? What 65 vs. 75 mph Costs",
  heading: "Does driving slower save gas?",
  description: `Yes, at highway speeds. In a DOE model of a midsize car, MPG falls from 38 at 65 mph to 32 at 75: on 500 miles, ${usd(fastVsSlow.extraGas)} more gas to save about an hour.`,
  intro: `Yes, at highway speeds. FuelEconomy.gov says gas mileage usually decreases rapidly above 50 mph, and a model the Department of Energy publishes for a midsize gasoline car peaks at 45 MPG at 55 mph, then falls to 38 MPG at 65 and 32 MPG at 75. On a 500-mile drive at ${guidePriceText}, cruising at 75 instead of 65 costs ${usd(fastVsSlow.extraGas)} more in gas and saves ${number(fastVsSlow.minutesSaved, 1)} minutes. That’s one modeled car, not a measurement of yours.`,
  quickAnswer: [
    "Above about 50 mph, gas mileage usually drops quickly as speed rises (FuelEconomy.gov).",
    "Slower isn’t always cheaper: in DOE’s model the car does best at 55 mph and uses a little more gas at 45.",
    `In DOE’s midsize-car model, 75 mph instead of 65 mph costs about ${usd(fastVsSlow.perHour)} in extra gas for each hour saved, at ${perGallonText(guideGas.us)} a gallon.`,
    "FuelEconomy.gov puts the benefit of slowing down 5 to 10 mph at 7% to 14% better fuel economy.",
    "Roof cargo boxes, extra weight and aggressive driving cost gas on a road trip too.",
  ],
  cta: "Price my trip at two speeds",
  ctaNote:
    "Run the calculator twice: once with your usual MPG, once with a lower MPG for faster driving.",
  published: "2026-09-27",
  reviewed: "2026-09-27",
  image: {
    src: "/images/guides/does-driving-slower-save-gas.webp",
    alt: "A car dashboard at steady highway speed with an open road ahead.",
    caption:
      "Illustration. In DOE’s midsize-car model, fuel economy peaks at 55 mph and falls as speed rises.",
    width: 1672,
    height: 941,
  },
  exampleId: "trip-speed",
  sections: [
    {
      id: "mpg-by-speed",
      heading: "How much fuel economy drops with speed",
      paragraphs: [
        "The model’s gasoline car gets its best fuel economy at 55 mph, so slowing below that doesn’t keep saving: at 45 mph it uses a little more gas than at 55. The savings come from coming down from highway speeds, not from crawling.",
        "The Department of Energy’s Alternative Fuels Data Center publishes modeled fuel economy at four steady speeds for three midsize cars. The gasoline car’s figures, applied to a 500-mile drive:",
      ],
      table: {
        caption: `A midsize gasoline car at steady speeds (DOE model) over ${speedMiles} miles, at ${perGallonText(guideGas.us)} a gallon (EIA U.S. average, week of ${guideGas.week})`,
        headers: ["Speed", "Modeled MPG", "Gallons", "Gas", "Driving time"],
        rows: speedRows.map(({ mph, mpg, r, minutes }) => [
          `${mph} mph`,
          String(mpg),
          number(r.gallons, 2),
          usd(r.fuel),
          `${Math.floor(minutes / 60)} h ${number(minutes % 60, 1)} min`,
        ]),
        notes: [
          "MPG figures are modeled for one midsize conventional gasoline car (Oak Ridge National Laboratory, Transportation Energy Data Book #39, Table 4.33, from Argonne’s Autonomie model). The same chart shows a hybrid losing efficiency more evenly between 45 and 75 mph. Your car will differ.",
          "Driving time is miles ÷ speed at a constant speed, with no stops, to a tenth of a minute. Gas is miles ÷ MPG × price from the trip gas cost engine, using unrounded gallons.",
        ],
      },
      sourceIndexes: [0, 2],
    },
    {
      id: "time-vs-gas",
      heading: "What the time saved costs in gas",
      paragraphs: [
        "Driving faster buys time with gas. Dividing the extra gas by the hours saved puts a price on each hour:",
      ],
      table: {
        caption: `Extra gas and time saved over ${speedMiles} miles, DOE midsize-car model, ${perGallonText(guideGas.us)} a gallon`,
        headers: ["Speed change", "Extra gas", "Time saved", "Extra gas per hour saved"],
        rows: speedPairs.map((p) => [
          `${p.slow} → ${p.fast} mph`,
          usd(p.extraGas),
          `${number(p.minutesSaved, 1)} min`,
          usd(p.perHour),
        ]),
        notes: [
          "Worked from the rounded figures in the table above: extra gas ÷ (minutes saved ÷ 60). At a higher gas price, every amount rises in proportion.",
        ],
      },
    },
    {
      id: "your-car",
      heading: "Estimate it for your own car",
      paragraphs: [
        "You can’t look up your car’s MPG at 75 mph, but you can bracket it. FuelEconomy.gov estimates that slowing down 5 to 10 mph improves fuel economy by 7% to 14% on average.",
        `Run the trip calculator twice: once with your usual MPG, once with a lower MPG for the faster pace. For example, 1,000 miles at 30 MPG costs ${usd(ownCar.usual.fuel)} at ${perGallonText(guideGas.us)} a gallon; at 27 MPG, 10% lower, it costs ${usd(ownCar.slower.fuel)}, a difference of ${usd(new D(ownCar.slower.fuel).toDecimalPlaces(2).minus(new D(ownCar.usual.fuel).toDecimalPlaces(2)).toNumber())}.`,
        "Your trip computer’s average MPG over a long highway stretch is the best number to start from.",
      ],
      sourceIndexes: [1],
      links: [
        { href: "/tools/trip-gas-cost#calculator", label: "Compare two MPG figures for your trip" },
      ],
    },
    {
      id: "other-habits",
      heading: "Other things that cost gas on a road trip",
      paragraphs: ["FuelEconomy.gov lists these effects for typical vehicles:"],
      checklist: [
        "Aggressive driving (speeding, rapid acceleration and braking) can lower gas mileage by roughly 15% to 30% at highway speeds and 10% to 40% in stop-and-go traffic.",
        "A large, blunt roof-top cargo box can reduce fuel economy by around 10% to 25% at Interstate speeds (65 to 75 mph); rear-mount boxes or trays reduce it by much less, 1% to 5% on the highway.",
        "An extra 100 pounds in the vehicle could reduce MPG by about 1%, more in smaller vehicles.",
        "Idling can use a quarter to a half gallon of fuel an hour, depending on engine size and air conditioner use.",
        "Cruise control helps hold a constant speed on the highway and, in most cases, saves gas.",
      ],
      sourceIndexes: [1],
    },
    {
      id: "safety",
      heading: "Drive at a speed that is legal and safe",
      paragraphs: [
        "Speed limits and road conditions come first; the savings here never justify driving slower than traffic safely allows. FuelEconomy.gov notes that observing the speed limit is also safer.",
      ],
      sourceIndexes: [1],
    },
    {
      id: "your-numbers",
      heading: "Use the calculator with your numbers",
      paragraphs: [
        "The worked example below prices the same 500 miles at the model’s 65 mph and 75 mph fuel economy, using the trip gas cost calculator’s engine.",
      ],
      example: true,
    },
    {
      id: "about-this-guide",
      heading: "About this guide",
      paragraphs: [
        `Prepared by RealCostTools with AI-assisted research and drafting. Sources and calculations were checked September 27, 2026. MPG by speed is a DOE model of one car type; gas uses EIA’s U.S. average for the week of ${guideGas.week}.`,
      ],
    },
  ],
  sources: [
    {
      title: "DOE Alternative Fuels Data Center: Fuel economy at various driving speeds",
      url: "https://afdc.energy.gov/data/10312",
      context:
        "Midsize conventional gasoline car: 43 MPG at 45 mph, 45 at 55, 38 at 65, 32 at 75 (Argonne Autonomie model; Oak Ridge National Laboratory, Transportation Energy Data Book #39, Table 4.33; worksheet last updated May 2021). Checked September 27, 2026.",
    },
    {
      title: "FuelEconomy.gov: Driving more efficiently",
      url: "https://www.fueleconomy.gov/feg/driveHabits.jsp",
      context:
        "Checked September 27, 2026: gas mileage usually decreases rapidly above 50 mph; slowing down 5 to 10 mph gives a 7% to 14% fuel economy benefit on average; aggressive driving, roof cargo, extra weight and idling figures as quoted. Estimates for typical vehicles.",
    },
    {
      title: "EIA: Gasoline and Diesel Fuel Update",
      url: "https://www.eia.gov/petroleum/gasdiesel/",
      context: `U.S. regular gasoline, $${guideGas.us.toFixed(3)} a gallon for the week of ${guideGas.week}, released ${guideGas.released}; all taxes included. Checked September 27, 2026.`,
    },
    {
      title: "RealCostTools: trip gas cost methodology",
      url: "https://realcosttools.online/methodology/trip-gas-cost",
      context: "The formulas behind the gas amounts in this guide.",
    },
  ],
};
