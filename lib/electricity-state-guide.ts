import type { Guide } from "./guides";
import {
  byRate,
  cents,
  costOf,
  energyMonth,
  energyPeriod,
  number,
  percentChange,
  recs,
  states,
  us,
  usRate,
  usd,
  type StatePrice,
} from "./energy-guide-data";
import { D } from "./calculations/shared";
import { money } from "./format";

const usd0 = (n: number) => money(n, 0);
/** Served by app/reference/electricity-cost-by-state.csv/route.ts from the same rows. */
export const stateCsvPath = "/reference/electricity-cost-by-state.csv";

// Three loads priced in every state. The heater is an example: 1,500 watts, 8 hours a day, 30 days.
// Dryer and refrigerator use are EIA's averages for homes that have one (RECS 2020).
export const heaterKwhMonth = 360;
export const loads = (rate: number) => ({
  heater: costOf(heaterKwhMonth * 12, rate).monthlyCost,
  dryer: costOf(recs.dryer, rate).monthlyCost,
  fridge: costOf(recs.mainFridge, rate).monthlyCost,
});
export const change = (s: { previous: number; current: number }) =>
  percentChange(s.previous, s.current);
export const ytdChange = (s: { ytdPrevious: number; ytdCurrent: number }) =>
  percentChange(s.ytdPrevious, s.ytdCurrent);
export const signed = (n: number) => `${n < 0 ? "−" : "+"}${Math.abs(n).toFixed(1)}%`;

// Rankings cover the 50 states; D.C. is in the table but unranked.
export const fifty = states.filter((s) => s.code !== "DC");
export const fastest = [...fifty]
  .filter((s) => s.current > s.previous)
  .sort((a, b) => change(b) - change(a))
  .slice(0, 5);
export const falling = [...fifty].filter((s) => s.current < s.previous);
const dearest = byRate[byRate.length - 1];
const cheapest = byRate[0];
const usLoads = loads(usRate);
const list = (names: string[]) =>
  names.length < 2 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names.at(-1);
const usRise = change(us);
/** States that rose fast but still pay less than the U.S. average. */
export const fastButCheap = fastest.filter((s) => s.current < usRate).map((s) => s.state);
/** Names every state where prices fell while the list is short enough to read. */
const fell = (names: string[]) => {
  if (names.length === 0) return "No state’s average price fell over the year.";
  if (names.length > 12) return `Prices fell in ${names.length} states. The table shows which.`;
  return `Prices fell in ${names.length} ${names.length === 1 ? "state" : "states"}: ${list(names)}.`;
};
/** The months in EIA's year-to-date figure, e.g. "January to October". */
const lastMonth = energyPeriod.current.split(" ")[0];
export const yearToDate = lastMonth === "January" ? lastMonth : `January to ${lastMonth}`;

export const electricityStateRow = (s: StatePrice) => {
  const l = loads(s.current);
  return [s.state, cents(s.current), signed(change(s)), usd(l.heater), usd(l.dryer), usd(l.fridge)];
};

