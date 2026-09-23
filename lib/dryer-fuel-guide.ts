import type { Guide } from "./guides";
import { electricityDefault } from "./defaults";
import { calculateElectricity } from "./calculations/electricity";

// Published constants, each taken from the primary source cited in the guide's sources block and
// fetched on 20 September 2026. Nothing below is remembered or copied from a secondary article.
// EIA, Electric Power Monthly Table 5.6.A: U.S. total residential average, June 2026.
export const US_ELECTRIC_CENTS = 18.34;
// EIA, Natural Gas Prices: U.S. residential average, annual 2025, dollars per thousand cubic feet.
export const US_GAS_DOLLARS_PER_MCF = 15.34;
// EIA, Energy conversion calculators. The Btu per cubic foot is EIA's own 2026 estimate for gas
// delivered to U.S. consumers, not a measurement of any particular supply.
export const BTU_PER_KWH = 3412;
export const BTU_PER_CUBIC_FOOT = 1036;
export const BTU_PER_THERM = 100000;
// ENERGY STAR, Clothes Dryers Key Product Criteria: certification thresholds and test load.
export const ES_TEST_LOAD_LB = 8.45;
export const ES_CEF_ELECTRIC_STANDARD = 3.93;
export const ES_CEF_VENTED_GAS = 3.48;
export const ES_MAX_TEST_CYCLE_MINUTES = 80;
// ENERGY STAR, Clothes Dryers: heat pump models use "around 70% less energy than a conventional
// clothes dryers". ENERGY STAR does not define "conventional" as a specific efficiency figure, so
// applying the reduction to the threshold dryer below is this guide's arithmetic, not theirs.
export const ES_HEAT_PUMP_REDUCTION = 0.7;

// Fictional. Not a measured household habit and not an average of anything.
export const DRYER_LOADS_PER_WEEK = 4;
const loadsPerYear = DRYER_LOADS_PER_WEEK * 52;

// Derived from the two ENERGY STAR figures above: the least efficient standard-size electric dryer
// that could still carry the label uses this much electricity for one test load.
const kwhPerLoad = ES_TEST_LOAD_LB / ES_CEF_ELECTRIC_STANDARD;
const conventionalAnnualKwh = kwhPerLoad * loadsPerYear;
const heatPumpAnnualKwh = conventionalAnnualKwh * (1 - ES_HEAT_PUMP_REDUCTION);

const thermsPerMcf = (1000 * BTU_PER_CUBIC_FOOT) / BTU_PER_THERM;
const gasDollarsPerTherm = US_GAS_DOLLARS_PER_MCF / thermsPerMcf;
const kwhPerMillionBtu = 1_000_000 / BTU_PER_KWH;
const electricPerMillionBtu = (US_ELECTRIC_CENTS / 100) * kwhPerMillionBtu;
const gasPerMillionBtu = US_GAS_DOLLARS_PER_MCF / ((1000 * BTU_PER_CUBIC_FOOT) / 1_000_000);
const priceRatio = electricPerMillionBtu / gasPerMillionBtu;

export const dryerFuelInput = {
  ...electricityDefault,
  rate: US_ELECTRIC_CENTS,
  rateSource: "state" as const,
  state: "US",
  appliances: [
    {
      ...electricityDefault.appliances[0],
      name: "Electric clothes dryer",
      mode: "annual" as const,
      annualKwh: conventionalAnnualKwh,
      quantity: 1,
    },
  ],
  alternativeAnnualKwh: heatPumpAnnualKwh,
};

// EIA, Electric Power Monthly Table 5.6.A, June 2026 residential averages. These are rate values,
// not state comparisons: the gas price is held at the national figure throughout, and state gas
// prices differ from it.
export const dryerRateScenarios = [14.91, US_ELECTRIC_CENTS, 29.61, 34.74, 52.72] as const;
export const WASHINGTON_GAS_DOLLARS_PER_MCF = 17.62;

const base = calculateElectricity(dryerFuelInput);
const costPerLoad = base.annualCost / loadsPerYear;
const heatPumpCostPerLoad = (base.comparison?.alternative ?? 0) / loadsPerYear;
const breakEvenTherms = costPerLoad / gasDollarsPerTherm;
const heatPumpBreakEvenTherms = heatPumpCostPerLoad / gasDollarsPerTherm;
const machineFactor = breakEvenTherms / heatPumpBreakEvenTherms;

