import type { Guide } from "./guides";
import { wholeCents } from "./format";
import { D } from "./calculations/shared";
import {
  btuPerKwh,
  btuPerTherm,
  byRate,
  cents,
  costOf,
  dryerByHousehold,
  dryers,
  energyPeriod,
  energyStarChecked,
  number,
  perTherm,
  recs,
  states,
  us,
  usRate,
  usd,
  type StatePrice,
} from "./energy-guide-data";

// Energy per load. ENERGY STAR lists a yearly figure for 283 loads; a gas dryer's figure counts gas
// and electricity together, with gas converted at 3,412 Btu per kWh (DOE test procedure, 10 CFR
// 430 Subpart B Appendix D2, section 4.4). Pricing all of it as gas gives the least it can cost.
export const ventedKwhPerLoad = new D(dryers.vented.kwh).div(dryers.loads).toNumber();
export const ventlessKwhPerLoad = new D(dryers.ventless.kwh).div(dryers.loads).toNumber();
export const gasThermsPerLoad = new D(dryers.gas.kwh)
  .div(dryers.loads)
  .mul(btuPerKwh)
  .div(btuPerTherm)
  .toNumber();
export const usTherm = perTherm(us.gas);

export const loadCost = (kwhPerLoad: number, rate: number) =>
  new D(kwhPerLoad).mul(rate).div(100).toNumber();
export const gasLoadCost = (therm: number) => new D(gasThermsPerLoad).mul(therm).toNumber();
/** If a share of a gas dryer's energy is electricity for the motor instead of gas. */
export const gasLoadWithMotor = (electricShare: number, therm: number, rate: number) =>
  new D(gasLoadCost(therm))
    .mul(1 - electricShare)
    .plus(new D(dryers.gas.kwh).div(dryers.loads).mul(electricShare).mul(rate).div(100))
    .toNumber();

export const vented = {
  load: loadCost(ventedKwhPerLoad, usRate),
  year: costOf(dryers.vented.kwh, usRate).annualCost,
  month: costOf(dryers.vented.kwh, usRate).monthlyCost,
  hour: loadCost(ventedKwhPerLoad, usRate) / (dryers.vented.minutes / 60),
};
export const ventless = {
  load: loadCost(ventlessKwhPerLoad, usRate),
  year: costOf(dryers.ventless.kwh, usRate).annualCost,
};
export const gas = {
  load: gasLoadCost(usTherm),
  loadWithMotor: gasLoadWithMotor(0.1, usTherm, usRate),
  year: new D(gasThermsPerLoad).mul(dryers.loads).mul(usTherm).toNumber(),
};
export const yearlyGap = vented.year - gas.year;

export const stateRow = (s: StatePrice) => ({
  state: s.state,
  rate: s.current,
  vented: loadCost(ventedKwhPerLoad, s.current),
  ventless: loadCost(ventlessKwhPerLoad, s.current),
  therm: perTherm(s.gas),
  gas: gasLoadCost(perTherm(s.gas)),
});
export const stateRows = states.map(stateRow);
/** States where a ventless electric dryer's energy costs less than a gas dryer's gas. */
export const ventlessBeatsGas = stateRows.filter((r) => r.ventless < r.gas);
const cheapest = byRate[0];
const dearest = byRate[byRate.length - 1];
const watts = Math.round((ventedKwhPerLoad / (dryers.vented.minutes / 60)) * 10) * 100;

export const loadsPerWeek = [2, 4, 6, 8, 10];
export const weeklyRow = (loads: number) => {
  const year = loads * 52;
  return {
    loads,
    vented: ventedKwhPerLoad * year * (usRate / 100),
    ventless: ventlessKwhPerLoad * year * (usRate / 100),
    gas: gas.load * year,
  };
};