export const electricityStateGuide: Guide = {
  slug: "electricity-rates-by-state-2026",
  tool: "electricity",
  title: "Electricity Rates by State, and What Appliances Cost There",
  heading: "Electricity rates by state, and what they cost you",
  description:
    "Every state’s home electricity price, how much it changed in a year, and what a space heater, dryer and refrigerator cost to run there each month.",
  intro: `U.S. homes paid an average of ${cents(usRate)} per kWh in ${energyPeriod.current}, ${Math.abs(usRise).toFixed(1)}% ${usRise < 0 ? "less" : "more"} than a year earlier. ${dearest.state} pays the most at ${cents(dearest.current)} and ${cheapest.state} the least at ${cents(cheapest.current)}. Find your state below and see what that means for a heater, a dryer and a refrigerator.`,
  quickAnswer: [
    `U.S. average: ${cents(usRate)} per kWh in ${energyPeriod.current}, ${usRise < 0 ? "down" : "up"} from ${cents(us.previous)} a year before.`,
    fastest.length === 0
      ? "No state’s average price rose over the year."
      : `Fastest increases: ${list(fastest.map((s) => `${s.state} (${signed(change(s))})`))}.`,
    fell(falling.map((s) => s.state).sort()),
    `At the average price, a 1,500-watt heater running 8 hours a day costs about ${usd0(usLoads.heater)} a month. In ${dearest.state} it’s ${usd0(loads(dearest.current).heater)}.`,
  ],
  cta: "Compare my old and new rate",
  ctaNote: `Prices are EIA averages for ${energyPeriod.current}, released ${energyPeriod.released}.`,
  published: "2026-09-13",
  reviewed: "2026-12-28",
  image: {
    src: "/images/guides/electricity-rates-rose-enhanced.webp",
    width: 1672,
    height: 941,
    alt: "Illustration of rising electricity costs with a U.S. map, an upward arrow, a light bulb and a household bill.",
    caption: "Illustration. The measured prices are in the tables below.",
  },
  sections: [
    {
      id: "state-table",
      heading: "Electricity price and running costs in every state",
      paragraphs: [
        "The first two columns are EIA’s average price for homes and how much it changed in a year. The other three show what one month of everyday use costs at that price.",
      ],
      table: {
        caption: `Residential electricity by state, ${energyPeriod.current}`,
        headers: [
          "State",
          "Price per kWh",
          `Change since ${energyPeriod.previous}`,
          "Space heater, a month",
          "Clothes dryer, a month",
          "Refrigerator, a month",
        ],
        rows: [
          [
            "U.S. average",
            cents(usRate),
            signed(change(us)),
            usd(usLoads.heater),
            usd(usLoads.dryer),
            usd(usLoads.fridge),
          ],
          ...states.map(electricityStateRow),
        ],
        notes: [
          `Space heater: 1,500 watts for 8 hours a day over 30 days, or ${heaterKwhMonth} kWh. Dryer and main refrigerator: ${number(recs.dryer, 0)} and ${number(recs.mainFridge, 0)} kWh a year, the averages for U.S. homes that have one.`,
          "EIA divides what utilities billed by the electricity they sold, so fixed monthly charges are in there. The figures are preliminary and get revised.",
        ],
      },
      sourceIndexes: [0, 2],
    },
    {
      id: "biggest-increases",
      heading: "Where prices rose fastest",
      paragraphs: [
        `One month can be unusual, so the table also compares ${yearToDate} with the same months a year earlier. Look at both before you call it a trend.`,
      ],
      table: {
        caption: "The fastest increases among the 50 states",
        headers: [
          "State",
          energyPeriod.previous,
          energyPeriod.current,
          "Change",
          `Change, ${yearToDate}`,
          "Extra for 1,000 kWh",
        ],
        rows: [...fastest, { state: "U.S. average", ...us }].map((s) => [
          s.state,
          cents(s.previous),
          cents(s.current),
          signed(change(s)),
          signed(ytdChange(s)),
          usd((s.current - s.previous) * 10),
        ]),
        notes: [
          "A fast increase doesn’t always mean a high price." +
            (fastButCheap.length > 0
              ? ` Homes in ${list(fastButCheap)} still pay less than the U.S. average.`
              : ""),
        ],
      },
      sourceIndexes: [0, 1],
    },
    {
      id: "compare-rates",
      heading: "What the change means for your bill",
      paragraphs: [
        "Pick your state, or type the price per kWh from two of your own bills. Use the same number of kWh for both, so you see the effect of the price alone.",
      ],
    },
    {
      id: "read-your-bill",
      heading: "Find your real price per kWh",
      paragraphs: [
        "Your bill mixes two kinds of charges. Some depend on how much you use: supply, delivery, fuel adjustments. Others are the same every month, like a customer charge.",
        "To price an appliance, add up only the charges per kWh. Dividing the whole bill by your kWh spreads the fixed charge over your usage and makes each kWh look more expensive than it is.",
      ],
      table: {
        caption: "Example bill for 800 kWh",
        headers: ["Charge", "How it’s worked out", "Amount"],
        rows: [
          ["Supply", "800 kWh × 12¢", usd(costOf(800, 12).annualCost)],
          ["Delivery", "800 kWh × 5¢", usd(costOf(800, 5).annualCost)],
          ["Fuel adjustment", "800 kWh × 1¢", usd(costOf(800, 1).annualCost)],
          ["Customer charge", "Same every month", usd(15)],
          ["Total", "", usd(costOf(800, 18).annualCost + 15)],
        ],
        notes: [
          "The price that matters for an appliance is 18¢ (12 + 5 + 1), not the 19.9¢ you get by dividing $159 by 800.",
        ],
      },
      checklist: [
        "Time-of-use plan: use the price for the hours the appliance runs.",
        "Tiered plan: extra use is charged at your highest tier, so use that price.",
        "Compare bills with the same number of days. A longer billing period looks like higher use.",
      ],
      sourceIndexes: [3, 4],
    },
    {
      id: "why-prices-rise",
      heading: "What pushes electricity prices up",
      paragraphs: [
        "EIA names the cost of fuel, power plants and the grid as the main drivers, along with weather." +
          (dearest.state === "Hawaii"
            ? " Hawaii burns imported oil to make much of its electricity, which keeps its prices the highest in the country."
            : ""),
        "An average can’t tell you why your own bill went up. Your utility’s rate notice can. Ask them: “Which rate schedule am I on, when did it change, and which charges went up?”",
      ],
      sourceIndexes: [3],
      links: [
        {
          href: "/guides/ev-charging-cost-by-state",
          label: "See what 1,000 miles of EV driving cost in your state",
        },
        {
          href: "/guides/energyguide-appliance-cost",
          label: "See which appliances use the most",
        },
        {
          href: "/guides/space-heater-electricity-cost",
          label: "Work out what a space heater costs per hour",
        },
      ],
    },
    {
      id: "use-this-data",
      heading: "Use this data",
      paragraphs: [
        "You’re welcome to quote or reuse the table. Please link to this page, and credit EIA for the prices.",
      ],
      links: [{ href: stateCsvPath, label: "Download the state table (CSV)" }],
    },
  ],
  sources: [
    {
      title: "EIA: residential electricity prices, Table 5.6.A",
      url: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a",
      context: `${energyPeriod.current} and ${energyPeriod.previous}, released ${energyPeriod.released}. Preliminary. Checked ${energyPeriod.checked}.`,
    },
    {
      title: "EIA: year-to-date prices, Table 5.6.B",
      url: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_b",
      context: `${yearToDate}, ${energyPeriod.current.split(" ")[1]} and ${energyPeriod.previous.split(" ")[1]}, released ${energyPeriod.released}. Preliminary. Checked ${energyPeriod.checked}.`,
    },
    {
      title: "EIA: Residential Energy Consumption Survey 2020",
      url: "https://www.eia.gov/consumption/residential/data/2020/index.php?view=consumption",
      context:
        "Average electricity use of clothes dryers and main refrigerators per home (Tables CE5.3a and CE5.3b). Checked December 28, 2026.",
    },
    {
      title: "EIA: what affects electricity prices",
      url: "https://www.eia.gov/energyexplained/electricity/prices-and-factors-affecting-prices.php",
      context: "Cost drivers, and why Hawaii’s prices are high. Checked September 13, 2026.",
    },
    {
      title: "U.S. Department of Energy: comparing utility rate options",
      url: "https://www.energy.gov/cmei/femp/evaluating-your-utility-rate-options",
      context:
        "Energy, fixed and demand charges, and separate supply and delivery bills. Checked September 13, 2026.",
    },
  ],
  dataset: {
    name: `Electricity price and appliance running costs by U.S. state, ${energyPeriod.current}`,
    description: `Average price homes paid per kWh in every state, D.C. and the United States in ${energyPeriod.current}, the change since ${energyPeriod.previous}, and what a space heater, a clothes dryer and a refrigerator cost to run for a month at that price. Prices are EIA’s (Electric Power Monthly, Table 5.6.A, preliminary); the running costs are worked out from them.`,
    period: energyMonth,
    columns: [
      "Residential electricity price, cents per kWh",
      "Residential electricity price a year earlier, cents per kWh",
      "Change in price over a year, percent",
      `Space heater, dollars a month (${heaterKwhMonth} kWh)`,
      `Clothes dryer, dollars a month (${recs.dryer} kWh a year)`,
      `Refrigerator, dollars a month (${recs.mainFridge} kWh a year)`,
    ],
    csv: stateCsvPath,
    basedOn: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a",
    termsId: "use-this-data",
  },
};

/** The state table as a file people can download, with plain numbers instead of formatted ones. */
export function stateCsv() {
  const row = (name: string, s: { current: number; previous: number }) => {
    const l = loads(s.current);
    return [
      name,
      s.current.toFixed(2),
      s.previous.toFixed(2),
      change(s).toFixed(1),
      // Rounded in decimal, like the amounts on the page: 11.305 is 11.31 in both.
      ...[l.heater, l.dryer, l.fridge].map((cost) => new D(cost).toFixed(2)),
    ].join(",");
  };
  return (
    [
      `State,Cents per kWh ${energyPeriod.current},Cents per kWh ${energyPeriod.previous},Change %,Space heater $ per month (${heaterKwhMonth} kWh),Clothes dryer $ per month (${recs.dryer} kWh a year),Refrigerator $ per month (${recs.mainFridge} kWh a year)`,
      row("U.S. average", us),
      ...states.map((s) => row(s.state, s)),
      `"Prices: U.S. Energy Information Administration, Electric Power Monthly, Table 5.6.A, released ${energyPeriod.released} (preliminary). Costs: https://realcosttools.online/guides/electricity-rates-by-state-2026"`,
    ].join("\n") + "\n"
  );
}
