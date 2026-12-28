import { describe, it, expect } from "vitest";
import { calculateCar } from "../lib/calculations/car";
import { calculateRent, proratedRent } from "../lib/calculations/rent";
import { calculateElectricity, calculateAppliance } from "../lib/calculations/electricity";
import { calculateCommute } from "../lib/calculations/commute";
import { loan } from "../lib/calculations/shared";
import {
  carDefault as car,
  rentDefault as rent,
  electricityDefault as energy,
  commuteDefault as commute,
} from "../lib/defaults";
import rates from "../data/eia-residential-electricity-rates.json";
import energyPrices from "../data/state-energy-prices.json";
describe("car comparison", () => {
  it("matches every PDF golden value", () => {
    const r = calculateCar(car);
    expect(r.oldFuel).toBe(1680);
    expect(r.newFuel).toBe(1312.5);
    expect(r.keep).toBe(13640);
    expect(r.replace).toBe(17237.5);
    expect(r.difference).toBe(3597.5);
  });
  it("divides the keep total over the comparison period without rounding first", () => {
    const r = calculateCar(car);
    expect(r.keepPerYear).toBeCloseTo(13640 / 3, 9);
    expect(r.keepPerMonth).toBeCloseTo(13640 / 36, 9);
    expect(calculateCar({ ...car, life: 6, years: 6 }).keepPerMonth).toBeCloseTo(
      calculateCar({ ...car, life: 6, years: 6 }).keep / 72,
      9,
    );
  });
  it("computes zero APR without dividing by zero", () => {
    const r = loan(12000, 0, 24, 12);
    expect(r.payment).toBe(500);
    expect(r.interest).toBe(0);
    expect(r.balance).toBe(6000);
  });
  it("uses horizon interest, not total term interest", () => {
    const r = loan(20000, 6, 60, 36);
    expect(r.payment).toBeCloseTo(386.656030588558, 9);
    expect(r.interest).toBeCloseTo(2643.68539319694, 8);
    expect(r.balance).toBeCloseTo(8724.06829200884, 8);
    expect(r.totalInterest).toBeCloseTo(3199.3618353135, 8);
  });
  it("does not add loan principal twice", () => {
    const r = calculateCar({ ...car, financing: "loan", apr: 0 });
    expect(r.replace).toBe(calculateCar(car).replace);
  });
  it("allows no sale value without Infinity", () =>
    expect(calculateCar({ ...car, sale: 0 }).repairPercent).toBeNull());
  it("warns on short expected life", () =>
    expect(calculateCar({ ...car, life: 2 }).lifeWarning).toBe(true));
  it("handles a payment equivalent", () =>
    expect(calculateCar({ ...car, replacementPayment: 500 }).paymentEquivalent).toBe(6));
  it("rejects overfunded financing", () =>
    expect(() => calculateCar({ ...car, financing: "loan", downPayment: 30000 })).toThrow());
  it("preserves meaningful negative comparison costs", () =>
    expect(
      calculateCar({
        ...car,
        repair: 0,
        otherRepairs: 0,
        miles: 0,
        oldMaintenance: 0,
        oldInsurance: 0,
      }).keep,
    ).toBe(-3000));
  it.each([0, -1, Infinity, NaN])("rejects bad MPG %s", (v) =>
    expect(() => calculateCar({ ...car, oldMpg: v })).toThrow(),
  );
  it("handles zero principal and horizon beyond term", () => {
    expect(loan(0, 6, 60, 36).payment).toBe(0);
    expect(loan(1000, 0, 12, 36).balance).toBe(0);
  });
  it.each([
    [100, 1, 0, 12],
    [-1, 1, 12, 12],
    [100, 101, 12, 12],
  ])("validates standalone loan", (...args) =>
    expect(() => loan(args[0], args[1], args[2], args[3])).toThrow(),
  );
  it("is monotonic as repairs increase", () => {
    let previous = calculateCar({ ...car, repair: 0 });
    for (let v = 250; v < 10000; v += 250) {
      const next = calculateCar({ ...car, repair: v });
      expect(next.keep).toBeGreaterThan(previous.keep);
      expect(next.difference).toBeLessThan(previous.difference);
      previous = next;
    }
  });
});
describe("rent and move-in", () => {
  it("matches the PDF $5700 fixture", () => {
    const r = calculateRent({
      ...rent,
      proration: "custom",
      customRent: 900,
      application: 50,
      admin: 200,
      lastMonth: 1800,
      petDeposit: 300,
      utilitySetup: 150,
      moving: 500,
    });
    expect(r.gross).toBe(6000);
    expect(r.standard).toBe(1800);
    expect(r.moveIn).toBe(5700);
  });
  it("converts monthly and hourly income", () => {
    expect(calculateRent({ ...rent, income: 6000, incomePeriod: "monthly" }).gross).toBe(6000);
    expect(calculateRent({ ...rent, income: 37.5, incomePeriod: "hourly" }).gross).toBe(6000);
  });
  it("does not invent take-home pay", () => expect(calculateRent(rent).cashFlow).toBeNull());
  it("distinguishes zero take-home and retains a shortfall", () => {
    const r = calculateRent({ ...rent, takeHome: 0 });
    expect(r.cashFlow).toBe(-225);
    expect(r.remaining).toBe(-2025);
  });
  it("subtracts all monthly commitments exactly once", () => {
    const r = calculateRent({
      ...rent,
      takeHome: 4800,
      debt: 400,
      essentials: 1400,
      savings: 600,
      utilities: 200,
      insurance: 50,
    });
    expect(r.cashFlow).toBe(2150);
    expect(r.remaining).toBe(350);
  });
  it.each([
    ["2028-02-15", 29, 15],
    ["2027-02-15", 28, 14],
    ["2026-04-16", 30, 15],
    ["2026-07-16", 31, 16],
  ])("uses actual calendar days %s", (date, monthDays, days) => {
    const r = proratedRent(1800, "calendar", date, 0);
    expect(r.monthDays).toBe(monthDays);
    expect(r.days).toBe(days);
    expect(r.amount).toBeCloseTo((1800 / monthDays) * days, 9);
  });
  it("uses a documented 30-day month including month-end", () => {
    expect(proratedRent(1800, "thirty", "2026-07-16", 0).amount).toBe(900);
    expect(proratedRent(1800, "thirty", "2026-07-31", 0).amount).toBe(60);
  });
  it("supports full month and zero custom amount", () => {
    expect(proratedRent(1800, "full", "2026-09-01", 0).amount).toBe(1800);
    expect(proratedRent(1800, "custom", "2026-09-01", 0).amount).toBe(0);
  });
  it("rejects impossible dates", () =>
    expect(() =>
      calculateRent({ ...rent, proration: "calendar", moveDate: "2027-02-29" }),
    ).toThrow());
  it("caps cash due at zero and reports unused credits", () => {
    const r = calculateRent({ ...rent, credits: 10000 });
    expect(r.moveIn).toBe(0);
    expect(r.unusedCredit).toBe(6400);
  });
  it("does not divide by zero income", () =>
    expect(calculateRent({ ...rent, income: 0 }).housingShare).toBeNull());
  it("reports housing costs already exceeding benchmark", () =>
    expect(calculateRent({ ...rent, utilities: 2000 }).benchmarkOverage).toBe(225));
  it("is monotonic with income", () => {
    for (let income = 0; income < 100000; income += 1000)
      expect(
        calculateRent({ ...rent, income: income + 1000 }).rentBenchmark,
      ).toBeGreaterThanOrEqual(calculateRent({ ...rent, income }).rentBenchmark);
  });
});
describe("electricity", () => {
  it("matches explicit monthly PDF fixture", () => {
    const r = calculateElectricity(energy);
    expect(r.monthlyKwh).toBe(225);
    expect(r.monthlyCost).toBe(41.49);
    expect(r.annualCost).toBe(497.88);
  });
  it("matches EnergyGuide fixture and multiplies quantity", () => {
    const a = { ...energy.appliances[0], mode: "annual" as const };
    expect(calculateAppliance(a, 18.44).annualCost).toBe(101.42);
    expect(calculateAppliance({ ...a, quantity: 2 }, 18.44).annualCost).toBe(202.84);
  });
  it("annualizes weekly schedules using 365.2425 days", () => {
    const r = calculateAppliance({ ...energy.appliances[0], schedule: "weekly", daysWeek: 7 }, 20);
    expect(r.annualKwh).toBeCloseTo(2739.31875, 8);
  });
  it("combines and sorts household items", () => {
    const r = calculateElectricity({
      ...energy,
      appliances: [
        { ...energy.appliances[0], id: "a", watts: 100 },
        { ...energy.appliances[0], id: "b", watts: 1500 },
      ],
    });
    expect(r.rows[0].id).toBe("b");
    expect(r.monthlyCost).toBeCloseTo(44.256, 9);
    expect(r.rows.reduce((s, a) => s + a.share, 0)).toBeCloseTo(100, 8);
  });
  it("zero use and zero rate are valid", () => {
    expect(calculateAppliance({ ...energy.appliances[0], hours: 0 }, 20).annualKwh).toBe(0);
    expect(calculateElectricity({ ...energy, rate: 0 }).monthlyCost).toBe(0);
  });
  it("has no NaN percentage when all use is zero", () =>
    expect(
      calculateElectricity({ ...energy, appliances: [{ ...energy.appliances[0], watts: 0 }] })
        .rows[0].share,
    ).toBe(0));
  it("compares an alternative without purchase advice", () => {
    const r = calculateElectricity({ ...energy, alternativeAnnualKwh: 550 });
    expect(r.comparison?.annualSavings).toBeCloseTo(396.46, 9);
  });
  it.each([25, -1, Infinity])("rejects invalid daily hours %s", (hours) =>
    expect(() =>
      calculateElectricity({ ...energy, appliances: [{ ...energy.appliances[0], hours }] }),
    ).toThrow(),
  );
  it("rejects an empty household", () =>
    expect(() => calculateElectricity({ ...energy, appliances: [] })).toThrow());
  it("cost is monotonic with watts and rate", () => {
    for (let w = 0; w < 5000; w += 100) {
      const a = { ...energy.appliances[0], watts: w };
      expect(calculateAppliance({ ...a, watts: w + 100 }, 20).annualCost).toBeGreaterThanOrEqual(
        calculateAppliance(a, 20).annualCost,
      );
      expect(calculateAppliance(a, 21).annualCost).toBeGreaterThanOrEqual(
        calculateAppliance(a, 20).annualCost,
      );
    }
  });
  it("contains complete dated EIA snapshot", () => {
    expect(rates.rates).toHaveLength(52);
    expect(new Set(rates.rates.map((r) => r.code)).size).toBe(52);
    // GitHub refreshes this file every month, so check its shape and range, not one month's price.
    expect(rates.rates.find((r) => r.code === "US")?.value).toBe(energyPrices.us.current);
    expect(rates.sourcePeriod).toMatch(/^20\d\d-(0[1-9]|1[0-2])$/);
    expect(rates.sourcePeriod >= "2026-10").toBe(true);
    expect(rates.lastUpdated > rates.sourcePeriod + "-28").toBe(true);
    expect(rates.rates.every((r) => r.value > 5 && r.value < 100)).toBe(true);
  });
});
describe("commute", () => {
  it("matches every PDF golden output", () => {
    const r = calculateCommute(commute);
    expect(r.officeDays).toBe(144);
    expect(r.miles).toBe(4320);
    expect(r.fuel).toBe(504);
    expect(r.parking).toBe(1440);
    expect(r.tolls).toBe(576);
    expect(r.wear).toBe(432);
    expect(r.direct).toBe(2952);
    expect(r.monthly).toBe(246);
    expect(r.hours).toBe(168);
    expect(r.timeCost).toBe(5040);
    expect(r.combined).toBe(7992);
    expect(r.combinedSaved).toBe(5328);
  });
  it("matches the five-day comparison", () => {
    const r = calculateCommute({ ...commute, days: 5 });
    expect(r.direct).toBe(4920);
    expect(r.hours).toBe(280);
    expect(r.combined).toBe(13320);
    expect(r.cashSaved).toBe(0);
  });
  it("supports zero office days and zero time value", () => {
    expect(calculateCommute({ ...commute, days: 0 }).direct).toBe(0);
    expect(calculateCommute({ ...commute, timeValue: 0 }).combined).toBe(2952);
  });
  it("caps reimbursement at actual modeled expense", () => {
    const r = calculateCommute({ ...commute, benefit: 10000 });
    expect(r.direct).toBe(0);
    expect(r.unusedBenefit).toBe(7048);
  });
  it("keeps fixed annual benefits consistent across schedules", () =>
    expect(calculateCommute({ ...commute, benefit: 1000 }).direct).toBe(1952));
  it("computes transit and take-home job-offer difference", () => {
    const r = calculateCommute({ ...commute, transitMonthly: 100, offerRaise: 5000 });
    expect(r.transit?.savings).toBe(1752);
    expect(r.offer?.net).toBe(3032);
  });
  it.each([0, -1, NaN, Infinity])("rejects invalid MPG %s", (mpg) =>
    expect(() => calculateCommute({ ...commute, mpg })).toThrow(),
  );
  it("direct cost and time do not decrease with office days", () => {
    const a = calculateCommute(commute).scenarios;
    for (let i = 1; i < a.length; i++) {
      expect(a[i].direct).toBeGreaterThan(a[i - 1].direct);
      expect(a[i].hours).toBeGreaterThan(a[i - 1].hours);
    }
  });
});
