import energy from "../data/state-energy-prices.json";
import { calculateAppliance } from "./calculations/electricity";
import { D } from "./calculations/shared";
import { money, number } from "./format";
import { longDate } from "./catalog";

// Prices and appliance figures shared by the home-energy guides. State prices come from
// data/state-energy-prices.json (EIA); dollar amounts come from the calculator's own engine.
const month = (period: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(period + "-15T12:00:00Z"),
  );
export const energyPeriod = {
  current: month(energy.electricity.currentPeriod),
  previous: month(energy.electricity.previousPeriod),
  released: longDate(energy.electricity.released),
  gasYear: energy.naturalGas.period,
  checked: longDate(energy.checked),
};
/** The same month as energyPeriod.current, in ISO form: "2026-10". */
export const energyMonth = energy.electricity.currentPeriod;
export const usRate = energy.us.current;
export const cents = (n: number) => n.toFixed(2) + "¢";
export const usd = (n: number) => money(n, 2);
export { number };

/** A yearly kWh figure priced at a rate in cents per kWh. */
export const costOf = (annualKwh: number, rateCents: number) =>
  calculateAppliance(
    {
      id: "guide",
      name: "Guide figure",
      mode: "annual",
      annualKwh,
      quantity: 1,
      watts: 0,
      hours: 0,
      days: 0,
      daysWeek: 0,
      schedule: "monthly",
    },
    rateCents,
  );
export const percentChange = (previous: number, current: number) =>
  new D(current).minus(previous).div(previous).mul(100).toNumber();

// --- Conversions (EIA energy conversion calculators, checked 28 Dec 2026)
export const btuPerKwh = 3412;
export const btuPerCubicFoot = 1036; // natural gas delivered to consumers, EIA's 2026 estimate
export const btuPerTherm = 100_000;
/** Dollars per therm from EIA's price per thousand cubic feet. */
export const perTherm = (perThousandCubicFeet: number) =>
  new D(perThousandCubicFeet).div(new D(btuPerCubicFoot).mul(1000).div(btuPerTherm)).toNumber();

// --- ENERGY STAR certified models listed for the United States, read 28 Dec 2026 from
// data.energystar.gov (datasets p5st-her9, 8t9c-g3tn, t9u7-4d2j). Medians across listed models.
export const energyStarChecked = "December 28, 2026";
export const certified = {
  topFreezer: { name: "Top-freezer refrigerator", models: 766, kwh: 365, size: 18, limit: 406 },
  bottomFreezer: {
    name: "Bottom-freezer refrigerator",
    models: 1559,
    kwh: 566,
    size: 20.1,
    limit: 628,
  },
  sideBySide: {
    name: "Side-by-side refrigerator",
    models: 127,
    kwh: 643,
    size: 24.8,
    limit: 702,
  },
  compact: { name: "Compact refrigerator", models: 1755, kwh: 249, size: 3.3, limit: 289 },
  uprightFreezer: { name: "Upright freezer", models: 504, kwh: 442, size: 15.8, limit: 499 },
};
export const dryers = {
  // 283 loads a year is the count behind ENERGY STAR's listed annual figure.
  loads: 283,
  testLoadPounds: 8.45,
  vented: { models: 259, kwh: 608, minutes: 67 },
  ventless: { models: 44, kwh: 273.5, minutes: 73 },
  // Listed in kWh, but this is gas and electricity together, converted at 3,412 Btu per kWh.
  gas: { models: 194, kwh: 687, cef: 3.48 },
};

// --- EIA Residential Energy Consumption Survey 2020, Tables CE5.3a, CE5.3b and CE5.4: million Btu
// a year per household that has the appliance. Electricity unless marked as gas.
const kwhFromMillionBtu = (mmbtu: number) =>
  Math.round(new D(mmbtu).mul(1_000_000).div(btuPerKwh).toNumber());
export const recs = {
  electricHeat: kwhFromMillionBtu(8.476),
  waterHeater: kwhFromMillionBtu(9.232),
  airConditioning: kwhFromMillionBtu(7.91),
  poolPump: kwhFromMillionBtu(8.134),
  evCharging: kwhFromMillionBtu(8.063),
  hotTubHeater: kwhFromMillionBtu(5.046),
  dehumidifier: kwhFromMillionBtu(3.408),
  dryer: kwhFromMillionBtu(2.319),
  lighting: kwhFromMillionBtu(2.232),
  televisions: kwhFromMillionBtu(2.156),
  mainFridge: kwhFromMillionBtu(2.106),
  freezer: kwhFromMillionBtu(1.944),
  secondFridge: kwhFromMillionBtu(1.685),
  cooking: kwhFromMillionBtu(0.991),
  ceilingFans: kwhFromMillionBtu(0.773),
  dishwasher: kwhFromMillionBtu(0.383),
  microwave: kwhFromMillionBtu(0.364),
  clothesWasher: kwhFromMillionBtu(0.234),
};
/**
 * Clothes dryers by household size: kWh a year in homes with an electric dryer, therms in homes with
 * a natural gas one. EIA's totals divided by these averages give 82.2 and 18.5 million homes, which
 * matches the survey's count of each kind (Table HC3.1).
 */
export const dryerByHousehold = (
  [
    ["1 person", 1.334, 1.232],
    ["2 people", 2.116, 1.842],
    ["3 people", 2.761, 2.161],
    ["4 people", 3.219, 2.659],
    ["5 people", 3.617, 2.941],
    ["All sizes together", 2.319, 2.064],
  ] as [string, number, number][]
).map(([household, electric, gas]) => ({
  household,
  kwh: kwhFromMillionBtu(electric),
  therms: new D(gas).mul(10).toNumber(),
}));

export type StatePrice = (typeof energy.states)[number];
export const states = energy.states;
export const us = energy.us;
export const energySources = energy;
export const stateBy = (name: string) => states.find((s) => s.state === name)!;
/** The 50 states and D.C., cheapest or dearest electricity first. */
export const byRate = [...states].sort((a, b) => a.current - b.current);
