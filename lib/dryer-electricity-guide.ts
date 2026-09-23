import type { Guide } from "./guides";
import { electricityDefault } from "./defaults";
import { calculateElectricity } from "./calculations/electricity";

// Published constants. Each one was read from the primary source cited in the guide's sources
// block and fetched on 20 September 2026. Nothing here is remembered, and nothing is carried over
// from the companion gas-versus-electric guide without being checked again at the publisher.

// ENERGY STAR, Clothes Dryers Key Product Criteria. Criteria established 19 May 2014.
export const ES_CEF_ELECTRIC_STANDARD = 3.93;
// The only other Combined Energy Factor that appears among certified full-size vented electric
// listings, one hundredth above the threshold.
export const ES_CEF_NEXT_STEP = 3.94;
export const ES_TEST_LOAD_STANDARD_LB = 8.45;
export const ES_TEST_LOAD_COMPACT_LB = 3;
export const ES_MAX_TEST_CYCLE_MINUTES = 80;
// ENERGY STAR Product Finder, "Estimated Annual Energy Use (kWh/yr)" field definition: the annual
// figure is the Combined Energy Factor carried over this many cycles a year.
export const ES_CYCLES_PER_YEAR = 283;

// ENERGY STAR Product Finder, certified residential clothes dryers listed for the United States,
// counted on 20 September 2026. These are counts of EPA's own list on that date, not estimates.
export const PF_US_MODELS = 534;
export const PF_VENTED_ELECTRIC_MODELS = 243;
export const PF_VENTED_ELECTRIC_AT_FLOOR = 241;
export const PF_VENTED_ELECTRIC_AT_608 = 148;
export const VENTED_ELECTRIC_ANNUAL_KWH = 608;
// Middle of the published test-cycle times among the 148 listings that report 608 kWh a year.
export const VENTED_ELECTRIC_CYCLE_MINUTES = 72;
export const VENTED_ELECTRIC_CYCLE_MINUTES_LOW = 50;
export const VENTED_ELECTRIC_CYCLE_MINUTES_HIGH = 78;
export const VENTLESS_MEDIAN_ANNUAL_KWH = 266;

// Lowest, middle and highest published annual figure, and the same for published test-cycle
// time, within each product type EPA lists. Gas listings are deliberately absent: their kWh
// column is multi-source equivalent energy rather than electricity.
export const PF_TYPE_ROWS = [
  {
    type: "Electric standard vented",
    models: PF_VENTED_ELECTRIC_MODELS,
    kwh: [556, VENTED_ELECTRIC_ANNUAL_KWH, 687],
    minutes: [50, 67, 78],
  },
  {
    type: "Electric standard ventless",
    models: 42,
    kwh: [208, VENTLESS_MEDIAN_ANNUAL_KWH, 608],
    minutes: [53, 72, 80],
  },
  {
    type: "Electric compact ventless, 240 V",
    models: 45,
    kwh: [122, 283, 317],
    minutes: [29, 44, 78],
  },
  {
    type: "Electric compact ventless, 120 V",
    models: 9,
    kwh: [133, 133, 133],
    minutes: [34, 37, 37],
  },
] as const;

// EIA, Electric Power Monthly Table 5.6.A, U.S. total residential average.
export const US_ELECTRIC_CENTS = 18.34;
export const US_ELECTRIC_CENTS_YEAR_EARLIER = 17.47;

// EIA, RECS 2020 Table CE5.3a, kilowatthours per household using the end use, with each row's
// relative standard error as EIA publishes it. Released June 2023, revised March 2024.
export const RECS_DRYER_KWH_ALL_HOMES = 680;
export const RECS_DRYER_KWH_ALL_HOMES_RSE = 0.78;
export const RECS_MEMBER_ROWS = [
  { members: "1 member", kwh: 391, rse: 1.48 },
  { members: "2 members", kwh: 620, rse: 1.14 },
  { members: "3 members", kwh: 809, rse: 1.76 },
  { members: "4 members", kwh: 943, rse: 1.92 },
  { members: "5 members", kwh: 1060, rse: 3.4 },
  { members: "6 or more members", kwh: 1231, rse: 4.17 },
] as const;

