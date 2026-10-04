import { describe, it, expect } from "vitest";
import { fuelCost } from "../lib/calculations/fuel";
import { calculateCommute } from "../lib/calculations/commute";
import { calculateCar } from "../lib/calculations/car";
import { commuteDefault, carDefault } from "../lib/defaults";
import { calculateTrip } from "../lib/calculations/trip";
import type { TripInput } from "../lib/validation/trip-schema";

const trip = (over: Partial<TripInput> = {}): TripInput => ({
  distance: 466,
  tripType: "round",
  mpg: 30,
  priceArea: "own",
  gas: 4.478,
  people: 3,
  split: "everyone",
  tolls: 0,
  ...over,
});
const cents = (n: number) => Math.round(n * 100) / 100;

describe("shared fuel formula", () => {
  it("is miles ÷ MPG × price, in exact decimal arithmetic", () => {
    expect(fuelCost(932, 30, 4.478).toFixed(10)).toBe("139.1165333333");
    expect(fuelCost(40, 25, 4.478).toNumber()).toBe(7.1648);
    expect(fuelCost(2891.59, 25, 4.478).toNumber()).toBe(517.9416008);
    expect(fuelCost(0, 30, 4.478).toNumber()).toBe(0);
  });
  it("gives the commute and car engines the same fuel dollars they always reported", () => {
    // Golden values pinned before the formula moved out of commuteScenario (27 Sep 2026).
    expect(calculateCommute(commuteDefault).fuel).toBe(504);
    expect(fuelCost(4320, 30, 3.5).toNumber()).toBe(504);
    expect(calculateCar(carDefault).oldFuel).toBe(1680);
    expect(calculateCar(carDefault).newFuel).toBe(1312.5);
  });
});

describe("trip gas cost", () => {
  // The three scenarios in the Tool Design Brief, worked by hand on 27 Sep 2026.
  it("scenario 1: a 466-mile each-way round trip at 30 MPG, three people sharing", () => {
    const r = calculateTrip(trip());
    expect(r.miles).toBe(932);
    expect(r.gallons.toFixed(4)).toBe("31.0667");
    expect(cents(r.fuel)).toBe(139.12);
    expect(cents(r.perPerson)).toBe(46.37);
    expect(r.costPerMile.toFixed(4)).toBe("0.1493");
    expect(r.payers).toBe(3);
  });
  it("scenario 2: a 40-mile ride, driver plus one passenger", () => {
    const passengers = calculateTrip(
      trip({ distance: 40, tripType: "oneWay", mpg: 25, people: 2, split: "passengers" }),
    );
    expect(passengers.gallons).toBe(1.6);
    expect(passengers.fuel).toBe(7.1648);
    expect(passengers.payers).toBe(1);
    expect(passengers.perPerson).toBe(7.1648);
    const everyone = calculateTrip(
      trip({ distance: 40, tripType: "oneWay", mpg: 25, people: 2, split: "everyone" }),
    );
    expect(everyone.perPerson).toBe(3.5824);
  });
  it("scenario 3: I-80 end to end (2,891.59 miles, FHWA) at 25 MPG, two people", () => {
    const r = calculateTrip(trip({ distance: 2891.59, tripType: "oneWay", mpg: 25, people: 2 }));
    expect(r.gallons).toBe(115.6636);
    expect(r.fuel).toBe(517.9416008);
    expect(cents(r.perPerson)).toBe(258.97);
  });
  it("adds tolls and parking to the total and splits them the same way", () => {
    const r = calculateTrip(trip({ tolls: 30 }));
    expect(cents(r.total)).toBe(169.12);
    expect(cents(r.perPerson)).toBe(56.37);
    expect(cents(r.fuelPerPerson)).toBe(46.37);
  });
  it("answers 'how far will $20 of gas get me'", () => {
    expect(calculateTrip(trip()).milesPer20.toFixed(2)).toBe("133.99");
  });
  it("builds the split table for 1 to 6 people, with no passenger share for a solo driver", () => {
    const r = calculateTrip(trip());
    expect(r.shares).toHaveLength(6);
    expect(r.shares[0]).toMatchObject({ people: 1, passengers: null });
    expect(cents(r.shares[0].everyone!)).toBe(139.12);
    expect(cents(r.shares[3].everyone!)).toBe(34.78);
    expect(cents(r.shares[3].passengers!)).toBe(46.37);
    expect(calculateTrip(trip({ people: 9 })).shares).toHaveLength(9);
  });
  it("round trip is exactly twice the one-way cost", () => {
    const one = calculateTrip(trip({ tripType: "oneWay" })).fuel;
    expect(calculateTrip(trip()).fuel).toBe(one * 2);
  });
  it.each([
    ["zero miles", { distance: 0 }],
    ["zero MPG", { mpg: 0 }],
    ["a zero gas price", { gas: 0 }],
    ["negative tolls", { tolls: -1 }],
    ["half a person", { people: 2.5 }],
    ["no one in the car", { people: 0 }],
    ["passengers paying with no passenger", { people: 1, split: "passengers" as const }],
    ["an unknown trip type", { tripType: "both" as never }],
    ["not a number", { distance: NaN }],
  ])("rejects %s", (_, over) => expect(() => calculateTrip(trip(over))).toThrow());
});
