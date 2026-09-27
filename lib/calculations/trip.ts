import { tripSchema, type TripInput } from "../validation/trip-schema";
import { D } from "./shared";
import { fuelCost } from "./fuel";
// How many people pay when `people` ride and the driver does or doesn't take a share.
export const payersFor = (people: number, split: TripInput["split"]) =>
  split === "everyone" ? people : people - 1;
export function calculateTrip(input: TripInput) {
  const d = tripSchema.parse(input);
  const legs = d.tripType === "round" ? 2 : 1,
    miles = new D(d.distance).mul(legs),
    gallons = miles.div(d.mpg),
    fuel = fuelCost(miles, d.mpg, d.gas),
    total = fuel.plus(d.tolls),
    payers = payersFor(d.people, d.split);
  const share = (people: number, split: TripInput["split"]) => {
    const n = payersFor(people, split);
    return n < 1 ? null : total.div(n).toNumber();
  };
  return {
    legs,
    miles: miles.toNumber(),
    gallons: gallons.toNumber(),
    fuel: fuel.toNumber(),
    tolls: d.tolls,
    total: total.toNumber(),
    payers,
    perPerson: total.div(payers).toNumber(),
    fuelPerPerson: fuel.div(payers).toNumber(),
    costPerMile: fuelCost(1, d.mpg, d.gas).toNumber(),
    milesPer20: new D(20).div(d.gas).mul(d.mpg).toNumber(),
    // Each person's share for 1 to 6 people (or up to the group size), both ways of splitting.
    shares: Array.from({ length: Math.max(6, d.people) }, (_, i) => ({
      people: i + 1,
      everyone: share(i + 1, "everyone"),
      passengers: share(i + 1, "passengers"),
    })),
  };
}