const rateRows = dryerRateScenarios.map((rate) => {
  const result = calculateElectricity({ ...dryerFuelInput, rate });
  const perLoad = result.annualCost / loadsPerYear;
  const alternativePerLoad = (result.comparison?.alternative ?? 0) / loadsPerYear;
  return {
    rate,
    perLoad,
    therms: perLoad / gasDollarsPerTherm,
    alternativePerLoad,
    alternativeTherms: alternativePerLoad / gasDollarsPerTherm,
  };
});
const rateFactor = rateRows[rateRows.length - 1].therms / rateRows[0].therms;
const paybackYearsPerHundred = 100 / (base.comparison?.annualSavings ?? 1);

const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
// Per-load amounts sit fractions of a cent apart, so they print to four places. Headings and round
// prose amounts print without cents, as the other guides' headings do.
const fine = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  }).format(n);
const whole = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
const num = (n: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
const cents = (n: number) => `${num(n)}¢`;
const pct = (n: number | null) =>
  n === null
    ? "Not calculated"
    : `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(n)}%`;

export const dryerFuelGuide: Guide = {
  slug: "gas-vs-electric-dryer-cost",
  tool: "electricity",
  title: "Gas vs Electric Dryer: Which Costs Less to Run?",
  heading: "Is a gas dryer actually cheaper to run than an electric one?",
  description:
    "Is a gas dryer cheaper to run than electric? See the electricity cost per load at U.S. average prices, and how little gas a gas dryer must burn to beat it.",
  intro:
    "This guide puts electricity and natural gas on one price scale, prices an electric dryer with the calculator, and turns the gas side into one threshold: the therms per load a gas dryer must stay under to cost less.",
  quickAnswer: [
    `At U.S. average residential prices, the same energy cost ${num(priceRatio, 2)} times as much from electricity as from natural gas: ${money(electricPerMillionBtu)} against ${money(gasPerMillionBtu)} per million Btu.`,
    `That does not make every gas dryer cheaper to run, because no dryer's energy use per load is published. Against an electric dryer at ENERGY STAR's minimum efficiency and ${cents(US_ELECTRIC_CENTS)} per kWh, a gas dryer must burn less than ${num(breakEvenTherms, 4)} therms a load to cost less; against a heat pump dryer, less than ${num(heatPumpBreakEvenTherms, 4)}.`,
    "Running cost is only part of the choice: a gas dryer needs a gas line and a vent, a conventional electric dryer a dedicated circuit and a vent, and a heat pump dryer a circuit and a drain. Get that work quoted before you choose.",
  ],
  cta: "Price my dryer's electricity",
  ctaNote:
    "Bring the rate from your own electricity bill in cents per kilowatt-hour, and your dryer's annual kilowatt-hours if you have them. The calculator prices electricity; it has no input for gas.",
  published: "2026-09-23",
  reviewed: "2026-09-20",
  author: "RealCostTools",
  showDefaultExample: false,
  image: {
    src: "/images/guides/gas-vs-electric-dryer-cost.webp",
    alt: "Two front-loading clothes dryers side by side in a laundry room, a blue flame symbol above the left one and a green lightning bolt above the right, with a calculator and a printed sheet on a table in front.",
    caption:
      "Gas on the left, electricity on the right: two fuels sold in different units. Any figures printed in the illustration are decorative and differ from this guide's worked example.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "different-units",
      heading: "Gas and electricity are not sold in the same unit",
      paragraphs: [
        "By RealCostTools. Sources checked September 20, 2026. For households in the United States. All amounts are U.S. dollars, electricity rates are in cents per kilowatt-hour, and natural gas prices are in dollars per thousand cubic feet unless stated otherwise.",
        "Your electricity bill prices energy per kilowatt-hour. Your gas bill prices it per therm or per hundred cubic feet, and the national series per thousand cubic feet. None of those can be set against another until it is converted, and neither machine converts them for you.",
        `Put on one scale — dollars per million British thermal units — the gap is large: electricity costs about ${num(priceRatio, 2)} times as much per unit of energy as natural gas. The ratio cannot finish the calculation, though, because the figure it multiplies — the energy each dryer consumes for a load — is published for neither machine.`,
        `So this guide ends in a threshold rather than a winner: on the fictional figures below, the ${num(breakEvenTherms, 4)} therms per load a gas dryer must stay under to beat a specific electric dryer at a specific rate. It moves further when the electric machine changes than when the fuel price does.`,
      ],
      links: [
        {
          href: "/about",
          label: "About RealCostTools and how the calculations are checked",
        },
      ],
    },
    {
      id: "what-to-collect",
      heading: "What to collect before you can answer this",
      paragraphs: [
        "Five come off documents you already have. The sixth is an installation quote, which can be the largest single number in the comparison.",
      ],
      checklist: [
        "Your electricity rate in cents per kilowatt-hour, from your own bill rather than a national average.",
        "Your gas rate from your own bill, in the unit it is printed in: therms, hundred cubic feet (ccf) or thousand cubic feet (Mcf).",
        "Whether a gas line already reaches the laundry space, and whether it is capped or would have to be run.",
        "Whether a vent already reaches an exterior wall. A gas dryer needs one; a heat pump dryer does not.",
        "A written quote for the work your preferred machine would need: gas line, vent, circuit or drain.",
        "How many loads a week you actually dry, counted across a normal month.",
      ],
    },
    {
      id: "not-on-the-label",
      heading: "The comparison is not printed on either machine",
      paragraphs: [
        "The yellow EnergyGuide label is the obvious place to look. On a refrigerator or a dishwasher it answers the question outright, printing an estimated yearly operating cost — an estimate, FTC says, based on typical use and a national average energy price rather than on what you will actually pay. Clothes dryers do not carry one at all.",
        "The Federal Trade Commission publishes the list of products its Energy Labeling Rule covers: boilers, ceiling fans, central air conditioners, clothes washers, dishwashers, freezers, furnaces, heat pumps, pool heaters, refrigerators, televisions, water heaters, and room and portable air conditioners. Clothes washers are on it; the dryer sold beside them is not. FTC's separate guidance for manufacturers shows the same omission, setting an annual reporting deadline for clothes washers and none for dryers.",
        "What does exist is the Combined Energy Factor, an efficiency ratio ENERGY STAR publishes for certified dryers. It is not a cost, and the table says why it cannot become one.",
      ],
      table: {
        caption:
          "What the Combined Energy Factor states about a clothes dryer, and what it does not",
        headers: ["Figure", "What it states", "What it does not state"],
        rows: [
          [
            `Vented gas: ${num(ES_CEF_VENTED_GAS, 2)} lbs/kWh`,
            "ENERGY STAR's minimum for a certified vented gas dryer, as pounds of clothes per kilowatt-hour.",
            "Not therms. The denominator is one blended energy figure, so it cannot be separated back into the gas and the electricity a gas dryer uses.",
          ],
          [
            `Standard electric: ${num(ES_CEF_ELECTRIC_STANDARD, 2)} lbs/kWh`,
            "ENERGY STAR's minimum for a certified vented or ventless electric dryer of 4.4 cubic feet or more. Every energy unit here is electricity.",
            "Not a typical dryer's consumption: it is the least efficient machine that can still carry the label, and an uncertified dryer uses more.",
          ],
        ],
        notes: [
          `Both ratios are measured against a ${num(ES_TEST_LOAD_LB, 2)}-pound test load on a cycle of at most ${ES_MAX_TEST_CYCLE_MINUTES} minutes, which is not your laundry: a heavier or wetter load uses more.`,
          "ENERGY STAR states the ratio as the test load divided by machine energy use across operating and standby cycles. How the Department of Energy test procedure folds a gas dryer's gas consumption into that denominator could not be checked here: the eCFR copy is behind a bot check this site does not complete. No therm figure below derives from the gas ratio.",
        ],
      },
      sourceIndexes: [4, 5, 6, 7],
    },
    {
      id: "common-unit",
      heading: "Put both fuels on one scale: dollars per million Btu",
      paragraphs: [
        `A kilowatt-hour and a cubic foot of gas are both quantities of energy, and EIA publishes the conversion for each. One kilowatt-hour is ${num(BTU_PER_KWH, 0)} British thermal units, a standard factor. One cubic foot of natural gas carried ${num(BTU_PER_CUBIC_FOOT, 0)} Btu on the U.S. average for gas delivered to consumers, which EIA marks as a 2026 estimate rather than a measurement of your supply. A therm is ${num(BTU_PER_THERM, 0)} Btu by definition. Those three facts turn two incomparable bills into one number each.`,
      ],
      table: {
        caption:
          "U.S. residential average prices converted to one scale, at EIA's own conversion factors",
        headers: ["Fuel", "Published price", "Conversion", "Price per million Btu"],
        rows: [
          [
            "Electricity",
            `${cents(US_ELECTRIC_CENTS)} per kWh, June 2026`,
            `1 kWh = ${num(BTU_PER_KWH, 0)} Btu, so a million Btu is ${num(kwhPerMillionBtu, 2)} kWh`,
            money(electricPerMillionBtu),
          ],
          [
            "Natural gas",
            `${money(US_GAS_DOLLARS_PER_MCF)} per thousand cubic feet, annual 2025`,
            `1,000 cubic feet = ${num(1000 * BTU_PER_CUBIC_FOOT, 0)} Btu = ${num(thermsPerMcf, 2)} therms`,
            money(gasPerMillionBtu),
          ],
        ],
        notes: [
          `Per therm the gas figure is ${money(US_GAS_DOLLARS_PER_MCF)} ÷ ${num(thermsPerMcf, 2)} = ${fine(gasDollarsPerTherm)}. Per million Btu, electricity costs ${money(electricPerMillionBtu)} ÷ ${money(gasPerMillionBtu)} = ${num(priceRatio, 2)} times as much as gas.`,
          "The two rows cover different periods, deliberately. EIA's monthly residential gas price ran from $13.96 per thousand cubic feet in January 2026 to $24.09 in June 2026, because the same fixed charges are divided by a much smaller summer volume. A dryer runs all year, so the annual figure is the honest one; the electricity figure is EIA's most recent month.",
          "Both average every residential customer in the country, fixed charges included. Neither is the marginal price of one more unit, which is what a dryer actually moves.",
        ],
      },
      sourceIndexes: [0, 1, 2, 3],
    },
    {
      id: "worked-example",
      heading: `Worked example: ${fine(costPerLoad)} of electricity a load, and a ${num(breakEvenTherms, 4)}-therm ceiling for gas`,
      paragraphs: [
        "Every input is fictional except the two fuel prices and the certification figures, which are cited below. This is not a typical household's laundry, not a measurement of any dryer, and not a national average of anything.",
        `Assume an electric dryer sitting exactly on ENERGY STAR's standard-size line: ${num(ES_TEST_LOAD_LB, 2)} pounds ÷ ${num(ES_CEF_ELECTRIC_STANDARD, 2)} pounds per kilowatt-hour = ${num(kwhPerLoad, 4)} kWh for one test load. Assume ${DRYER_LOADS_PER_WEEK} loads a week — a fictional habit, not a measured one — which is ${num(loadsPerYear, 0)} loads a year, priced at the U.S. residential average of ${cents(US_ELECTRIC_CENTS)} per kilowatt-hour.`,
        "Excluded: the purchase price of either machine, installation, the washer, water, detergent, maintenance, repairs, any difference in how long the machines last, and the standby draw of a gas dryer's electronics. These are one year's dollars repeated and undiscounted: future amounts are added at their stated value without adjusting for the time value of money.",
      ],
      table: {
        caption: `Fictional electric dryer at the ENERGY STAR certification threshold: ${num(loadsPerYear, 0)} loads a year at ${cents(US_ELECTRIC_CENTS)}/kWh`,
        headers: ["Item", "Amount"],
        rows: [
          [
            `Electricity per load: ${num(ES_TEST_LOAD_LB, 2)} lbs ÷ ${num(ES_CEF_ELECTRIC_STANDARD, 2)} lbs per kWh`,
            `${num(kwhPerLoad, 4)} kWh`,
          ],
          [
            `Electricity a year: ${num(kwhPerLoad, 4)} kWh × ${num(loadsPerYear, 0)} loads`,
            `${num(base.annualKwh, 2)} kWh`,
          ],
          ["Electricity cost a year", money(base.annualCost)],
          ["Electricity cost a month", money(base.monthlyCost)],
          ["Electricity cost per load", fine(costPerLoad)],
          [
            `Natural gas per therm: ${money(US_GAS_DOLLARS_PER_MCF)} ÷ ${num(thermsPerMcf, 2)}`,
            fine(gasDollarsPerTherm),
          ],
          [
            "Therms a gas dryer may burn per load and still cost the same",
            `${num(breakEvenTherms, 4)} therms`,
          ],
        ],
        notes: [
          `The last row is the entire gas side of this guide, and it is a division rather than a claim: ${fine(costPerLoad)} ÷ ${fine(gasDollarsPerTherm)} = ${num(breakEvenTherms, 4)} therms. Below it gas costs less per load; above it, more.`,
          `Read another way, the electric dryer used ${num(kwhPerLoad, 4)} kWh, or ${num(kwhPerLoad * BTU_PER_KWH, 0)} Btu; the gas machine may burn ${num(priceRatio, 2)} times as much energy and still break even. Whether a real one stays under that ceiling is not calculated here — measure it from your own gas meter across a counted number of loads.`,
        ],
      },
      sourceIndexes: [0, 1, 3, 6],
    },
    {
      id: "heat-pump-threshold",
      heading: "Changing the electric machine moves the threshold further than the fuel price does",
      paragraphs: [
        "Everything above set a gas dryer against a conventional electric one. There is a third machine in the shop, and it is also electric.",
        `ENERGY STAR says heat pump dryers use around ${num(ES_HEAT_PUMP_REDUCTION * 100, 0)} percent less energy than a conventional clothes dryer: they move heat rather than generating it, recovering it from the air in a closed loop instead of pushing it out through a vent. Applying that reduction to the worked example's dryer gives the comparison below. ENERGY STAR defines no particular efficiency figure as conventional, so that application is this guide's arithmetic, not theirs.`,
      ],
      table: {
        caption: `The same fictional ${num(loadsPerYear, 0)} loads a year at ${cents(US_ELECTRIC_CENTS)}/kWh, with ENERGY STAR's ${num(ES_HEAT_PUMP_REDUCTION * 100, 0)} percent reduction applied`,
        headers: [
          "Electric machine",
          "Electricity a year",
          "Cost a year",
          "Cost per load",
          "Therms a gas dryer must stay under",
        ],
        rows: [
          [
            "At the certification threshold",
            `${num(base.annualKwh, 2)} kWh`,
            money(base.annualCost),
            fine(costPerLoad),
            `${num(breakEvenTherms, 4)} therms`,
          ],
          [
            `Heat pump, ${num(ES_HEAT_PUMP_REDUCTION * 100, 0)} percent less energy`,
            `${num(heatPumpAnnualKwh, 2)} kWh`,
            money(base.comparison?.alternative ?? 0),
            fine(heatPumpCostPerLoad),
            `${num(heatPumpBreakEvenTherms, 4)} therms`,
          ],
        ],
        notes: [
          `The calculator puts the distance between the two electric machines at ${money(base.comparison?.annualSavings ?? 0)} a year, ${money(base.comparison?.monthlySavings ?? 0)} a month, or ${pct(base.comparison?.percent ?? null)} of the electricity cost.`,
          `The threshold falls from ${num(breakEvenTherms, 4)} therms a load to ${num(heatPumpBreakEvenTherms, 4)} — choosing the heat pump makes the gas dryer's job ${num(machineFactor, 2)} times harder, with no gas line, no permit and no burner.`,
          "It does need a drain or a tank to empty, and it costs more to buy, which appears in no figure here.",
        ],
      },
      sourceIndexes: [7],
    },
    {
      id: "your-own-rate",
      heading: "What your own electricity rate does to the threshold",
      paragraphs: [
        "The prices above are national averages, and residential electricity rates are nowhere near uniform. The table holds the gas price at the national annual figure and changes only the rate, so one variable does all the work.",
      ],
      table: {
        caption: `Therms a gas dryer must stay under, at five electricity rates and a held gas price of ${fine(gasDollarsPerTherm)} per therm`,
        headers: [
          "Electricity rate",
          "Cost per load, threshold dryer",
          "Therms to beat it",
          "Cost per load, heat pump",
          "Therms to beat that",
        ],
        rows: rateRows.map((row) => [
          `${cents(row.rate)} per kWh`,
          fine(row.perLoad),
          `${num(row.therms, 4)} therms`,
          fine(row.alternativePerLoad),
          `${num(row.alternativeTherms, 4)} therms`,
        ]),
        notes: [
          `These rows are not a comparison of states. The rate values are real — EIA's June 2026 residential averages for Washington, the United States, Massachusetts, California and Hawaii — but state gas prices differ too. Washington's was ${money(WASHINGTON_GAS_DOLLARS_PER_MCF)} per thousand cubic feet in 2025 against ${money(US_GAS_DOLLARS_PER_MCF)} nationally, so a Washington comparison needs both columns changed.`,
          `Across that span the threshold moves from ${num(rateRows[0].therms, 4)} therms a load to ${num(rateRows[rateRows.length - 1].therms, 4)}, a factor of ${num(rateFactor, 2)}. Swapping in a heat pump at the national rate moved it by ${num(machineFactor, 2)}. The machine is worth nearly as much as the whole range of American residential electricity prices.`,
          "What the rate never changes is which fuel is cheaper per unit of energy: that ratio is fixed by the two prices. What it changes is how much room a gas dryer has to waste energy and still come out ahead.",
        ],
      },
      sourceIndexes: [0, 1],
    },
    {
      id: "what-this-does-not-price",
      heading: "Gas dryer installation and the other one-time costs this does not calculate",
      paragraphs: [
        "Running cost is the computable part. Installation decides most of these choices and appears in no figure above. A gas dryer needs a gas line and a vent; a conventional electric dryer a dedicated circuit and a vent; a heat pump dryer a circuit and a drain. Which of those your building already has is the largest term in the comparison, and it belongs to your address rather than to the fuel.",
        `Get the work quoted in writing, then divide. On the figures above the heat pump saves ${money(base.comparison?.annualSavings ?? 0)} a year, so every ${whole(100)} of extra upfront cost takes about ${num(paybackYearsPerHundred, 1)} years to return. Do that division with your own quote. Simple payback omits financing, repairs, a moving fuel price and the timing of the money, and it is the wrong instrument entirely if the machine you have still works.`,
        "Three things sit outside it. The calculator prices no gas: it takes watts or annual kilowatt-hours and a rate in cents per kilowatt-hour, with no therm or ccf input. No real dryer's consumption is stated, because the electric figure here is a certification threshold rather than a measurement — what a certified dryer is actually listed as using, and what that becomes at your own load count, is the companion guide below. And nothing here settles venting rules, gas fitting, permits or carbon monoxide safety, which belong to a licensed installer and your local code.",
      ],
      links: [
        {
          href: "/guides/clothes-dryer-electricity-cost",
          label: "How much electricity a clothes dryer actually uses, and at how many loads",
        },
        {
          href: "/guides/appliance-repair-vs-replace",
          label: "How to compare complete prices and use payback carefully",
        },
        {
          href: "/guides/energyguide-appliance-cost",
          label: "Turn an appliance's annual kWh into your own electricity cost",
        },
        {
          href: "/guides/electricity-rates-by-state-2026",
          label: "How far residential electricity rates move between states",
        },
      ],
    },
    {
      id: "run-your-own",
      heading: "Run your own dryer through it",
      paragraphs: [
        "Enter your own rate from your bill, then your dryer's annual kilowatt-hours if you have them, or watts and hours if you do not. The alternative-consumption field sets a second machine against the first, which is how the two electric rows were produced.",
        `Then divide the per-load cost it gives you by your own gas rate per therm, and you have your own threshold instead of this guide's ${num(breakEvenTherms, 4)}. If a gas dryer would have to run cleaner than that to win, the fuel is not the thing to change.`,
      ],
      links: [
        {
          href: "/tools/appliance-electricity-cost#calculator",
          label: "Price my dryer's electricity",
        },
      ],
    },
  ],
  sources: [
    {
      title: "EIA: Electric Power Monthly, Table 5.6.A",
      url: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a",
      context: `Used for the U.S. residential average of ${cents(US_ELECTRIC_CENTS)} per kilowatt-hour in June 2026 and the five rate values in the sensitivity table, which EIA marks as preliminary estimates from a cutoff model sample. The commercial, industrial, transportation and all-sector columns are not used. Checked September 20, 2026.`,
    },
    {
      title: "EIA: Natural Gas Prices, annual",
      url: "https://www.eia.gov/dnav/ng/ng_pri_sum_dcu_nus_a.htm",
      context: `Used for the U.S. residential price of ${money(US_GAS_DOLLARS_PER_MCF)} per thousand cubic feet in 2025 and Washington's ${money(WASHINGTON_GAS_DOLLARS_PER_MCF)}. It averages residential customers including the fixed charges on their bills, so it is not a marginal rate. No other state's figure and no other series are used. Checked September 20, 2026.`,
    },
    {
      title: "EIA: Natural Gas Prices, monthly",
      url: "https://www.eia.gov/dnav/ng/ng_pri_sum_dcu_nus_m.htm",
      context:
        "Used only for the seasonal swing in the residential series, $13.96 per thousand cubic feet in January 2026 against $24.09 in June 2026, which is why the annual figure prices the comparison. No monthly value enters any calculation. Checked September 20, 2026.",
    },
    {
      title: "EIA: Energy conversion calculators",
      url: "https://www.eia.gov/energyexplained/units-and-calculators/energy-conversion-calculators.php",
      context: `Used for three conversions: a kilowatt-hour is ${num(BTU_PER_KWH, 0)} Btu as a standard factor, a cubic foot of natural gas is ${num(BTU_PER_CUBIC_FOOT, 0)} Btu on EIA's 2026 estimate for gas delivered to U.S. consumers, and a therm is ${num(BTU_PER_THERM, 0)} Btu. The cubic-foot figure is a national average, not the heat content of any particular supply. Checked September 20, 2026.`,
    },
    {
      title: "FTC: How To Use the EnergyGuide Label To Shop for Home Appliances",
      url: "https://consumer.ftc.gov/articles/how-use-energyguide-label-shop-home-appliances",
      context:
        "Used for the list of products that carry EnergyGuide labels, on which clothes dryers do not appear, and for FTC's statement that the label's operating cost is an estimate based on typical use and a national average energy price rather than what you will pay. The page carries an August 2022 date. Checked September 20, 2026.",
    },
    {
      title: "FTC: EnergyGuide Labeling FAQs for Appliance Manufacturers",
      url: "https://www.ftc.gov/business-guidance/resources/energyguide-labeling-faqs-appliance-manufacturers",
      context:
        "Used only to corroborate that omission from the rule-facing side: the covered-product list and the annual reporting deadlines both include clothes washers and neither mentions dryers. The page carries a May 2013 date, so it is a second reading rather than current rule text; 16 CFR Part 305 was not read. Checked September 20, 2026.",
    },
    {
      title: "ENERGY STAR: Clothes Dryers Key Product Criteria",
      url: "https://www.energystar.gov/products/clothes_dryers/key_product_criteria",
      context: `Used for the Combined Energy Factor thresholds of ${num(ES_CEF_VENTED_GAS, 2)} lbs/kWh for vented gas and ${num(ES_CEF_ELECTRIC_STANDARD, 2)} for standard electric, the ${num(ES_TEST_LOAD_LB, 2)}-pound test load, the ${ES_MAX_TEST_CYCLE_MINUTES}-minute maximum cycle and the ratio's definition. Only the electric threshold is converted into kilowatt-hours; the gas threshold is reported and deliberately not converted. The compact thresholds are not used. Checked September 20, 2026.`,
    },
    {
      title: "ENERGY STAR: Clothes Dryers",
      url: "https://www.energystar.gov/products/clothes_dryers",
      context: `Used for the statement that heat pump dryers use around ${num(ES_HEAT_PUMP_REDUCTION * 100, 0)} percent less energy than a conventional clothes dryer, for the closed-loop description, and for the venting and drainage consequences. ENERGY STAR defines no particular efficiency figure as conventional, so applying the reduction to the threshold dryer is this guide's arithmetic. The lifetime savings figure and the model finder are not used. Checked September 20, 2026.`,
    },
  ],
};
