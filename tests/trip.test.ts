import { describe, it, expect } from "vitest";
import { fuelCost } from "../lib/calculations/fuel";
import { calculateCommute } from "../lib/calculations/commute";
import { calculateCar } from "../lib/calculations/car";
import { commuteDefault, carDefault } from "../lib/defaults";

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