// EIA, RECS 2020 Table HC3.1, millions of primary occupied U.S. housing units.
export const RECS_HOMES_TOTAL_M = 123.53;
export const RECS_HOMES_WITH_DRYER_M = 102.32;
export const RECS_DRYER_ELECTRIC_M = 82.21;
export const RECS_DRYER_GAS_M = 18.89;
export const RECS_DRYER_PROPANE_M = 1.22;
export const RECS_USAGE_BANDS = [
  { band: "0 loads a week", homes: 1.92 },
  { band: "1 to 4 loads a week", homes: 67.48 },
  { band: "5 to 9 loads a week", homes: 25.93 },
  { band: "10 to 15 loads a week", homes: 6.06 },
  { band: "More than 15 loads a week", homes: 0.93 },
] as const;

// Derived here, from the published figures above and nothing else.
const kwhPerCycle = VENTED_ELECTRIC_ANNUAL_KWH / ES_CYCLES_PER_YEAR;
const cycleHours = VENTED_ELECTRIC_CYCLE_MINUTES / 60;
const averageWatts = (kwhPerCycle / cycleHours) * 1000;
// The calculator's weekly schedule counts this many weeks a year, which is its own documented
// convention and not 52. Every weekly figure below uses it, so the tables agree with each other.
const weeksPerYear = 365.2425 / 7;
const cyclesPerWeek = ES_CYCLES_PER_YEAR / weeksPerYear;

export const dryerElectricityInput = {
  ...electricityDefault,
  rate: US_ELECTRIC_CENTS,
  rateSource: "state" as const,
  state: "US",
  appliances: [
    {
      ...electricityDefault.appliances[0],
      name: "Electric clothes dryer",
      mode: "watts" as const,
      watts: averageWatts,
      hours: cycleHours,
      daysWeek: cyclesPerWeek,
      schedule: "weekly" as const,
      quantity: 1,
    },
  ],
  alternativeAnnualKwh: VENTLESS_MEDIAN_ANNUAL_KWH,
};

// Scenario load counts. These are not a survey and not a recommendation: they are the edges of
// the bands RECS publishes, plus the load count ENERGY STAR's own annual figure assumes.
export const dryerLoadScenarios = [1, 4, cyclesPerWeek, 9, 15] as const;

const base = calculateElectricity(dryerElectricityInput);
const costPerCycle = base.annualCost / ES_CYCLES_PER_YEAR;
const yearEarlierCost = (VENTED_ELECTRIC_ANNUAL_KWH * US_ELECTRIC_CENTS_YEAR_EARLIER) / 100;
const rateIncreasePercent = (base.annualCost / yearEarlierCost - 1) * 100;

// The load rows enter the engine as annual kilowatthours because its weekly schedule caps at
// seven operating days and two of these scenarios sit above that. The weeks-per-year factor is
// the calculator's own, so the four-loads row reproduces the worked example exactly.
const loadRows = dryerLoadScenarios.map((loads) => {
  const annualKwh = kwhPerCycle * loads * weeksPerYear;
  const result = calculateElectricity({
    ...dryerElectricityInput,
    appliances: [{ ...dryerElectricityInput.appliances[0], mode: "annual" as const, annualKwh }],
    alternativeAnnualKwh: null,
  });
  return { loads, annualKwh: result.annualKwh, annualCost: result.annualCost };
});

const loadSpan = loadRows[loadRows.length - 1].annualKwh / loadRows[0].annualKwh;
const machineSpan = VENTED_ELECTRIC_ANNUAL_KWH / VENTLESS_MEDIAN_ANNUAL_KWH;
const memberSpan = RECS_MEMBER_ROWS[RECS_MEMBER_ROWS.length - 1].kwh / RECS_MEMBER_ROWS[0].kwh;
const recsAgainstListed = (RECS_DRYER_KWH_ALL_HOMES / VENTED_ELECTRIC_ANNUAL_KWH - 1) * 100;
const shareWithDryer = (RECS_HOMES_WITH_DRYER_M / RECS_HOMES_TOTAL_M) * 100;
const shareElectric = (RECS_DRYER_ELECTRIC_M / RECS_HOMES_WITH_DRYER_M) * 100;
const bandShare = (homes: number) => (homes / RECS_HOMES_WITH_DRYER_M) * 100;

