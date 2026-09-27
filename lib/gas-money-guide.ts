import type { Guide } from "./guides";
import {
  guideGas,
  guidePriceText,
  guideTrip,
  number,
  perGallonText,
  perMileText,
  usd,
} from "./trip-guide-data";

// Authored example inputs, not typical rides: a 120-mile drive in a 30-MPG car.
export const gasMoneyRide = guideTrip({ distance: 120, people: 2 });
export const gasMoneyRideAlone = guideTrip({ distance: 120, people: 2, split: "passengers" });
// A weekend round trip, 120 miles each way, for the split table.
export const gasMoneyWeekend = guideTrip({ distance: 120, tripType: "round", people: 5 });
export const gasMoneyTolls = guideTrip({ distance: 120, tripType: "round", people: 3, tolls: 12 });
// Hours of driving converted to miles at an example average of 60 mph.
export const exampleMph = 60;
export const gasMoneyHours = [1, 2, 3, 4, 6, 8].map((hours) => ({
  hours,
  r: guideTrip({ distance: hours * exampleMph, people: 3 }),
}));
const perMile = gasMoneyRide.costPerMile;

export const gasMoneyGuide: Guide = {
  slug: "how-much-gas-money-to-give",
  tool: "trip",
  title: "How Much Gas Money Should I Give? Work Out a Fair Share",
  heading: "How much gas money should I give?",
  description: `For a 120-mile ride at 30 MPG and $${guideGas.us.toFixed(3)} a gallon, the gas is ${usd(gasMoneyRide.fuel)}: ${usd(gasMoneyRide.perPerson)} each if you and the driver split it. Work out yours from the miles.`,
  intro: `Give your share of the gas the drive actually burns: the miles, divided by the car’s MPG, times the price per gallon, divided by the people paying. A 120-mile ride in a car that gets 30 MPG uses ${number(gasMoneyRide.gallons, 1)} gallons. At ${guidePriceText}, that’s ${usd(gasMoneyRide.fuel)}: ${usd(gasMoneyRide.perPerson)} each if you and the driver split it, or the full ${usd(gasMoneyRideAlone.perPerson)} if the passenger covers the gas. The miles and MPG are an example, not a typical ride.`,
  quickAnswer: [
    "Gas money = miles ÷ MPG × price per gallon, then divided by the number of people paying.",
    "Agree first on whether the driver pays a share. There’s no rule; the calculator shows both.",
    `With the example 30-MPG car, gas costs about ${perMileText(perMile)} a mile at ${perGallonText(guideGas.us)} a gallon, which is ${usd(gasMoneyHours[0].r.fuel)} for each hour of driving at an average of ${exampleMph} mph.`,
    "The IRS mileage rate is a tax figure that covers much more than gas; it answers a different question.",
  ],
  cta: "Split the gas for my drive",
  ctaNote:
    "Type the miles from your map app, the car’s MPG and who’s paying. The calculator opens on EIA’s latest weekly price.",
  published: "2026-09-27",
  reviewed: "2026-09-27",
  image: {
    src: "/images/guides/how-much-gas-money-to-give.webp",
    alt: "Two friends at a gas pump settling how to split the cost of fuel for a shared drive.",
    caption:
      "Illustration. Gas money is easiest to agree on when it starts from the miles, the car’s MPG and a dated gas price.",
    width: 1672,
    height: 941,
  },
  exampleId: "trip-gas-money",
  sections: [
    {
      id: "from-the-miles",
      heading: "Work it out from the miles, not the clock",
      paragraphs: [
        "People often think of a ride in hours: a 2-hour drive, a 6-hour drive. Gas depends on miles, so turn the time into miles first. Your map app shows both for the route.",
        "Then divide the miles by the car’s fuel economy to get gallons, and multiply by the price per gallon. If you don’t know the car’s MPG, the EPA rating on FuelEconomy.gov is a fair starting point; the car’s trip computer is better if it has one.",
        `The table below turns hours into miles at an average of ${exampleMph} mph. That speed is an example to make the arithmetic visible, not an average for U.S. highways; city traffic and stops lower it.`,
      ],
      table: {
        caption: `Gas for a drive by hours, at an example ${exampleMph} mph average, 30 MPG and ${perGallonText(guideGas.us)} a gallon (EIA U.S. average, week of ${guideGas.week})`,
        headers: ["Driving time", "Miles", "Gallons", "Gas for the car", "Each of 2", "Each of 3"],
        rows: gasMoneyHours.map(({ hours, r }) => [
          `${hours} ${hours === 1 ? "hour" : "hours"}`,
          number(r.miles, 0),
          number(r.gallons, 1),
          usd(r.fuel),
          usd(r.shares[1].everyone!),
          usd(r.shares[2].everyone!),
        ]),
        notes: [
          "“Each of 2” and “Each of 3” split the gas among everyone in the car, driver included. One-way drives; a round trip doubles every amount.",
          "Calculated with the same engine as the trip gas cost calculator. Replace the speed, MPG and price with your own.",
        ],
      },
      sourceIndexes: [0, 2],
    },
    {
      id: "driver-share",
      heading: "Does the driver pay a share?",
      paragraphs: [
        "Settle this before the drive; there is no rule. Splitting among everyone treats the drive as shared travel. Letting only the passengers pay recognizes that the driver brings the car, and its wear, and does the driving.",
        `Here is the difference for a weekend round trip of 120 miles each way in the same 30-MPG car: 240 miles, ${number(gasMoneyWeekend.gallons, 0)} gallons and ${usd(gasMoneyWeekend.fuel)} in gas.`,
      ],
      table: {
        caption: `Each person’s share of ${usd(gasMoneyWeekend.fuel)} in gas (240 miles, 30 MPG, ${perGallonText(guideGas.us)} a gallon)`,
        headers: ["People in the car", "Everyone pays, driver included", "Passengers only"],
        rows: gasMoneyWeekend.shares
          .slice(1, 5)
          .map((s) => [String(s.people), usd(s.everyone!), usd(s.passengers!)]),
        notes: [
          "Shares are rounded to the cent. With two people, “passengers only” means the passenger pays for all of the gas.",
        ],
      },
      links: [{ href: "/tools/trip-gas-cost#calculator", label: "See both splits for your trip" }],
    },
    {
      id: "tolls-parking",
      heading: "Add tolls and parking before you split",
      paragraphs: [
        `Tolls and parking are part of the trip too. If your group shares them, add them to the total before you split. For the weekend trip above with three people and $12 in tolls, the total becomes ${usd(gasMoneyTolls.total)}, or ${usd(gasMoneyTolls.perPerson)} each instead of ${usd(gasMoneyTolls.fuelPerPerson)} for gas alone.`,
        "Keep food, lodging and tickets separate from gas money. Folding them in makes the number hard to check.",
      ],
    },
    {
      id: "irs-rate",
      heading: "Should you pay the IRS mileage rate instead?",
      paragraphs: [
        "A per-mile rate such as the IRS standard mileage rate is a different measure. For July 1 to December 31, 2026, the IRS rates are 76 cents a mile for business use, 23.5 cents for medical or military moving purposes and 14 cents for charity.",
        `Those are tax figures for those purposes. They are not what the gas for a trip costs. In the example car, gas alone comes to ${perMileText(perMile)} a mile (${perGallonText(guideGas.us)} ÷ 30 MPG). If your group wants to share the wear on the car as well, agree on it openly; the trip calculator counts gas, tolls and parking only.`,
      ],
      sourceIndexes: [1],
    },
    {
      id: "receipts",
      heading: "Receipts or the math?",
      paragraphs: [
        "On a long trip with several fill-ups, you can also fill the tank at the start and again at the end, add up the receipts from the trip, and split that. It measures the gas you actually bought, including detours and time spent idling.",
        "The math is better before the drive, when you want to agree on a number, and for short rides with no fill-up at all. The two methods should land close if the MPG and price you enter are realistic.",
      ],
    },
    {
      id: "your-numbers",
      heading: "Use the calculator with your numbers",
      paragraphs: [
        "The worked example below comes from the trip gas cost calculator’s engine. Change the miles, MPG, price and people to match your ride.",
      ],
      example: true,
    },
    {
      id: "about-this-guide",
      heading: "About this guide",
      paragraphs: [
        `Prepared by RealCostTools with AI-assisted research and drafting. Sources and calculations were checked September 27, 2026. Gas amounts use EIA’s U.S. regular gasoline average for the week of ${guideGas.week}, released ${guideGas.released}; every trip in this guide is an example, not a measurement of typical rides.`,
      ],
    },
  ],
  sources: [
    {
      title: "EIA: Gasoline and Diesel Fuel Update",
      url: "https://www.eia.gov/petroleum/gasdiesel/",
      context: `U.S. regular gasoline retail price, $${guideGas.us.toFixed(3)} a gallon for the week of ${guideGas.week}, released ${guideGas.released}; prices include all taxes. Checked September 27, 2026. A national weekly average, not the price at a station.`,
    },
    {
      title: "IRS: Standard mileage rates",
      url: "https://www.irs.gov/tax-professionals/standard-mileage-rates",
      context:
        "2026 rates for July 1 to December 31: 76 cents a mile for business, 23.5 cents for medical or military moving, 14 cents for charity (IR-2026-29); page updated July 28, 2026, checked September 27, 2026. Tax figures; not used as a gas cost.",
    },
    {
      title: "FuelEconomy.gov: Find and compare cars",
      url: "https://www.fueleconomy.gov/feg/findacar.shtml",
      context:
        "EPA fuel economy ratings by year, make and model, checked September 27, 2026. A comparison rating; real MPG on a given drive differs.",
    },
    {
      title: "RealCostTools: trip gas cost methodology",
      url: "https://realcosttools.online/methodology/trip-gas-cost",
      context:
        "The formulas behind every amount in this guide: miles ÷ MPG × price, plus tolls and parking, divided by the people paying.",
    },
  ],
};
