import type { Guide } from "./guides";
import { calculateEv } from "./calculations/ev";
import { D } from "./calculations/shared";
import { evToolDefault, gasFor, homePrices, usHomePrice, homePrice } from "./ev-tool";
import { areaName, gasSnapshot, gasWeek, perGallon, usGas } from "./trip-tool";
import { eiaPeriodLabel, eiaReleaseLabel } from "./eia-period";
import { longDate } from "./catalog";
import { money } from "./format";
import { publishedOn } from "./public-pages";
import electricity from "../data/eia-residential-electricity-rates.json";

const slug = "ev-charging-cost-by-state";
const checked = "2026-12-31";
const usd = (n: number) => money(n, 2);
const cents = (n: number) => new D(n).toFixed(2) + "¢";
const station = 60; // Illustrative cents/kWh, never an observed network price.
const example = { ...evToolDefault, miles: 1000, kwh100: 30, mpg: 30 };
const national = calculateEv(example);

// Solve (1 - share) × home + share × away = break-even, all in cents/kWh.
// No home kWh at 100% away. A negative rate cannot be reached even with free home power.
export function homeTie(blended: number, away: number, percent: number) {
  if (percent === 100) return "No home use";
  const rate = new D(blended)
    .mul(100)
    .minus(new D(away).mul(percent))
    .div(100 - percent);
  return rate.isNegative() ? "No tie" : rate.toFixed(2) + "¢";
}

function stateRow({ code, state, value }: typeof usHomePrice) {
  const area = gasFor(code);
  const result = calculateEv({ ...example, state: code, rate: value, gas: area.value });
  const region = area.id === "r5xca" ? "West Coast ex. CA" : areaName(area);
  return [
    code === "DC" ? "D.C." : state,
    cents(value),
    usd(result.month.charging),
    usd(result.month.gas),
    cents(result.evenRate),
    homeTie(result.evenRate, station, 50),
    `${area.kind === "state" ? "State" : region} ${perGallon(area.value)}`,
  ];
}
const states = homePrices.filter((r) => r.code !== "US");
const ma = homePrice("MA")!;
const maHome = calculateEv({ ...example, rateSource: "own", rate: ma.value });
const maHalf = calculateEv({
  ...example,
  rateSource: "own",
  rate: ma.value,
  awayShare: 50,
  awayRate: station / 100,
});
const mixedTie = (share: number) => homeTie(national.evenRate, station, share);
const stationRows = [0, 25, 50, 75, 100].map((awayShare) => {
  const { month } = calculateEv({
    ...example,
    rateSource: "own",
    rate: ma.value,
    awayShare,
    awayRate: station / 100,
  });
  return [
    `${awayShare}%`,
    usd(month.home),
    usd(month.away),
    usd(month.charging),
    mixedTie(awayShare),
  ];
});
const source = (title: string, url: string, detail: string, retrieved = checked) => ({
  title,
  url,
  context: `${detail} Checked ${longDate(retrieved > checked ? retrieved : checked)}.`,
});

