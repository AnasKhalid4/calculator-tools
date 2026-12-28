import electricity from "../data/eia-residential-electricity-rates.json";
import { calculateEv } from "./calculations/ev";
import { evSchema, type EvInput } from "./validation/ev-schema";
import { gasAreaByState } from "./state-gas-area";
import { areaName, gasArea, gasWeek, perGallon, usGas } from "./trip-tool";
import { eiaPeriodLabel } from "./eia-period";
import { money, number } from "./format";
import type { ResultView, Metric } from "./results";
import { formFields, type FormSpec } from "./form-specs";

// Everything the EV charging calculator needs apart from React. The page and tests import it on the
// server; components/calculator/ev-calculator.tsx is the only client code that does.
export const homePrices = electricity.rates;
export const homePrice = (code: unknown) => homePrices.find((r) => r.code === code);
export const usHomePrice = homePrice("US")!;
export const electricityUrl = electricity.sourceUrl;
const byPrice = homePrices.filter((r) => r.code !== "US").sort((a, b) => a.value - b.value);
export const cheapestHome = byPrice[0];
export const dearestHome = byPrice[byPrice.length - 1];
export const placeName = (code: string) =>
  code === "US" ? "the U.S." : code === "DC" ? "D.C." : homePrice(code)!.state;
/** EIA's gas price for a state: its own average, or its region's. */
export const gasFor = (code: string) => gasArea(gasAreaByState[code]) ?? usGas;
/** "Ohio", "the Midwest" */
export function gasAreaText(code: string) {
  const area = gasFor(code);
  if (area.kind === "national") return "the U.S.";
  if (area.kind === "state") return area.name;
  return area.id === "r5xca" ? "the West Coast without California" : `the ${areaName(area)} region`;
}

// The calculator opens on an illustrative car and month of driving at EIA's latest U.S. averages.
export const evToolDefault: EvInput = {
  state: "US",
  rateSource: "eia",
  rate: usHomePrice.value,
  miles: 1000,
  kwh100: 30,
  gasSource: "eia",
  gas: usGas.value,
  mpg: 30,
  range: 300,
  awayShare: 0,
  awayRate: null,
};

/** The two prices are placed around these in components/calculator/ev-calculator.tsx. */
export const evForm: FormSpec = {
  main: [
    { key: "miles", label: "Miles you drive a month", unit: "miles", max: 20000 },
    {
      key: "kwh100",
      label: "Your EV’s kWh per 100 miles",
      unit: "kWh",
      min: 10,
      max: 90,
      hint: "On the window sticker, next to MPGe.",
    },
    { key: "mpg", label: "Gas car to compare", unit: "MPG", min: 0.1, max: 300 },
  ],
  more: [
    {
      title: "Full charge and public charging",
      fields: [
        {
          key: "range",
          label: "Range on a full charge",
          unit: "miles",
          max: 2000,
          hint: "The EPA range, also on the window sticker.",
        },
        {
          key: "awayShare",
          label: "Miles charged away from home",
          unit: "%",
          max: 100,
        },
        {
          key: "awayRate",
          label: "Price where you charge away from home",
          unit: "$ / kWh",
          max: 5,
          optional: true,
          hint: "Shown on the charger or in its app. Type 0 if it’s free.",
        },
      ],
    },
  ],
};
export const evQualityGroups = [
  "Your electricity price",
  "Your EV’s kWh per 100 miles",
  "Miles a month",
];
const labels: Record<string, string> = {
  ...Object.fromEntries(formFields(evForm).map((f) => [f.key, f.label])),
  state: "Electricity price from",
  rate: "Electricity rate",
  gas: "Gas price per gallon",
};
export const evFieldLabel = (path: PropertyKey[]) => labels[String(path[0])] ?? String(path[0]);

const numeric = ["rate", "miles", "kwh100", "gas", "mpg", "range", "awayShare"];
export function normalizeEv(raw: Record<string, unknown>) {
  const d = Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [
      k,
      numeric.includes(k) ? (v === "" ? NaN : Number(v)) : v,
    ]),
  );
  d.awayRate = d.awayRate === "" || d.awayRate === null ? null : Number(d.awayRate);
  // A typed or remembered price that differs from EIA's average is the visitor's own.
  const code = String(d.state);
  if (homePrice(code)?.value !== d.rate) d.rateSource = "own";
  if (gasFor(code).value !== d.gas) d.gasSource = "own";
  return d;
}

