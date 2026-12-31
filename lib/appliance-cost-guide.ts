import type { Guide } from "./guides";
import {
  byRate,
  cents,
  certified,
  costOf,
  energyPeriod,
  energyStarChecked,
  number,
  recs,
  usRate,
  usd,
} from "./energy-guide-data";
import { money } from "./format";

const usd0 = (n: number) => money(n, 0);
const year = (kwh: number, rate = usRate) => costOf(kwh, rate).annualCost;
const month = (kwh: number, rate = usRate) => costOf(kwh, rate).monthlyCost;
const low = byRate[0];
const high = byRate[byRate.length - 1];

// What homes that own each thing use in a year (EIA survey, 2020), largest first.
export const homeUse: [string, number][] = [
  ["Electric water heating", recs.waterHeater],
  ["Electric heating, main or extra", recs.electricHeat],
  ["Swimming pool pump", recs.poolPump],
  ["Electric car charging at home", recs.evCharging],
  ["Air conditioning", recs.airConditioning],
  ["Hot tub heater", recs.hotTubHeater],
  ["Dehumidifier", recs.dehumidifier],
  ["Electric clothes dryer", recs.dryer],
  ["Lighting", recs.lighting],
  ["TVs, boxes, consoles and sound systems", recs.televisions],
  ["Main refrigerator", recs.mainFridge],
  ["Separate freezer", recs.freezer],
  ["Second refrigerator", recs.secondFridge],
  ["Electric range or oven", recs.cooking],
  ["Ceiling fans", recs.ceilingFans],
  ["Dishwasher", recs.dishwasher],
  ["Microwave", recs.microwave],
  ["Clothes washer", recs.clothesWasher],
];
export const newModels = [
  certified.topFreezer,
  certified.bottomFreezer,
  certified.sideBySide,
  certified.uprightFreezer,
  certified.compact,
];
/** What a new certified model saves a year against the average main refrigerator in use. */
export const savingAgainstMain = (kwh: number) => year(recs.mainFridge) - year(kwh);
/** What a certified model saves a year against the most the federal limit allows. */
export const savingAgainstLimit = (m: { kwh: number; limit: number }) =>
  year(m.limit) - year(m.kwh);

// Repair or replace, worked through. The two prices are examples; the kWh are the figures above.
export const repairQuote = 350;
export const replacementPrice = 1100;
export const extraUpfront = replacementPrice - repairQuote;
export const bestSaving = savingAgainstMain(certified.topFreezer.kwh);
export const yearsToEarnBack = extraUpfront / bestSaving;
const savingsLevels = [10, 25, 50, 100];