export const evStateGuide: Guide = {
  slug,
  tool: "ev",
  title: "How much does it cost to charge an EV at home by state?",
  heading: "How much does it cost to charge an EV at home by state?",
  description:
    "Compare home charging and gas for 1,000 miles in every state and D.C. See how much you can pay at home if you also use public chargers.",
  intro: `Charging an EV at home for 1,000 miles costs ${usd(national.month.charging)} at EIA’s ${eiaPeriodLabel} U.S. residential average of ${cents(usHomePrice.value)} per kWh, assuming 30 kWh per 100 miles. A 30 MPG car uses ${usd(national.month.gas)} of regular gas for the same trip at EIA’s U.S. average of ${perGallon(usGas.value)} per gallon for the week of ${gasWeek}.`,
  introSourceIndexes: [0, 1],
  quickAnswer: [
    `If you drive 1,000 miles a month, that EV adds 300 kWh to your monthly bill when you charge entirely at home. Each extra cent per kWh adds ${usd(national.month.kwh / 100)}.`,
    `At that U.S. gas price, charging and gas cost the same at about ${cents(national.evenRate)} per kWh. Below that price, charging costs less.`,
    mixedTie(50) === "No tie"
      ? "At the U.S. gas price above, buying half the energy at an illustrative 60¢ per kWh already costs more than gas, even if home charging is free."
      : `If you buy half the energy at a hypothetical 60¢ per kWh away from home, the home rate that ties gas is about ${mixedTie(50)} per kWh in this U.S. example.`,
  ],
  cta: "Compare your EV and gas car",
  ctaNote:
    "Energy only. This leaves out the cars, charger, installation, insurance, maintenance and fees.",
  reviewed: checked,
  published: publishedOn("/guides/" + slug) ?? checked,
  image: {
    src: "/images/guides/ev-charging-cost-by-state.webp",
    alt: "A dark green electric SUV plugged into a wall charger in a home garage at dusk.",
    caption: "Illustration of an EV plugged into a home charger at dusk.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "states",
      heading: "Home charging and gas costs for 1,000 miles by state",
      paragraphs: [
        "Read across your row. Compare your own home rate with the two tie prices. The first assumes all charging at home. The second assumes half the energy comes from a public charger at 60¢ per kWh. Below the relevant tie price, the EV costs less to fuel.",
        "The gas column uses a state price where EIA reports one and a named regional average elsewhere. Alaska and Hawaii use the West Coast excluding California as a comparison only. Neither has its own price in this weekly table. Try your pump price in the calculator.",
      ],
      table: {
        caption: `1,000 miles at 30 kWh per 100 miles or 30 MPG. EIA residential electricity for ${eiaPeriodLabel} and regular gas for the week of ${gasWeek}. All cents are per kWh.`,
        headers: [
          "State",
          "Home rate",
          "EV at home",
          "Gas",
          "Tie if all home",
          "Home tie if half away",
          "Gas area and $/gal",
        ],
        rows: states.map(stateRow),
        notes: [
          "EV at home is the cost of all 300 kWh at the state average. Gas is 1,000 ÷ 30 times the price per gallon in the last column. State means the state on that row. West Coast ex. CA excludes California.",
          "A tie price is the home rate where total charging costs as much as gas. “No tie” means public charging alone costs more than gas even if home charging is free. Prices are rounded after calculation.",
          "The two EIA series cover different periods. State residential averages include households on different plans. Your next kWh can cost more or less.",
        ],
      },
      sourceIndexes: [0, 1, 2],
    },
    {
      id: "bill",
      heading: "Which electricity price should you use from your bill?",
      paragraphs: [
        "Use the extra cost of a kWh during the hours you charge. On a Massachusetts bill, for example, count both supply and the delivery charges that rise with use. Leave out a fixed customer charge you pay either way.",
        "If your price changes by time or usage tier, price the added kWh in each time window or tier. If switching plans, compare the whole bill on both plans, including any new monthly fee and the effect on other appliances.",
        `For example, suppose your bill lists 12¢ for supply and 8¢ for delivery per kWh, with no other variable charges. At 20¢, 300 kWh adds ${usd(calculateEv({ ...example, rateSource: "own", rate: 20 }).month.charging)}. Using just supply would miss ${usd(calculateEv({ ...example, rateSource: "own", rate: 8 }).month.charging)}.`,
      ],
      sourceIndexes: [3, 4],
      links: [
        {
          href: "/guides/electricity-rates-by-state-2026",
          label: "Compare your electricity price with your state average",
        },
      ],
    },
    {
      id: "public",
      heading: "What if you charge away from home some of the time?",
      paragraphs: [
        `At the Massachusetts residential average for ${eiaPeriodLabel} of ${cents(ma.value)} per kWh, 1,000 miles cost ${usd(maHome.month.charging)} at home or ${usd(maHalf.month.charging)} if you buy half the energy at 60¢. Compare both with ${usd(national.month.gas)} for gas at the U.S. price of ${perGallon(usGas.value)} per gallon for the week of ${gasWeek}.`,
        "Here the gas price stays at the national average so you can reproduce the opening example. The Massachusetts row above uses Massachusetts gas instead. The 60¢ station rate is hypothetical. Check your station’s screen or app for its price and add any session, parking or idle fees separately.",
      ],
      table: {
        caption: `300 kWh for 1,000 miles. Home at ${cents(ma.value)}/kWh, away at 60¢/kWh. A 30 MPG car at the U.S. gasoline price costs ${usd(national.month.gas)}.`,
        headers: ["Energy away", "Home cost", "Away cost", "Total EV", "Home tie per kWh"],
        rows: stationRows,
        notes: [
          "The percentage measures energy, not the number of stops. The same share of miles works in the calculator if energy use per mile is the same. At 100% away, your home price makes no difference. Totals use unrounded costs.",
        ],
      },
      sourceIndexes: [0, 1, 5],
    },
    {
      id: "math",
      heading: "How to find your own break-even price",
      paragraphs: [
        `Divide the gas cost for 100 miles by the kWh you buy for 100 miles. At 30 MPG and EIA’s ${perGallon(usGas.value)} U.S. price for the week of ${gasWeek}, 100 miles cost ${usd(national.costs(100).gas)}. Dividing the unrounded cost by 30 kWh gives about ${cents(national.evenRate)} per kWh.`,
        `For half public charging, subtract the cost of 150 public kWh (${usd(maHalf.month.away)}) from the unrounded gas cost for 1,000 miles. Divide what remains by 150 home kWh. If the public cost already exceeds gas, no home rate at or above zero can make up the difference.`,
        "Use energy measured at the wall. The EPA rating already accounts for charging losses, so don’t add a second allowance for them. To use your own records, divide the charger’s kWh by the miles covered and multiply by 100. Start and finish with the same battery level.",
      ],
      sourceIndexes: [1, 6],
      links: [{ href: "/tools/trip-gas-cost", label: "Check the gas cost of a specific trip" }],
    },
    {
      id: "annual",
      heading: "How much electricity did households use for EV charging?",
      paragraphs: [
        "U.S. households that charged an electric vehicle at home averaged 2,363 kWh for charging in 2020, according to EIA’s household survey. That historical figure is per household using that energy, not per car. Use your own miles and efficiency for a monthly budget.",
      ],
      sourceIndexes: [7],
    },
  ],
  sources: [
    source(
      "EIA residential electricity prices, Table 5.6.A",
      "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=table_5_06_a",
      `Preliminary ${eiaPeriodLabel} averages in cents per kWh, released ${eiaReleaseLabel}.`,
      electricity.retrievedAt,
    ),
    source(
      "EIA weekly regular gasoline prices",
      gasSnapshot.sourceUrl,
      `Dollars per gallon, week of ${gasWeek}, released ${longDate(gasSnapshot.lastUpdated)}.`,
      gasSnapshot.retrievedAt,
    ),
    source(
      "EIA petroleum districts",
      "https://www.eia.gov/tools/glossary/index.php?id=P",
      "State and D.C. membership in the regions used for gas comparisons.",
    ),
    source(
      "Massachusetts Department of Public Utilities electric bill guide",
      "https://www.mass.gov/info-details/understanding-your-electric-bill",
      "Supply, delivery and the monthly customer charge in Massachusetts.",
    ),
    source(
      "U.S. Department of Energy electricity basics",
      "https://afdc.energy.gov/fuels/electricity-basics",
      "Charging at off-peak residential rates.",
    ),
    source(
      "Electrify America pricing",
      "https://www.electrifyamerica.com/pricing/",
      "How to find location and plan prices and idle fees. The example is our own.",
    ),
    source(
      "EPA fuel economy and EV range testing",
      "https://www.epa.gov/greenvehicles/fuel-economy-and-ev-range-testing",
      "Charging losses in EPA ratings.",
    ),
    source(
      "EIA 2020 Residential Energy Consumption Survey, Table CE5.3a",
      "https://www.eia.gov/consumption/residential/data/2020/c%26e/pdf/ce5.3a.pdf",
      "Annual electricity consumption for households using each end use, EV charging column.",
    ),
  ],
};
