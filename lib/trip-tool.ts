import snapshot from "../data/eia-gasoline-weekly.json";
import { calculateTrip } from "./calculations/trip";
import { tripSchema, type TripInput } from "./validation/trip-schema";
import { longDate } from "./catalog";
import { money, number } from "./format";
import type { ResultView, Metric } from "./results";
import type { GroupSpec } from "./form-specs";

// Everything the trip calculator needs apart from React. The page, tests and guides import it on
// the server; components/calculator/trip-calculator.tsx is the only client code that loads it.
export const gasSnapshot = snapshot;
export type GasArea = (typeof snapshot.prices)[number];
export const gasArea = (id: unknown) => snapshot.prices.find((p) => p.id === id);
export const usGas = gasArea("nus")!;
export const gasWeek = longDate(snapshot.sourcePeriod);
export const gasReleased = longDate(snapshot.lastUpdated);
export const gasRetrieved = longDate(snapshot.retrievedAt);
/** EIA prints three decimals: $4.478. */
export const perGallon = (n: number) => "$" + n.toFixed(3);
/** Four decimals, like the guides, so the per-mile cost can be multiplied back: $0.1493. */
const perMile = (n: number) => "$" + (Math.round(n * 10000) / 10000).toFixed(4);
/** EIA's region name without the "PADD" code: "East Coast (PADD1)" → "East Coast". */
export const areaName = (a: GasArea) =>
  a.kind === "national" ? "U.S." : a.name.replace(/\s*\(PADD\w*\)/, "");
export function areaLabel(a: GasArea) {
  if (a.kind === "national") return "U.S. average";
  if (a.kind === "state") return `${a.name} (state)`;
  if (a.kind === "city") return `${a.name} (city)`;
  return `${areaName(a)} (region)`;
}
// The states in each EIA gasoline region, from EIA's "States and cities by PADD for retail motor
// gasoline" map (https://www.eia.gov/petroleum/gasdiesel/gas_geographies.php#statesmap, read
// 27 Sep 2026), so a visitor whose state has no average of its own can find their region.
export const regionStates: Record<string, string> = {
  r10: "Connecticut, Delaware, Florida, Georgia, Maine, Maryland, Massachusetts, New Hampshire, New Jersey, New York, North Carolina, Pennsylvania, Rhode Island, South Carolina, Vermont, Virginia and West Virginia",
  r1x: "Connecticut, Maine, Massachusetts, New Hampshire, Rhode Island and Vermont",
  r1y: "Delaware, Maryland, New Jersey, New York and Pennsylvania",
  r1z: "Florida, Georgia, North Carolina, South Carolina, Virginia and West Virginia",
  r20: "Illinois, Indiana, Iowa, Kansas, Kentucky, Michigan, Minnesota, Missouri, Nebraska, North Dakota, Ohio, Oklahoma, South Dakota, Tennessee and Wisconsin",
  r30: "Alabama, Arkansas, Louisiana, Mississippi, New Mexico and Texas",
  r40: "Colorado, Idaho, Montana, Utah and Wyoming",
  r50: "Alaska, Arizona, California, Hawaii, Nevada, Oregon and Washington",
  r5xca: "Alaska, Arizona, Hawaii, Nevada, Oregon and Washington",
};
export const gasRegionMapUrl =
  "https://www.eia.gov/petroleum/gasdiesel/gas_geographies.php#statesmap";

// The calculator opens on an illustrative trip (not a typical or average trip) priced at EIA's
// latest weekly U.S. average, so the opening price is always the dated figure shown beside it.
export const tripToolDefault: TripInput = {
  distance: 250,
  tripType: "round",
  mpg: 30,
  priceArea: usGas.id,
  gas: usGas.value,
  people: 3,
  split: "everyone",
  tolls: 0,
};

export const tripGroups: { drive: GroupSpec; payers: GroupSpec } = {
  drive: {
    title: "Your drive",
    description:
      "Type the miles from your map app or odometer. This calculator doesn’t plan routes. The starting amounts are an example.",
    fields: [
      {
        key: "distance",
        label: "Miles, one way",
        unit: "miles",
        max: 10000,
        hint: "For a trip with several stops, add up the legs and choose One way.",
      },
      {
        key: "tripType",
        label: "Trip",
        options: [
          { value: "round", label: "Round trip (there and back)" },
          { value: "oneWay", label: "One way" },
        ],
      },
      {
        key: "mpg",
        label: "Your car’s fuel economy",
        unit: "MPG",
        min: 0.1,
        max: 300,
        hint: "Find your car’s EPA highway or combined MPG on fueleconomy.gov, or read the trip computer.",
      },
    ],
  },
  payers: {
    title: "Who’s paying",
    description: "Count everyone in the car, including the driver.",
    fields: [
      { key: "people", label: "People in the car", unit: "people", min: 1, max: 15, step: "1" },
      {
        key: "split",
        label: "Who splits the cost?",
        options: [
          { value: "everyone", label: "Everyone, including the driver" },
          { value: "passengers", label: "Passengers only (the driver doesn’t pay)" },
        ],
      },
      {
        key: "tolls",
        label: "Tolls and parking for the whole trip",
        unit: "$",
        max: 100000,
        hint: "Optional. Split the same way as the gas.",
      },
    ],
  },
};
export const tripQualityGroups = ["Miles for this route", "Your car’s MPG", "Gas price"];
const labels: Record<string, string> = {
  ...Object.fromEntries(
    [...tripGroups.drive.fields, ...tripGroups.payers.fields].map((f) => [f.key, f.label]),
  ),
  gas: "Gas price per gallon",
  priceArea: "Price source",
};
export const tripFieldLabel = (path: PropertyKey[]) => labels[String(path[0])] ?? String(path[0]);