export const applianceCostGuide: Guide = {
  slug: "energyguide-appliance-cost",
  tool: "electricity",
  title: "Appliance Running Costs, and When to Repair or Replace",
  heading: "What do your appliances cost to run, and is a new one worth it?",
  description:
    "What 18 appliances cost a year at today’s electricity price, how much a new refrigerator really saves, and the math for repairing or replacing one.",
  intro: `The average main refrigerator in a U.S. home uses about ${number(recs.mainFridge, 0)} kWh a year, which costs ${usd0(year(recs.mainFridge))} at today’s average price. Electric water heating costs about ${usd0(year(recs.waterHeater))}. For a refrigerator, electricity savings alone rarely cover the price of a new one, so a sensible repair usually wins.`,
  quickAnswer: [
    `A new ENERGY STAR top-freezer refrigerator saves about ${usd0(bestSaving)} a year over the average one in use. A new bottom-freezer model saves about ${usd0(savingAgainstMain(certified.bottomFreezer.kwh))}, because it’s bigger.`,
    `A second refrigerator costs about ${usd0(year(recs.secondFridge))} a year. Unplugging it saves more than replacing the main one.`,
    "To price any appliance: yearly kWh from the yellow label × your price per kWh.",
    `If a repair is ${usd0(extraUpfront)} cheaper than a new refrigerator, electricity savings would take about ${number(yearsToEarnBack, 0)} years to make up the difference.`,
  ],
  cta: "Price my appliance at my rate",
  ctaNote: "Use the yearly kWh from the label, or watts and hours.",
  published: "2026-09-08",
  reviewed: "2026-12-28",
  image: {
    src: "/images/guides/appliance-repair-vs-replace.webp",
    alt: "A worn washing machine with tools and a repair estimate on the left, and a new washing machine with a purchase price on the right, separated by the word OR.",
    caption: "Illustration. The amounts on the two price tags are decoration.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "yearly-costs",
      heading: "What 18 appliances cost a year",
      paragraphs: [
        "The Energy Information Administration surveys homes and works out how much electricity each use takes. These are averages for homes that have the item, priced at the current U.S. average.",
      ],
      table: {
        caption: `Average electricity per home that has each one, at ${cents(usRate)} per kWh`,
        headers: ["Appliance or use", "kWh a year", "Cost a year", "Cost a month"],
        rows: homeUse.map(([name, kwh]) => [name, number(kwh, 0), usd(year(kwh)), usd(month(kwh))]),
        notes: [
          `Use is from EIA’s 2020 survey, the latest with results. The price is EIA’s average for ${energyPeriod.current}. Your home, climate and habits will move these a lot.`,
          "EIA counts hot water separately, in the first row. That’s why the dishwasher and clothes washer look so cheap.",
        ],
      },
      sourceIndexes: [0, 1],
      links: [
        {
          href: "/guides/clothes-dryer-electricity-cost",
          label: "See dryer costs per load, electric and gas",
        },
        {
          href: "/guides/space-heater-electricity-cost",
          label: "See what a space heater costs per hour",
        },
      ],
    },
    {
      id: "new-refrigerators",
      heading: "What a new refrigerator or freezer costs to run",
      paragraphs: [
        "Each row is the middle of all ENERGY STAR models listed for sale in the United States. The type and size you pick matter far more than the label.",
      ],
      table: {
        caption: `Middle ENERGY STAR listing of each type, at ${cents(usRate)} per kWh`,
        headers: [
          "Type and typical size",
          "Models listed",
          "kWh a year",
          "Cost a year",
          `In ${low.state}`,
          `In ${high.state}`,
        ],
        rows: newModels.map((m) => [
          `${m.name}, ${m.size} cu. ft.`,
          number(m.models, 0),
          number(m.kwh, 0),
          usd(year(m.kwh)),
          usd(year(m.kwh, low.current)),
          usd(year(m.kwh, high.current)),
        ]),
        notes: [
          `Listings read ${energyStarChecked}. ${low.state} has the lowest electricity price at ${cents(low.current)} and ${high.state} the highest at ${cents(high.current)}.`,
          `The label alone doesn’t save much here. The middle bottom-freezer model uses ${certified.bottomFreezer.limit - certified.bottomFreezer.kwh} kWh less than federal rules allow, worth ${usd(savingAgainstLimit(certified.bottomFreezer))} a year.`,
        ],
      },
      sourceIndexes: [1, 2],
    },
    {
      id: "read-the-label",
      heading: "How to use the yellow EnergyGuide label",
      paragraphs: [
        "Skip the big dollar figure. It assumes a national average price and typical use. Find the yearly electricity use in kWh and multiply it by the price on your own bill.",
        `For example, 400 kWh at 20 cents is 400 × $0.20 = ${usd(year(400, 20))} a year, or ${usd(month(400, 20))} a month.`,
        "Refrigerators, freezers, dishwashers, clothes washers, TVs and water heaters carry the label. Dryers don’t. If a label is missing, look inside the appliance or on the maker’s website.",
      ],
      sourceIndexes: [3],
      links: [
        {
          href: "/guides/ev-charging-cost-by-state",
          label: "Compare EV charging with gas at your home electricity price",
        },
        {
          href: "/guides/electricity-rates-by-state-2026",
          label: "Find the price per kWh on your bill, or your state’s average",
        },
      ],
    },
    {
      id: "repair-or-replace",
      heading: "Repair or replace: the math",
      paragraphs: [
        `Say your refrigerator needs a ${usd0(repairQuote)} repair and a new one costs ${usd0(replacementPrice)} delivered and installed. Replacing costs ${usd0(extraUpfront)} more today. The new top-freezer model saves about ${usd0(bestSaving)} a year in electricity, so it takes about ${number(yearsToEarnBack, 0)} years to catch up.`,
        "So electricity shouldn’t decide it. Ask instead how long the repaired one will last, and what else is likely to fail. The table shows how long different savings take to earn back the extra money.",
      ],
      table: {
        caption: "Years for electricity savings to cover the extra cost of a new appliance",
        headers: ["Extra cost of replacing", ...savingsLevels.map((s) => `Saves $${s} a year`)],
        rows: [250, 500, 750, 1000].map((extra) => [
          usd0(extra),
          ...savingsLevels.map((s) => `${number(extra / s, 1)} years`),
        ]),
        notes: [
          "Extra cost = the full price of a new one, delivered, minus the repair quote. Example prices, not averages.",
          "ENERGY STAR itself puts the saving from replacing an old refrigerator with a new certified one at about $150 over 12 years.",
        ],
      },
      checklist: [
        "Check the warranty first. The FTC says to keep your receipt with it, since it proves when you bought the appliance.",
        "Get the repair quote in writing, with parts and labor, and ask if the diagnosis fee counts toward it.",
        "Price the whole replacement: delivery, installation, new hoses or cords, and taking the old one away.",
        "Look for a rebate in ENERGY STAR’s rebate finder, but don’t count it until you know you qualify.",
        "In a rental, talk to your landlord before you pay for anything.",
      ],
      sourceIndexes: [4, 5, 6],
    },
    {
      id: "old-fridge",
      heading: "Don’t keep the old refrigerator running",
      paragraphs: [
        `Moving the old one to the garage undoes the savings. The average second refrigerator uses about ${number(recs.secondFridge, 0)} kWh a year, or ${usd0(year(recs.secondFridge))}. That’s more than you’d save by buying an efficient new one.`,
        "ENERGY STAR recommends recycling the old one. Many stores will pick it up when they deliver.",
      ],
      sourceIndexes: [0, 4],
    },
    {
      id: "your-appliance",
      heading: "Price your own appliance",
      paragraphs: [
        "Enter the yearly kWh from the label and the cents per kWh from your bill. To compare a replacement, add its kWh in the optional box. The calculator covers electricity only, so add the purchase and repair costs yourself.",
      ],
      links: [
        {
          href: "/tools/appliance-electricity-cost#calculator",
          label: "Price my appliance at my rate",
        },
      ],
    },
  ],
  sources: [
    {
      title: "EIA: Residential Energy Consumption Survey 2020, electricity by use",
      url: "https://www.eia.gov/consumption/residential/data/2020/index.php?view=consumption",
      context:
        "Tables CE5.3a and CE5.3b: average electricity per household using each item, in million Btu, converted at 3,412 Btu per kWh. Revised March 2024; checked December 28, 2026.",
    },
    {
      title: "EIA: residential electricity prices, Table 5.6.A",
      url: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a",
      context: `${energyPeriod.current} averages, released ${energyPeriod.released}. Preliminary. Checked ${energyPeriod.checked}.`,
    },
    {
      title: "ENERGY STAR: certified refrigerators and freezers",
      url: "https://data.energystar.gov/Active-Specifications/ENERGY-STAR-Certified-Residential-Refrigerators/p5st-her9",
      context: `Yearly kWh, size and federal limit of every model listed for the United States, read ${energyStarChecked}. Freezers come from the companion freezer list.`,
    },
    {
      title: "FTC: how to use the EnergyGuide label",
      url: "https://consumer.ftc.gov/articles/how-use-energyguide-label-shop-home-appliances",
      context:
        "Which appliances carry the label, what its dollar estimate assumes, and what to do if it’s missing. Checked December 28, 2026.",
    },
    {
      title: "ENERGY STAR: refrigerators",
      url: "https://www.energystar.gov/products/refrigerators",
      context:
        "The 12-year savings estimate, and recycling old refrigerators. Checked December 28, 2026.",
    },
    {
      title: "FTC: warranties",
      url: "https://consumer.ftc.gov/articles/warranties",
      context:
        "Keeping the receipt, and how service contracts differ from warranties. Checked December 28, 2026.",
    },
    {
      title: "ENERGY STAR: rebate finder",
      url: "https://www.energystar.gov/rebate-finder",
      context: "Search by ZIP code. We don’t list any rebate here. Checked September 16, 2026.",
    },
  ],
};