const m = (label: string, value: string): Metric => ({ label, value });
const cents = (n: number, digits = 1) => number(n, digits) + "¢";
const signed = (n: number) => (n < 0 ? "−" : "") + money(Math.abs(n), 2);
export function evResult(input: unknown): ResultView {
  const d = evSchema.parse(input),
    r = calculateEv(d),
    eia = d.rateSource === "eia",
    gasEia = d.gasSource === "eia",
    away = d.awayShare > 0;
  const priceText = eia
    ? `EIA’s average for ${placeName(d.state)}, ${eiaPeriodLabel}`
    : "the price you entered";
  const same = Math.abs(r.month.saved) < 0.005;
  const rows = [...new Set([500, 1000, 1500, 2000, d.miles])].sort((a, b) => a - b);
  return {
    primary: r.month.charging,
    label: `Charging for ${number(d.miles, 1)} miles a month`,
    unit: `a month, or ${cents(r.centsPerMile)} a mile`,
    interpretation: `The same miles cost ${money(r.month.gas, 2)} in a gas car that gets ${number(d.mpg, 1)} MPG, at ${perGallon(d.gas)} a gallon. ${
      same
        ? "Charging and gas cost the same here."
        : r.month.saved > 0
          ? `Charging is ${money(r.month.saved, 2)} a month cheaper, or ${money(r.savedYear)} a year.`
          : `Charging is ${money(-r.month.saved, 2)} a month more expensive, or ${money(-r.savedYear)} a year.`
    }`,
    metrics: [
      m("Charging, a year", money(r.year, 2)),
      m("Gas for the same miles, a month", money(r.month.gas, 2)),
      m("Electricity used, a month", `${number(r.month.kwh, 0)} kWh`),
      m("One full charge at home", money(r.fullCharge, 2)),
    ],
    breakdown: [
      m("Electricity used", `${number(r.month.kwh, 1)} kWh`),
      m(away ? "Charging at home" : "Charging, all at home", money(r.month.home, 2)),
      ...(away ? [m("Charging away from home", money(r.month.away, 2))] : []),
      m("Charging, a month", money(r.month.charging, 2)),
      m("Charging, a year", money(r.year, 2)),
      m("Gas car, a month", money(r.month.gas, 2)),
      m("Gas car, a year", money(r.gasYear, 2)),
      m(
        r.month.saved >= 0 ? "Charging costs less by, a year" : "Charging costs more by, a year",
        money(Math.abs(r.savedYear), 2),
      ),
    ],
    math: [
      `Electricity = ${number(d.miles, 1)} miles × ${number(d.kwh100, 2)} kWh ÷ 100 = ${number(r.month.kwh, 2)} kWh.`,
      ...(away
        ? [
            `At home = ${number(r.month.homeKwh, 2)} kWh × ${cents(d.rate, 2)} = ${money(r.month.home, 2)}.`,
            `Away from home = ${number(r.month.awayKwh, 2)} kWh × ${money(d.awayRate ?? 0, 2)} = ${money(r.month.away, 2)}.`,
            `Charging, a month = ${money(r.month.home, 2)} + ${money(r.month.away, 2)} = ${money(r.month.charging, 2)}.`,
          ]
        : [
            `Charging, a month = ${number(r.month.kwh, 2)} kWh × ${cents(d.rate, 2)} = ${money(r.month.charging, 2)}.`,
          ]),
      `Gas car, a month = ${number(d.miles, 1)} miles ÷ ${number(d.mpg, 2)} MPG × ${perGallon(d.gas)} = ${money(r.month.gas, 2)}.`,
      `One full charge = ${number(d.range, 0)} miles × ${number(d.kwh100, 2)} kWh ÷ 100 = ${number(r.fullKwh, 1)} kWh × ${cents(d.rate, 2)} = ${money(r.fullCharge, 2)}.`,
    ],
    warnings: [
      `Home electricity is priced at ${cents(d.rate, 2)} per kWh, ${priceText}.${eia ? " Your utility’s price can differ. If you have a time-of-use or EV plan, type the price for the hours you charge." : ""}`,
      ...(gasEia
        ? [
            `Gas is EIA’s average for ${gasAreaText(d.state)}, week of ${gasWeek}.${
              gasFor(d.state).kind === "region"
                ? ` EIA doesn’t report a weekly price for ${placeName(d.state)} on its own.`
                : ""
            }`,
          ]
        : []),
      "EPA measures kWh per 100 miles at the outlet, so the energy lost while charging is already counted. Your own figure changes with how and where you drive.",
      "Fuel only. The charger and its installation, insurance, maintenance, state EV fees and the price of either car aren’t included.",
      ...(away
        ? [
            "Away from home, the same kWh per 100 miles is used. Session, parking and idle fees aren’t included.",
          ]
        : [
            "All charging is at home. For public charging, add the share of miles and the price you pay. We don’t fill in an average because we haven’t found an official one.",
          ]),
      "Amounts are rounded to the cent for display.",
    ],
    insightTitle: "When would gas be cheaper?",
    insights: [
      ...(away ? [] : [m("If your electricity cost more than", `${cents(r.evenRate)} per kWh`)]),
      m("If gas cost less than", `${money(r.evenGas, 2)} a gallon`),
      m("Gas car, per mile", cents(r.gasCentsPerMile)),
    ],
    table: {
      caption: `Charging and gas by miles a month, at ${cents(d.rate, 2)} per kWh and ${perGallon(d.gas)} a gallon`,
      headers: ["Miles a month", "Charging", "Gas car", "You save"],
      rows: rows.map((miles) => {
        const c = r.costs(miles);
        return [number(miles, 1), money(c.charging, 2), money(c.gas, 2), signed(c.saved)];
      }),
      selected: rows.indexOf(d.miles),
      selectedNote: "· yours",
    },
    comparisonValue: r.month.charging,
    comparisonLabel: "Charging, a month",
  };
}