const numeric = ["distance", "mpg", "gas", "people", "tolls"];
export function normalizeTrip(raw: Record<string, unknown>) {
  const d = Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [
      k,
      numeric.includes(k) ? (v === "" ? NaN : Number(v)) : v,
    ]),
  );
  // A typed or remembered price that differs from the chosen area's EIA average is the
  // visitor's own price, and is labeled that way.
  if (gasArea(d.priceArea)?.value !== d.gas) d.priceArea = "own";
  return d;
}

const m = (label: string, value: string): Metric => ({ label, value });
export function tripResult(input: unknown): ResultView {
  const d = tripSchema.parse(input),
    r = calculateTrip(d),
    area = gasArea(d.priceArea),
    eia = area !== undefined && area.value === d.gas,
    round = d.tripType === "round";
  const priceNote = eia
    ? `EIA’s ${areaName(area)} average for the week of ${gasWeek}`
    : "the price you entered";
  const who =
    d.people === 1
      ? "Driving alone, you cover it all."
      : r.payers === 1
        ? `The passenger pays all ${money(r.perPerson, 2)}; the driver doesn’t pay.`
        : `Split ${r.payers} ways, that’s ${money(r.perPerson, 2)} each${d.split === "passengers" ? "; the driver doesn’t pay" : ", driver included"}.`;
  const other = d.split === "everyone" ? "passengers" : "everyone";
  const otherShare = r.shares[d.people - 1][other];
  return {
    primary: r.total,
    label: `Your ${number(r.miles, 1)}-mile ${round ? "round trip" : "trip"}`,
    unit: d.tolls > 0 ? "in gas, tolls and parking" : "in gas",
    interpretation: `${who} That’s ${number(r.gallons, 2)} gallons at ${perGallon(d.gas)} a gallon, ${priceNote}.`,
    metrics: [
      m(d.people === 1 ? "You pay" : "Each person pays", money(r.perPerson, 2)),
      m("Gallons of gas", number(r.gallons, 2)),
      m("Gas cost per mile", perMile(r.costPerMile)),
      m("Miles per $20 of gas", number(r.milesPer20, 0) + " miles"),
    ],
    breakdown: [
      m("Miles driven", number(r.miles, 1) + " mi"),
      m("Gallons used", number(r.gallons, 2)),
      m("Gas", money(r.fuel, 2)),
      m("Tolls and parking", money(r.tolls, 2)),
      m("Trip total", money(r.total, 2)),
      m("People paying", `${r.payers} of ${d.people}`),
      m("Each person’s share", money(r.perPerson, 2)),
    ],
    math: [
      round
        ? `Miles = ${number(d.distance, 2)} one way × 2 = ${number(r.miles, 2)} miles.`
        : `Miles = ${number(d.distance, 2)} one way.`,
      `Gallons = ${number(r.miles, 2)} miles ÷ ${number(d.mpg, 2)} MPG = ${number(r.gallons, 2)} gallons.`,
      `Gas = ${number(r.miles, 2)} miles ÷ ${number(d.mpg, 2)} MPG × ${perGallon(d.gas)} = ${money(r.fuel, 2)}.`,
      ...(d.tolls > 0
        ? [
            `Total = ${money(r.fuel, 2)} gas + ${money(d.tolls, 2)} tolls and parking = ${money(r.total, 2)}.`,
          ]
        : []),
      `Each share = ${money(r.total, 2)} ÷ ${r.payers} ${r.payers === 1 ? "person" : "people"} paying = ${money(r.perPerson, 2)}.`,
      `Cost per mile = ${perGallon(d.gas)} ÷ ${number(d.mpg, 2)} MPG = ${perMile(r.costPerMile)}.`,
      `Miles per $20 = $20 ÷ ${perGallon(d.gas)} × ${number(d.mpg, 2)} MPG = ${number(r.milesPer20, 1)} miles.`,
    ],
    warnings: [
      "You typed the miles. This calculator doesn’t plan routes or check distances.",
      "Your MPG on this trip can differ from the rating. FuelEconomy.gov says speeding, rapid acceleration and braking can lower gas mileage by roughly 15% to 30% at highway speeds, and a large roof-top cargo box by around 10% to 25% at Interstate speeds.",
      ...(eia
        ? [
            "EIA’s weekly price is an average of regular gasoline retail prices in the area, all taxes included. The station where you fill up may charge more or less, and premium or diesel costs more.",
          ]
        : []),
      "Gas and the tolls or parking you entered only. Wear, maintenance, insurance and depreciation aren’t included. No IRS mileage rate is used: those are tax figures for business, medical, military moving and charity deductions, not the cost of a trip’s gas.",
      "Gallons are rounded for display; dollar amounts use the unrounded gallons. Shares are rounded to the cent, so they can differ from the total by a cent or two.",
    ],
    insightTitle: "Other ways to look at it",
    insights: [
      m(
        other === "passengers" ? "If only passengers paid" : "If the driver paid a share too",
        otherShare === null ? "Needs at least one passenger" : money(otherShare, 2) + " each",
      ),
      ...(round ? [m("Gas for each direction", money(r.fuel / 2, 2))] : []),
      ...(d.tolls > 0
        ? [m("Gas per person, before tolls and parking", money(r.fuelPerPerson, 2))]
        : []),
    ],
    table: {
      caption: "Each person’s share of the trip total, by group size",
      headers: ["People in the car", "Everyone pays", "Passengers only"],
      rows: r.shares.map((s) => [
        String(s.people),
        money(s.everyone!, 2),
        s.passengers === null ? "—" : money(s.passengers, 2),
      ]),
      selected: d.people - 1,
      selectedNote: "(your group)",
    },
    comparisonValue: r.total,
    comparisonLabel: "Trip total",
  };
}
