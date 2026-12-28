import snapshot from "../data/eia-gasoline-weekly.json";
import { calculateTrip } from "./calculations/trip";
import { longDate } from "./catalog";
import type { TripInput } from "./validation/trip-schema";
import { money, number } from "./format";

// Gas prices the trip and commute guides quote. They come from the same EIA week the calculators
// open on, so `npm run update:gas` refreshes both. tests/trip-guides.test.ts checks that what the
// guides say in words still holds at the new prices.
const price = (id: string) => snapshot.prices.find((p) => p.id === id)!.value;
export const guideGas = {
  us: price("nus"),
  week: longDate(snapshot.sourcePeriod),
  released: longDate(snapshot.lastUpdated),
  areas: [
    ["U.S. average", price("nus")],
    ["California", price("sca")],
    ["West Coast without California", price("r5xca")],
    ["Rocky Mountain states", price("r40")],
    ["Midwest", price("r20")],
    ["East Coast", price("r10")],
    ["Gulf Coast", price("r30")],
  ] as [string, number][],
  california: price("sca"),
  westCoastLessCalifornia: price("r5xca"),
  rockyMountain: price("r40"),
  midwest: price("r20"),
  ohio: price("soh"),
  centralAtlantic: price("r1y"),
  gulfCoast: price("r30"),
};
export const guidePriceText = `EIA’s U.S. average of $${guideGas.us.toFixed(3)} a gallon for the week of ${guideGas.week}`;
export const perGallonText = (n: number) => "$" + n.toFixed(3);
/** Gas cost per mile with enough decimals to redo the math from it: $0.1108. */
export const perMileText = (n: number, digits = 4) =>
  "$" + (Math.round(n * 10 ** digits) / 10 ** digits).toFixed(digits);
/** Route lengths keep FHWA's two decimals: 2,552.90. */
export const routeMiles = (n: number) =>
  new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
export const dollars = (n: number) => money(n, 0);
export const usd = (n: number) => money(n, 2);
export { number };

// AAA, Your Driving Costs 2026 fact sheet: maintenance, repair and tires, in cents per mile, for a
// new vehicle over five years and 75,000 miles.
export const aaaUpkeepCents = 11.7;

/** A trip at the guides' dated U.S. price; every other input is an authored example. */
export const guideTrip = (over: Partial<TripInput>) =>
  calculateTrip({
    distance: 100,
    tripType: "oneWay",
    mpg: 30,
    priceArea: "own",
    gas: guideGas.us,
    people: 1,
    split: "everyone",
    tolls: 0,
    ...over,
  });
