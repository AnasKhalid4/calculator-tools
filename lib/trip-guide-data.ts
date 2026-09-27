import { calculateTrip } from "./calculations/trip";
import type { TripInput } from "./validation/trip-schema";
import { money, number } from "./format";

// Dated figures the week-01 trip guides quote. They are frozen on purpose: the calculator opens
// on the newest EIA week, but a guide's worked examples keep the week they were checked against,
// and say so. Read from https://www.eia.gov/petroleum/gasdiesel/ on 27 Sep 2026.
export const guideGas = {
  us: 4.478,
  week: "September 21, 2026",
  released: "September 22, 2026",
  // Same week, EIA regions and one state (dollars per gallon, all taxes included).
  areas: [
    ["U.S. average", 4.478],
    ["West Coast region", 5.6],
    ["California", 6.003],
    ["Rocky Mountain region", 4.51],
    ["Midwest region", 4.386],
    ["East Coast region", 4.285],
    ["Gulf Coast region", 3.972],
  ] as [string, number][],
  // Areas used to price I-80 state by state (same week).
  westCoastLessCalifornia: 5.106,
  ohio: 4.478,
  centralAtlantic: 4.438,
};
export const guidePriceText = `EIA’s U.S. average of $${guideGas.us.toFixed(3)} a gallon for the week of ${guideGas.week}`;
export const perGallonText = (n: number) => "$" + n.toFixed(3);
/** Gas cost per mile with enough decimals to redo the math from it: $0.1493. */
export const perMileText = (n: number, digits = 4) =>
  "$" + (Math.round(n * 10 ** digits) / 10 ** digits).toFixed(digits);
/** Route lengths keep FHWA's two decimals: 2,552.90. */
export const routeMiles = (n: number) =>
  new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
export const dollars = (n: number) => money(n, 0);
export const usd = (n: number) => money(n, 2);
export { number };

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