export const dryerCostGuide: Guide = {
  slug: "clothes-dryer-electricity-cost",
  tool: "electricity",
  title: "Cost to Run a Dryer: Electric vs. Gas, per Load & by State",
  heading: "How much does it cost to run a dryer, electric or gas?",
  description: `A standard electric dryer costs about ${wholeCents(vented.load)} cents a load at the U.S. average rate; the gas for a gas dryer costs about ${wholeCents(gas.load)}. See the cost in your state and per year.`,
  intro: `A standard electric dryer costs about ${wholeCents(vented.load)} cents a load at the average U.S. electricity price. The gas for a gas dryer costs about ${wholeCents(gas.load)} cents a load. A ventless electric dryer, the kind that includes heat pump models, ${ventless.load > gas.load ? "sits in between at" : "costs no more than gas, at"} about ${wholeCents(ventless.load)} cents. Your state’s prices can change the gap a lot, and all 50 are in the table below.`,
  quickAnswer: [
    `Standard electric dryer: about ${usd(vented.load)} a load, or ${usd(vented.month)} a month for the ${dryers.loads} loads a year ENERGY STAR counts.`,
    `Per hour of drying it’s about ${usd(vented.hour)}, because a load takes a little over an hour.`,
    `Gas dryer: about ${usd(gas.load)} of gas a load. The motor uses some electricity too, which adds a few cents.`,
    `Over a year of ${dryers.loads} loads, gas saves about ${usd(yearlyGap)} at average prices. That has to pay for any gas line you’d need.`,
  ],
  cta: "Price my dryer at my rate",
  ctaNote: "Use the cents per kWh from your own bill. The calculator covers electricity, not gas.",
  published: "2026-09-23",
  reviewed: "2026-12-28",
  image: {
    src: "/images/guides/gas-vs-electric-dryer-cost.webp",
    alt: "Two front-loading clothes dryers side by side in a laundry room, a blue flame symbol above the left one and a green lightning bolt above the right, with a calculator and a printed sheet on a table in front.",
    caption: "Illustration. Gas on the left, electricity on the right.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "cost-per-load",
      heading: "Cost per load: standard electric, ventless and gas",
      paragraphs: [
        `ENERGY STAR lists the yearly energy use of every certified dryer, based on ${dryers.loads} loads. We took the middle listing of each kind and priced one load at U.S. average rates.`,
      ],
      table: {
        caption: `One load at average U.S. prices: ${cents(usRate)} per kWh and ${usd(usTherm)} per therm of gas`,
        headers: [
          "Dryer",
          "Energy per load",
          "Cost per load",
          `Cost for ${dryers.loads} loads a year`,
        ],
        rows: [
          [
            "Standard electric, vented",
            `${number(ventedKwhPerLoad, 2)} kWh`,
            usd(vented.load),
            usd(vented.year),
          ],
          [
            "Ventless electric",
            `${number(ventlessKwhPerLoad, 2)} kWh`,
            usd(ventless.load),
            usd(ventless.year),
          ],
          ["Gas, vented", `${number(gasThermsPerLoad, 3)} therms`, usd(gas.load), usd(gas.year)],
        ],
        notes: [
          `Middle listings on ${energyStarChecked}: ${dryers.vented.models} standard vented, ${dryers.ventless.models} standard ventless and ${dryers.gas.models} gas models. Older and uncertified dryers generally use more.`,
          `A gas dryer’s listed figure counts its gas and its electricity together. The table prices all of it as gas, which is the least it can cost. If a tenth of it were electricity for the motor, a load would cost ${usd(gas.loadWithMotor)}.`,
        ],
      },
      sourceIndexes: [0, 1, 2, 3],
    },
    {
      id: "by-state",
      heading: "Cost per load in every state",
      paragraphs: [
        `Electricity costs ${number(dearest.current / cheapest.current, 1)} times as much in ${dearest.state} as in ${cheapest.state}, so the same dryer can cost ${usd(loadCost(ventedKwhPerLoad, cheapest.current))} or ${usd(loadCost(ventedKwhPerLoad, dearest.current))} a load. Gas prices vary too, and not in the same places.`,
        ventlessBeatsGas.length === 0
          ? "In no state does a ventless electric dryer cost less per load than the gas for a gas dryer."
          : `In ${ventlessBeatsGas.length} ${ventlessBeatsGas.length === 1 ? "place" : "places"}, a ventless electric dryer costs less per load than the gas for a gas dryer.`,
      ],
      table: {
        caption: `Energy cost of one load by state: electricity prices for ${energyPeriod.current}, gas prices for ${energyPeriod.gasYear}`,
        headers: [
          "State",
          "Electricity per kWh",
          "Standard electric",
          "Ventless electric",
          "Gas per therm",
          "Gas dryer",
        ],
        rows: stateRows.map((r) => [
          r.state,
          cents(r.rate),
          usd(r.vented),
          usd(r.ventless),
          usd(r.therm),
          usd(r.gas),
        ]),
        notes: [
          "Average prices for all homes in each state, from EIA. The price on your bill can be higher or lower.",
        ],
      },
      sourceIndexes: [1, 3],
    },
    {
      id: "per-year",
      heading: "What a year of laundry costs",
      paragraphs: [
        "How often you run the dryer matters more than which one you own. Find the row closest to your week.",
      ],
      table: {
        caption: "Energy cost over 52 weeks, by loads a week, at average U.S. prices",
        headers: ["Loads a week", "Standard electric", "Ventless electric", "Gas"],
        rows: loadsPerWeek.map((n) => {
          const r = weeklyRow(n);
          return [`${n} loads`, usd(r.vented), usd(r.ventless), usd(r.gas)];
        }),
        notes: [],
      },
      sourceIndexes: [0, 1, 3],
    },
    {
      id: "real-homes",
      heading: "What U.S. homes really use",
      paragraphs: [
        `Those are listed figures. The Energy Information Administration also surveys homes and estimates what they use. In 2020, the latest year with results, about 82 million homes had an electric dryer and used ${number(recs.dryer, 0)} kWh a year in it on average. About 18 million had a natural gas dryer and burned ${number(dryerByHousehold[5].therms, 1)} therms.`,
        "Bigger households dry more, so the bill climbs with every person at home.",
      ],
      table: {
        caption: "Energy for drying clothes per home in 2020, priced at today’s average rates",
        headers: [
          "People at home",
          "Electric dryer, a year",
          "Cost",
          "Gas dryer, a year",
          "Cost of the gas",
        ],
        rows: dryerByHousehold.map((h) => [
          h.household,
          `${number(h.kwh, 0)} kWh`,
          usd(costOf(h.kwh, usRate).annualCost),
          `${number(h.therms, 1)} therms`,
          usd(new D(h.therms).mul(usTherm).toNumber()),
        ]),
        notes: [
          "EIA’s averages are per home with that kind of dryer. The number of homes is EIA’s national total divided by its average per home. The electricity a gas dryer’s motor uses isn’t shown.",
        ],
      },
      sourceIndexes: [4, 5],
    },
    {
      id: "worth-switching",
      heading: "Is it worth switching to gas or a heat pump dryer?",
      paragraphs: [
        `Only if the savings pay for the work. At average prices, gas saves about ${usd(yearlyGap)} a year over a standard electric dryer, and a ventless one saves about ${usd(vented.year - ventless.year)}. Divide what the change costs you by that number to see how many years it takes.`,
        `For example, $500 of extra cost for a gas line and a gas dryer takes about ${number(500 / yearlyGap, 0)} years to earn back. If you’re replacing a dead dryer anyway, count only the difference in price.`,
        "Get these quoted before you decide:",
      ],
      checklist: [
        "Gas dryer: a gas line to the laundry room, and a vent to the outside. Have a licensed professional connect it.",
        "Standard electric dryer: its own outlet, usually 240 volts, and a vent.",
        "Heat pump dryer: no vent needed, but it has to drain the water or collect it in a tank.",
      ],
      sourceIndexes: [6],
    },
    {
      id: "cut-the-cost",
      heading: "Cheaper ways to cut the cost",
      paragraphs: ["Before you buy anything, try the free ones. ENERGY STAR suggests:"],
      checklist: [
        "Run full loads. Drying one towel for 30 minutes costs about as much as drying a full load for 30 minutes.",
        "Clean the lint filter after every load, so air can move through.",
        "Use the sensor setting if you have one. It stops the dryer once the clothes are dry.",
      ],
      links: [
        {
          href: "/guides/energyguide-appliance-cost",
          label: "See what your other appliances cost, and when to replace them",
        },
        {
          href: "/guides/electricity-rates-by-state-2026",
          label: "Compare electricity prices in every state",
        },
      ],
      sourceIndexes: [6],
    },
    {
      id: "your-dryer",
      heading: "Work out your own dryer",
      paragraphs: [
        `If you know your model, look up its yearly kWh in ENERGY STAR’s product finder, divide by ${dryers.loads} and multiply by the loads you really do. If you don’t, use about ${number(watts, 0)} watts for a standard electric dryer and your usual drying time.`,
        "Clothes dryers don’t carry a yellow EnergyGuide label, so there’s no sticker to read.",
      ],
      links: [
        {
          href: "/tools/appliance-electricity-cost#calculator",
          label: "Price my dryer at my rate",
        },
      ],
      sourceIndexes: [0, 7],
    },
  ],
  sources: [
    {
      title: "ENERGY STAR: certified clothes dryers",
      url: "https://data.energystar.gov/Active-Specifications/ENERGY-STAR-Certified-Residential-Clothes-Dryers/t9u7-4d2j",
      context: `Yearly energy use and test cycle time of every model listed for the United States, read ${energyStarChecked}. The middle value of each type is used.`,
    },
    {
      title: "EIA: residential electricity prices, Table 5.6.A",
      url: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a",
      context: `${energyPeriod.current} averages by state, released ${energyPeriod.released}. Preliminary. Checked ${energyPeriod.checked}.`,
    },
    {
      title: "U.S. Department of Energy: dryer test procedure",
      url: "https://www.law.cornell.edu/cfr/text/10/appendix-D2_to_subpart_B_of_part_430",
      context:
        "10 CFR Part 430, Subpart B, Appendix D2, copied by Cornell Law School. Section 4.4 converts gas to kWh at 3,412 Btu; section 4.5.1 uses 283 loads a year until March 2028. Checked December 28, 2026.",
    },
    {
      title: "EIA: residential natural gas prices by state",
      url: "https://www.eia.gov/dnav/ng/ng_pri_sum_a_EPG0_PRS_DMcf_a.htm",
      context: `${energyPeriod.gasYear} averages per thousand cubic feet, released November 30, 2026. Converted at EIA’s 1,036 Btu per cubic foot. Checked ${energyPeriod.checked}.`,
    },
    {
      title: "EIA household survey 2020: electricity by use (Table CE5.3a)",
      url: "https://www.eia.gov/consumption/residential/data/2020/c&e/pdf/ce5.3a.pdf",
      context:
        "Average electricity for clothes dryers per home using it, by household size. Revised March 2024; checked December 28, 2026.",
    },
    {
      title: "EIA household survey 2020: gas by use (Table CE5.4)",
      url: "https://www.eia.gov/consumption/residential/data/2020/c&e/pdf/ce5.4.pdf",
      context:
        "Average natural gas for clothes dryers per home using it, by household size. Revised March 2024; checked December 28, 2026.",
    },
    {
      title: "ENERGY STAR: clothes dryers",
      url: "https://www.energystar.gov/products/clothes_dryers",
      context:
        "How heat pump dryers work, and the advice on full loads, the lint filter and the sensor. Checked December 28, 2026.",
    },
    {
      title: "FTC: how to use the EnergyGuide label",
      url: "https://consumer.ftc.gov/articles/how-use-energyguide-label-shop-home-appliances",
      context:
        "The list of products that carry the label; dryers aren’t on it. Checked December 28, 2026.",
    },
  ],
};