const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
// Per-cycle amounts sit fractions of a cent apart, so they print to four places.
const fine = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  }).format(n);
const num = (n: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
const cents = (n: number) => `${num(n)}¢`;
const pct = (n: number | null, digits = 1) =>
  n === null
    ? "Not calculated"
    : `${new Intl.NumberFormat("en-US", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(n)}%`;

export const dryerElectricityGuide: Guide = {
  slug: "clothes-dryer-electricity-cost",
  tool: "electricity",
  title: "How Much Electricity Does a Clothes Dryer Use?",
  heading: "What does a clothes dryer actually add to your electricity bill?",
  description: `A full-size electric dryer is listed at ${num(kwhPerCycle, 2)} kWh a load, about ${Math.round(costPerCycle * 100)} cents at the U.S. average rate. See the cost per hour, per year and at your own load count.`,
  intro:
    "Federal data publishes one annual kilowatt-hour figure for a certified clothes dryer, and it is built on an assumed number of loads rather than measured on your laundry. This guide takes that figure apart into watts, cycle length and kilowatt-hours a load, prices it with the calculator, and then changes the one input that moves the answer most.",
  quickAnswer: [
    `A full-size ENERGY STAR electric dryer is listed at ${VENTED_ELECTRIC_ANNUAL_KWH} kWh a year, which ENERGY STAR bases on ${ES_CYCLES_PER_YEAR} loads: ${num(kwhPerCycle, 2)} kWh a load.`,
    `At the U.S. residential average of ${cents(US_ELECTRIC_CENTS)} per kWh that is ${fine(costPerCycle)} a load, ${money(base.monthlyCost)} a month and ${money(base.annualCost)} a year. Spread over the listed ${num(cycleHours, 1)}-hour test cycle, it is ${cents((costPerCycle / cycleHours) * 100)} an hour of drying, or ${cents((costPerCycle / cycleHours) * 50)} for 30 minutes.`,
    `Averaged across that test cycle, the dryer draws about ${num(averageWatts, 0)} watts. The heating element's peak draw is not published on the ENERGY STAR listing or on any label.`,
    `How many loads you dry moves the bill most: one load a week costs ${money(loadRows[0].annualCost)} a year at that rate, fifteen cost ${money(loadRows[loadRows.length - 1].annualCost)}. EIA's household survey puts clothes drying at ${RECS_DRYER_KWH_ALL_HOMES} kWh a year per household that uses it, for 2020.`,
  ],
  cta: "Cost my dryer at my own rate",
  ctaNote:
    "Bring your electricity rate in cents per kilowatt-hour from your own bill, and count your dryer loads across a normal month. The calculator takes watts and hours, or annual kilowatt-hours.",
  published: "2026-09-23",
  reviewed: "2026-09-20",
  author: "RealCostTools",
  showDefaultExample: false,
  image: {
    src: "/images/guides/clothes-dryer-electricity-cost.webp",
    alt: "A white front-loading clothes dryer with its door open and towels inside, and in front of it a calculator, a few coins and an electricity bill marked with a lightning bolt on a wooden table.",
    caption:
      "One dryer, one electricity bill. Any amounts printed on the bill in the illustration are decorative and differ from this guide's worked example.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "not-a-measurement",
      heading: "The published figure is a calculation, not a measurement",
      paragraphs: [
        "By RealCostTools. Sources checked September 20, 2026. For households in the United States. All amounts are U.S. dollars and electricity rates are in cents per kilowatt-hour.",
        "There is no yellow EnergyGuide label on a clothes dryer to read an annual operating cost from: the Federal Trade Commission's list of products that carry one includes the clothes washer and not the dryer sold beside it. What exists instead is EPA's ENERGY STAR Product Finder, where every certified model publishes an estimated annual energy use in kilowatt-hours.",
        `That estimate is arithmetic, and ENERGY STAR states the method on every model's page: the Combined Energy Factor carried over ${ES_CYCLES_PER_YEAR} cycles a year, referencing the Department of Energy test procedure. ${ES_CYCLES_PER_YEAR} cycles is ${num(cyclesPerWeek, 2)} loads a week, every week, for every household alike.`,
        `It is also more laundry than most homes do: EIA's Residential Energy Consumption Survey puts ${num(RECS_USAGE_BANDS[1].homes, 2)} million of the ${num(RECS_HOMES_WITH_DRYER_M, 2)} million U.S. homes with a dryer — ${pct(bandShare(RECS_USAGE_BANDS[1].homes))} of them — in the band of one to four loads a week. So the published number is a fair starting point and a poor finish, and the work is replacing its load count with yours.`,
      ],
      links: [
        {
          href: "/about",
          label: "About RealCostTools and how the calculations are checked",
        },
        {
          href: "/guides/gas-vs-electric-dryer-cost",
          label: "What a gas dryer costs instead, in the units gas is sold in",
        },
      ],
      sourceIndexes: [1, 3, 5],
    },
    {
      id: "what-to-collect",
      heading: "What to collect before you can answer this",
      paragraphs: [
        "Three of these you can look up. The fourth is a count nobody can do for you, and it is the one that decides the answer.",
      ],
      checklist: [
        "Your electricity rate in cents per kilowatt-hour, taken from your own bill rather than a national average.",
        "Your dryer's make and model, so you can look it up on the ENERGY STAR Product Finder: if it is listed, take its estimated annual energy use and the test cycle time beside it.",
        "Whether the machine is vented or ventless, and whether it is full size or compact: that split matters far more than the brand.",
        "How many loads you actually dry in a normal week, counted rather than guessed.",
      ],
    },
    {
      id: "anatomy",
      heading: "How many watts a dryer uses, and where its kilowatt-hours come from",
      paragraphs: [
        "The Combined Energy Factor is not a consumption figure. ENERGY STAR defines it as the test load in pounds divided by the machine's electricity use across its operating and standby cycles, so the units are pounds per kilowatt-hour and higher is better. Three published figures turn it into kilowatt-hours.",
        `Almost every certified full-size electric dryer sits on the same line. Of the ${PF_VENTED_ELECTRIC_MODELS} electric standard vented models EPA listed for the United States on September 20, 2026, ${PF_VENTED_ELECTRIC_AT_FLOOR} carry a Combined Energy Factor of ${num(ES_CEF_ELECTRIC_STANDARD, 2)} or ${num(ES_CEF_NEXT_STEP, 2)} — the certification minimum, or one hundredth above it — and report 607 or ${VENTED_ELECTRIC_ANNUAL_KWH} kilowatt-hours a year. The label separates certified dryers from uncertified ones; between certified full-size vented models it barely separates anything.`,
      ],
      table: {
        caption: `Taking one published annual figure apart: ${VENTED_ELECTRIC_ANNUAL_KWH} kWh a year, as ${PF_VENTED_ELECTRIC_AT_608} listed models report it`,
        headers: ["Figure", "Value", "Where it comes from"],
        rows: [
          [
            "Combined Energy Factor",
            `${num(ES_CEF_ELECTRIC_STANDARD, 2)} lbs/kWh`,
            "ENERGY STAR's minimum for a standard-size electric dryer.",
          ],
          [
            "Test load",
            `${num(ES_TEST_LOAD_STANDARD_LB, 2)} lbs`,
            `ENERGY STAR's standard load, dried in ${ES_MAX_TEST_CYCLE_MINUTES} minutes or less.`,
          ],
          [
            "Cycles assumed in the annual figure",
            `${ES_CYCLES_PER_YEAR} a year`,
            "ENERGY STAR, referencing the DOE test procedure. Not a survey.",
          ],
          [
            "Estimated annual energy use",
            `${VENTED_ELECTRIC_ANNUAL_KWH} kWh`,
            "Published per model, and reproduced by the rows above.",
          ],
          [
            "Energy per cycle",
            `${num(kwhPerCycle, 4)} kWh`,
            `${VENTED_ELECTRIC_ANNUAL_KWH} ÷ ${ES_CYCLES_PER_YEAR}, derived here.`,
          ],
          [
            "Published test cycle time",
            `${VENTED_ELECTRIC_CYCLE_MINUTES} minutes`,
            `Middle of those ${PF_VENTED_ELECTRIC_AT_608} listings, which run ${VENTED_ELECTRIC_CYCLE_MINUTES_LOW} to ${VENTED_ELECTRIC_CYCLE_MINUTES_HIGH} minutes.`,
          ],
          [
            "Average power across the cycle",
            `${num(averageWatts, 0)} W`,
            `${num(kwhPerCycle, 4)} kWh ÷ ${num(cycleHours, 1)} hours, derived here.`,
          ],
          [
            "Peak draw of the heating element",
            "Not published",
            "Not on the Product Finder, not on any label, and the DOE test procedure sits behind a bot check this site does not complete.",
          ],
        ],
        notes: [
          `The average-power row is what makes a watts-and-hours estimate possible for a dryer at all, and it is an average rather than a draw: ${num(averageWatts, 0)} watts would use the same energy over ${VENTED_ELECTRIC_CYCLE_MINUTES} minutes, and is not a reading you would see at any instant. What the machine pulls moment to moment is the last row.`,
          `ENERGY STAR says plainly that the published cycle time "does not reflect actual consumer cycle times", which vary with load size, dampness and fabric. Two listings at the same ${VENTED_ELECTRIC_ANNUAL_KWH} kilowatt-hours sit ${VENTED_ELECTRIC_CYCLE_MINUTES_HIGH - VENTED_ELECTRIC_CYCLE_MINUTES_LOW} minutes apart on it — the same energy, very different average power.`,
        ],
      },
      sourceIndexes: [0, 1],
    },
    {
      id: "worked-example",
      heading: `Worked example: ${VENTED_ELECTRIC_ANNUAL_KWH} kWh, ${money(base.annualCost)} a year, ${fine(costPerCycle)} a load`,
      paragraphs: [
        "Unusually for this site, nothing below is invented: the wattage, cycle length, load count and rate all come from the published figures above. That makes it no more yours. It describes the middle of a certification list — not a typical dryer, not a measurement, and not your laundry.",
        `Enter ${num(averageWatts, 0)} watts, ${num(cycleHours, 1)} hours a cycle, and ${num(cyclesPerWeek, 2)} operating days a week with one load each — ENERGY STAR's ${ES_CYCLES_PER_YEAR} cycles a year — at the U.S. residential average of ${cents(US_ELECTRIC_CENTS)} per kilowatt-hour. The second machine is the middle of EPA's ${PF_TYPE_ROWS[1].models} certified electric standard ventless listings, ${VENTLESS_MEDIAN_ANNUAL_KWH} kilowatt-hours a year: a published figure, not a percentage applied to the first.`,
        "Excluded: the price of either machine, installation, a vent or a drain, the washer, water, detergent, maintenance, repairs, and any difference in how long the machines last. These are one year's dollars repeated and undiscounted, added at their stated value without adjusting for the time value of money.",
      ],
      table: {
        caption: `The listed dryer at ENERGY STAR's own load count: ${ES_CYCLES_PER_YEAR} cycles a year, quantity one, ${cents(US_ELECTRIC_CENTS)}/kWh`,
        headers: ["Item", "Amount"],
        rows: [
          [
            `Electricity a cycle: ${num(averageWatts, 0)} W × ${num(cycleHours, 1)} hours`,
            `${num(kwhPerCycle, 4)} kWh`,
          ],
          ["Electricity a year", `${num(base.annualKwh, 2)} kWh`],
          ["Electricity cost a year", money(base.annualCost)],
          ["Electricity cost a month", money(base.monthlyCost)],
          ["Electricity cost a load", fine(costPerCycle)],
          [
            `The ventless comparison: ${VENTLESS_MEDIAN_ANNUAL_KWH} kWh a year`,
            money(base.comparison?.alternative ?? 0),
          ],
          [
            "Difference a year",
            `${money(base.comparison?.annualSavings ?? 0)}, or ${pct(base.comparison?.percent ?? null, 2)}`,
          ],
        ],
        notes: [
          `The annual row returns exactly the ${VENTED_ELECTRIC_ANNUAL_KWH} kilowatt-hours EPA publishes: watts and hours reproduce the listed figure rather than approximate it. The calculator's weekly schedule counts ${num(weeksPerYear, 4)} weeks a year rather than 52, so ${num(cyclesPerWeek, 2)} operating days is ${ES_CYCLES_PER_YEAR} cycles.`,
          `A year earlier the same kilowatt-hours cost ${money(yearEarlierCost)}, at EIA's June 2025 average of ${cents(US_ELECTRIC_CENTS_YEAR_EARLIER)}: neither the machine nor the load count moved, so the whole ${pct(rateIncreasePercent)} is the rate.`,
        ],
      },
      sourceIndexes: [0, 1, 2],
    },
    {
      id: "loads-a-week",
      heading: "Loads a week moves the answer much further than the machine does",
      paragraphs: [
        `Each row below changes one input and holds everything else: the same dryer, the same ${cents(US_ELECTRIC_CENTS)}, quantity one. The load counts are the edges of the bands EIA publishes, plus ENERGY STAR's own assumption, so the table is a set of scenarios rather than a description of anyone's week.`,
      ],
      table: {
        caption: `The same listed dryer at five load counts, at ${cents(US_ELECTRIC_CENTS)}/kWh`,
        headers: ["Loads a week", "Electricity a year", "Cost a year", "Cost a month"],
        rows: loadRows.map((row) => [
          row.loads === cyclesPerWeek
            ? `${num(row.loads, 2)} — ENERGY STAR's assumption`
            : num(row.loads, 0),
          `${num(row.annualKwh, 2)} kWh`,
          money(row.annualCost),
          money(row.annualCost / 12),
        ]),
        notes: [
          `From one load a week to fifteen, the bill moves by a factor of ${num(loadSpan, 0)}. Swapping the vented machine for the middle ventless listing moves it by a factor of ${num(machineSpan, 2)}. If you want the answer to change, the count is the lever; the machine is the smaller adjustment, and it costs money to pull.`,
          `The four-loads row tops the band EIA finds ${pct(bandShare(RECS_USAGE_BANDS[1].homes))} of dryer-owning homes in, and lands ${money(base.annualCost - loadRows[1].annualCost)} a year below the published figure. These rows entered the calculator as annual kilowatt-hours rather than watts and hours, because its weekly schedule stops at seven operating days. The ENERGY STAR row reproduces the worked example exactly, which is the check that the two entry modes agree.`,
        ],
      },
      sourceIndexes: [1, 2, 3],
    },
    {
      id: "real-households",
      heading: "What American households actually use, and why the range is so wide",
      paragraphs: [
        `EIA's Residential Energy Consumption Survey measures the other end of this: not what a certified machine uses on a test load, but what households report and EIA models from their bills. For 2020, the most recent year with consumption estimates published, it puts clothes drying at ${RECS_DRYER_KWH_ALL_HOMES} kilowatt-hours a year per household using the end use — ${pct(recsAgainstListed)} above the ${VENTED_ELECTRIC_ANNUAL_KWH} on the certified list.`,
        `Split by the number of people in the home, the same estimate runs from ${RECS_MEMBER_ROWS[0].kwh} kilowatt-hours to ${num(RECS_MEMBER_ROWS[5].kwh, 0)} — a factor of ${num(memberSpan, 2)} across households drawing on one national stock of machines. The table above changed the load count deliberately; this is the same variable turning up in the field.`,
      ],
      table: {
        caption:
          "Electricity for clothes drying, kWh a year per household using the end use, RECS 2020",
        headers: [
          "Household",
          "Electricity a year",
          "Cost at 18.34¢",
          "EIA's relative standard error",
        ],
        rows: [
          ...RECS_MEMBER_ROWS.map((row) => [
            row.members,
            `${num(row.kwh, 0)} kWh`,
            money((row.kwh * US_ELECTRIC_CENTS) / 100),
            pct(row.rse, 2),
          ]),
          [
            "All homes",
            `${num(RECS_DRYER_KWH_ALL_HOMES, 0)} kWh`,
            money((RECS_DRYER_KWH_ALL_HOMES * US_ELECTRIC_CENTS) / 100),
            pct(RECS_DRYER_KWH_ALL_HOMES_RSE, 2),
          ],
        ],
        notes: [
          `The dollar column is arithmetic at one national rate, not EIA's: RECS publishes the kilowatt-hours, and each household paid its own price. The relative standard errors are EIA's own and are small, which says these estimates are precise — not that they describe your home.`,
          `Read this as an association, not a controlled comparison: larger households dry more laundry, but they also own different machines and different housing, and RECS holds none of that constant. The rows cover every dryer in use, not new certified ones, and EIA puts only ${pct(shareElectric)} of dryer-owning homes on an electric machine — the gas and propane dryers still draw electricity for the drum and controls, pulling the average down.`,
        ],
      },
      sourceIndexes: [2, 3],
    },
    {
      id: "the-machine",
      heading: "Vented or ventless: what the machine is worth once the load count is settled",
      paragraphs: [
        "The certified list does separate machines, but by category more than by model: the whole span of full-size vented electric listings is narrower than the gap between that category and a ventless one.",
      ],
      table: {
        caption:
          "ENERGY STAR certified clothes dryers listed for the United States, counted September 20, 2026",
        headers: ["Product type", "Models listed", "kWh a year: lowest, middle, highest"],
        rows: PF_TYPE_ROWS.map((row) => [
          row.type,
          num(row.models, 0),
          row.kwh.map((v) => num(v, 0)).join(" · "),
        ]),
        notes: [
          `The vent is doing most of the work there: a vented dryer heats air, passes it through the clothes and pushes it out of the building, while a ventless one condenses the moisture out and keeps the heat. Two compact vented categories list three models each and are too small to summarize.`,
          `Gas listings are left out on purpose. EPA publishes their annual figure in kilowatt-hours too, but states that it is multi-source equivalent energy rather than electricity, so it cannot be priced at an electricity rate. The first guide below handles that comparison in the units the two fuels are sold in.`,
          `None of this is a buying case. A ventless machine needs a drain or a tank to empty and costs more to buy, so the ${money(base.comparison?.annualSavings ?? 0)} a year above is one term in that decision rather than the decision. Setting it against a written quote is the second guide below.`,
        ],
      },
      links: [
        {
          href: "/guides/gas-vs-electric-dryer-cost",
          label: "Set a gas dryer against an electric one in a common unit",
        },
        {
          href: "/guides/appliance-repair-vs-replace",
          label: "Compare a repair quote with a complete replacement cost",
        },
      ],
      sourceIndexes: [1],
    },
    {
      id: "what-this-does-not-tell-you",
      heading: "What this figure does not tell you",
      paragraphs: [
        `It is not your dryer. EIA finds ${pct(shareWithDryer)} of U.S. homes have one, and that most of those machines are not new — the largest age band is five to nine years — while the Product Finder lists only models certified and on sale now. An uncertified dryer uses more than ${VENTED_ELECTRIC_ANNUAL_KWH} kilowatt-hours at the same load count, and by how much is published nowhere this guide could reach.`,
        "It is not the whole laundry either. Two ENERGY STAR points bear on the dryer's share: a certified washer gets significantly more water out of the clothes in its final spin, and what the washer leaves in is what the dryer drives off; and drying one towel for thirty minutes costs about as much as a full load over the same time.",
        "And it is not a measurement. The one route to a number about your own machine is metering it: read your electricity meter before and after a counted set of loads, with as little else running as you can manage, and divide. Any meter has to match the supply — EPA's own listing splits electric dryers into 120-volt and 240-volt types — so follow its manufacturer's instructions or ask an electrician. Short of that, the published figure and your own load count are what the calculator prices.",
      ],
      links: [
        {
          href: "/guides/energyguide-appliance-cost",
          label: "Turn an appliance's annual kWh into your own electricity cost",
        },
        {
          href: "/guides/electricity-rates-by-state-2026",
          label: "Find and interpret the rate on your own electricity bill",
        },
      ],
      sourceIndexes: [1, 3, 4],
    },
    {
      id: "run-your-own",
      heading: "Run your own dryer through it",
      paragraphs: [
        `Two routes in. If your model is on the Product Finder, take its published annual kilowatt-hours, scale them to your own loads — divide by ${ES_CYCLES_PER_YEAR}, multiply by your count — and enter that as annual kilowatt-hours. If it is not listed, use watts and hours: your own cycle length, and an average power figure you can defend. The first table shows one way to reach that figure.`,
        "Then put your own rate in the cents-per-kilowatt-hour field, from your bill rather than a national average, and use the alternative-consumption field to set a second machine against the first. What comes out is one appliance's electricity — the part of this that can be calculated honestly.",
      ],
      links: [
        {
          href: "/tools/appliance-electricity-cost#calculator",
          label: "Cost my dryer at my own rate",
        },
      ],
    },
  ],
  sources: [
    {
      title: "ENERGY STAR: Clothes Dryers Key Product Criteria",
      url: "https://www.energystar.gov/products/clothes_dryers/key_product_criteria",
      context: `Used for the Combined Energy Factor definition and units, the standard-size threshold of ${num(ES_CEF_ELECTRIC_STANDARD, 2)} lbs/kWh, the ${num(ES_TEST_LOAD_STANDARD_LB, 2)}-pound standard and ${ES_TEST_LOAD_COMPACT_LB}-pound compact test loads, and the ${ES_MAX_TEST_CYCLE_MINUTES}-minute maximum cycle. The gas threshold there is not used, and no compact threshold is converted. Checked September 20, 2026.`,
    },
    {
      title: "ENERGY STAR: Product Finder, certified residential clothes dryers",
      url: "https://www.energystar.gov/productfinder/product/certified-clothes-dryers/results",
      context: `Used for the per-model annual energy use and test cycle time, ENERGY STAR's statement that the annual figure assumes ${ES_CYCLES_PER_YEAR} cycles and does not reflect actual cycle times, and the counts and ranges by product type across the ${PF_US_MODELS} models listed for the United States that day. Gas listings were read and deliberately excluded: their figure is multi-source equivalent energy, not electricity. Checked September 20, 2026.`,
    },
    {
      title: "EIA: Electric Power Monthly, Table 5.6.A",
      url: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a",
      context: `Used for the U.S. residential average of ${cents(US_ELECTRIC_CENTS)} per kilowatt-hour in June 2026 and ${cents(US_ELECTRIC_CENTS_YEAR_EARLIER)} in June 2025, which EIA marks as preliminary estimates from a cutoff model sample. No state figure and no other sector column is used. Checked September 20, 2026.`,
    },
    {
      title: "EIA: Residential Energy Consumption Survey 2020, consumption and expenditures",
      url: "https://www.eia.gov/consumption/residential/data/2020/index.php?view=consumption",
      context: `Used for Table CE5.3a, clothes dryer electricity of ${RECS_DRYER_KWH_ALL_HOMES} kilowatthours a year per household using the end use and by household size, with EIA's own relative standard errors; and Table HC3.1, the ${num(RECS_HOMES_WITH_DRYER_M, 2)} million homes with a dryer out of ${num(RECS_HOMES_TOTAL_M, 2)} million, the fuel split, the age bands and the loads-per-week bands. Released June 2023, revised March 2024. No regional, income or housing-type row is used; the 2024 survey's consumption tables are due spring 2027. Checked September 20, 2026.`,
    },
    {
      title: "ENERGY STAR: Clothes Dryers",
      url: "https://www.energystar.gov/products/clothes_dryers",
      context:
        "Used for two buying-guidance points: that a certified clothes washer gets significantly more water out of the clothes in its final spin, and that drying one towel for thirty minutes costs about as much as a full load. The lifetime-savings figure, the share of homes quoted there, the rebate finder and the heat pump guidance are not used. Checked September 20, 2026.",
    },
    {
      title: "FTC: How To Use the EnergyGuide Label To Shop for Home Appliances",
      url: "https://consumer.ftc.gov/articles/how-use-energyguide-label-shop-home-appliances",
      context:
        "Used only for the list of products that carry an EnergyGuide label, which names clothes washers and no dryer of any fuel. The page carries an August 2022 date; 16 CFR Part 305, the rule itself, was not read. FTC's statement about what a label's operating cost means is not used, because no dryer has one. Checked September 20, 2026.",
    },
  ],
};
