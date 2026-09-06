import { describe, it, expect } from "vitest";
import { normalizeInput } from "../lib/validation/normalize";
import { schemas } from "../lib/validation/schemas";
import { carDefault, rentDefault, electricityDefault, commuteDefault } from "../lib/defaults";
import { loan } from "../lib/calculations/shared";
import { calculateCommute } from "../lib/calculations/commute";
describe("mode changes and extreme numeric input", () => {
  it("does not validate a hidden APR in cash mode", () =>
    expect(
      schemas.car.safeParse(
        normalizeInput("car", { ...carDefault, apr: "", term: "", downPayment: "" }),
      ).success,
    ).toBe(true));
  it("still validates active financing", () =>
    expect(
      schemas.car.safeParse(normalizeInput("car", { ...carDefault, financing: "loan", apr: "" }))
        .success,
    ).toBe(false));
  it("ignores hidden hourly and proration drafts in rent", () =>
    expect(
      schemas.rent.safeParse(
        normalizeInput("rent", {
          ...rentDefault,
          hours: "",
          weeks: "",
          customRent: "",
          moveDate: "",
        }),
      ).success,
    ).toBe(true));
  it("keeps active hourly validation", () =>
    expect(
      schemas.rent.safeParse(
        normalizeInput("rent", { ...rentDefault, incomePeriod: "hourly", hours: "" }),
      ).success,
    ).toBe(false));
  it("keeps blank net income distinct from zero", () => {
    expect(normalizeInput("rent", { ...rentDefault, takeHome: "" }).takeHome).toBeNull();
    expect(normalizeInput("rent", { ...rentDefault, takeHome: "0" }).takeHome).toBe(0);
  });
  it("ignores hidden watts when using an annual label", () => {
    const raw = {
      ...electricityDefault,
      appliances: [{ ...electricityDefault.appliances[0], mode: "annual", watts: "", hours: "" }],
    };
    expect(schemas.electricity.safeParse(normalizeInput("electricity", raw)).success).toBe(true);
    expect(raw.appliances[0].watts).toBe("");
  });
  it("ignores inactive electricity schedules", () =>
    expect(
      schemas.electricity.safeParse(
        normalizeInput("electricity", {
          ...electricityDefault,
          appliances: [{ ...electricityDefault.appliances[0], schedule: "weekly", days: "" }],
        }),
      ).success,
    ).toBe(true));
  it("handles near-zero APR using the stable limit", () => {
    expect(Number.isFinite(loan(18800, 1e-38, 60, 36).payment)).toBe(true);
    expect(loan(0, 1e-38, 60, 36).payment).toBe(0);
  });
  it("rejects microscopic MPG values that could overflow outputs", () =>
    expect(() => calculateCommute({ ...commuteDefault, mpg: 1e-310 })).toThrow());
});

import { calculateCar } from "../lib/calculations/car";
import { calculateRent } from "../lib/calculations/rent";
import { calculateElectricity } from "../lib/calculations/electricity";
describe("finite secondary ratios", () => {
  it("does not overflow car ratios at microscopic sale/payment values", () => {
    const r = calculateCar({ ...carDefault, sale: 1e-310, replacementPayment: 1e-310 });
    expect(r.repairPercent).toBeNull();
    expect(r.paymentEquivalent).toBeNull();
    expect(Number.isFinite(r.difference)).toBe(true);
  });
  it("clamps residual sensitivity to zero resale value", () => {
    const r = calculateCar({ ...carDefault, newResidual: 500 });
    expect(r.residualReduction).toBe(500);
    expect(r.lowerNewResidualDifference - r.difference).toBe(500);
  });
  it("does not overflow rent housing share at microscopic income", () =>
    expect(calculateRent({ ...rentDefault, income: 1e-310 }).housingShare).toBeNull());
  it("does not overflow savings percentage at microscopic appliance use", () => {
    const r = calculateElectricity({
      ...electricityDefault,
      appliances: [{ ...electricityDefault.appliances[0], mode: "annual", annualKwh: 1e-310 }],
      alternativeAnnualKwh: 1e9,
    });
    expect(r.comparison?.percent).toBeNull();
    expect(Number.isFinite(r.annualCost)).toBe(true);
  });
});
