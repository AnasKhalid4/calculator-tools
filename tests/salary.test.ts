import { describe, it, expect } from "vitest";
import { annualFromHourly } from "../lib/calculations/pay";
import { calculateRent } from "../lib/calculations/rent";
import { rentDefault } from "../lib/defaults";
import {
  calculatePay,
  annualPay,
  periodsPerYear,
  weekdaysInYear,
  perHourOf,
  breakEvenHourly,
} from "../lib/calculations/salary";
import { paySchema, type PayInput } from "../lib/validation/pay-schema";

const pay = (over: Partial<PayInput> = {}): PayInput => ({
  amount: 20,
  period: "hour",
  hours: 40,
  weeks: 52,
  overtime: "none",
  weeksOff: 0,
  unpaidHours: 0,
  ...over,
});
const cents = (n: number) => Math.round(n * 100) / 100;

describe("shared hourly → yearly pay formula", () => {
  it("is rate × hours a week × paid weeks, in exact decimal arithmetic", () => {
    expect(annualFromHourly(20, 40, 52).toNumber()).toBe(41600);
    expect(annualFromHourly(18, 33.8, 48).toNumber()).toBe(29203.2);
    expect(annualFromHourly(7.25, 40, 52).toNumber()).toBe(15080);
  });
  it("gives the rent tool the monthly income it always reported", () => {
    // Golden values from tests/calculations.test.ts.
    expect(calculateRent({ ...rentDefault, income: 37.5, incomePeriod: "hourly" }).gross).toBe(
      6000,
    );
    expect(
      calculateRent({
        ...rentDefault,
        income: 18,
        incomePeriod: "hourly",
        hours: 40,
        weeks: 52,
      }).gross,
    ).toBe(3120);
  });
  it("gives the same monthly pay as the rent tool for the same wage, hours and weeks", () => {
    for (const [amount, hours, weeks] of [
      [20, 40, 52],
      [18, 33.8, 48],
      [22.37, 45.5, 50.5],
      [7.25, 20, 26],
    ])
      expect(calculatePay(pay({ amount, hours, weeks })).monthly).toBe(
        calculateRent({ ...rentDefault, income: amount, incomePeriod: "hourly", hours, weeks })
          .gross,
      );
  });
});

describe("salary ↔ hourly", () => {
  // The three scenarios in the Tool Design Brief, worked by hand on 27 Sep 2026.
  it("scenario 1: $20 an hour, 40 hours, 52 paid weeks", () => {
    const r = calculatePay(pay());
    expect(r.paidHours).toBe(2080);
    expect(r.annual).toBe(41600);
    expect(cents(r.monthly)).toBe(3466.67);
    expect(r.biweekly).toBe(1600);
    expect(r.weeklyAverage).toBe(800);
    expect(r.perPaidHour).toBe(20);
    expect(r.standardHourly).toBe(20);
    expect(r.overtimeYearly).toBe(0);
  });
  it("scenario 2: $60,000 a year, 45 hours, 3 paid weeks off, a 5-hour weekly commute", () => {
    const r = calculatePay(
      pay({ amount: 60000, period: "year", hours: 45, weeksOff: 3, unpaidHours: 5 }),
    );
    expect(r.annual).toBe(60000);
    expect(r.paidHours).toBe(2340);
    expect(r.perPaidHour.toFixed(4)).toBe("25.6410");
    expect(r.workedWeeks).toBe(49);
    expect(r.workedHours).toBe(2450);
    expect(r.perWorkedHour.toFixed(4)).toBe("24.4898");
    expect(r.standardHourly.toFixed(4)).toBe("28.8462");
    expect(r.monthly).toBe(5000);
    expect(r.biweekly.toFixed(4)).toBe("2307.6923");
    expect(r.semimonthly).toBe(2500);
  });
  it("scenario 3: $18 an hour, 45 hours, 50 paid weeks, federal overtime", () => {
    const r = calculatePay(pay({ amount: 18, hours: 45, weeks: 50, overtime: "federal" }));
    expect(r.straightWeek).toBe(810);
    expect(r.overtimeHours).toBe(5);
    expect(r.perPaidWeek).toBe(855);
    expect(r.annual).toBe(42750);
    expect(r.monthly).toBe(3562.5);
    expect(r.perPaidHour).toBe(19);
    expect(r.overtimeYearly).toBe(2250);
    expect(calculatePay(pay({ amount: 18, hours: 45, weeks: 50 })).annual).toBe(40500);
  });
});

describe("pay units and edge cases", () => {
  it("turns each pay unit into a year", () => {
    expect(periodsPerYear("week", 50).toNumber()).toBe(50);
    expect(periodsPerYear("biweek", 50).toNumber()).toBe(26);
    expect(periodsPerYear("semimonth", 50).toNumber()).toBe(24);
    expect(periodsPerYear("month", 50).toNumber()).toBe(12);
    expect(periodsPerYear("year", 50).toNumber()).toBe(1);
    expect(annualPay(pay({ amount: 800, period: "week" }))).toEqual(annualPay(pay()));
    expect(calculatePay(pay({ amount: 1600, period: "biweek" })).annual).toBe(41600);
    expect(calculatePay(pay({ amount: 5000, period: "month" })).annual).toBe(60000);
    expect(calculatePay(pay({ amount: 2500, period: "semimonth" })).annual).toBe(60000);
  });
  it("pays a week's pay only for paid weeks, and a weekly paycheck back as the hourly rate", () => {
    const r = calculatePay(pay({ amount: 800, period: "week", weeks: 50 }));
    expect(r.annual).toBe(40000);
    expect(r.perPaidHour).toBe(20);
  });
  it("adds overtime only above 40 hours, and only to hourly pay", () => {
    expect(calculatePay(pay({ hours: 40, overtime: "federal" })).overtimeYearly).toBe(0);
    expect(calculatePay(pay({ hours: 39.5, overtime: "federal" })).annual).toBe(41080);
    expect(calculatePay(pay({ hours: 40.5, overtime: "federal" })).annual).toBe(42380);
    // A salary with the overtime choice left on is unchanged: the option is for hourly pay.
    const salary = pay({ amount: 60000, period: "year", hours: 50, overtime: "federal" });
    expect(calculatePay(salary).annual).toBe(60000);
    expect(calculatePay(salary).overtimeYearly).toBe(0);
  });
  it("earns overtime only in weeks worked, never in paid weeks off", () => {
    const r = calculatePay(pay({ hours: 50, overtime: "federal", weeksOff: 3 }));
    expect(r.overtimeYearly).toBe(4900); // 10 × $10 premium × 49 worked weeks
    expect(r.annual).toBe(56900); // 20 × 50 × 52 + 4,900
    expect(r.workedWeekPay).toBe(1100);
    expect(calculatePay(pay({ hours: 50, overtime: "none", weeksOff: 3 })).annual).toBe(52000);
    // Without overtime, paid weeks off still leave pay unchanged.
    expect(calculatePay(pay({ weeksOff: 3 })).annual).toBe(41600);
    expect(calculatePay(pay({ weeks: 50 })).perWorkday).toBe(160);
  });
  it("raises pay per hour worked with paid time off and lowers it with unpaid hours", () => {
    const base = calculatePay(pay({ amount: 60000, period: "year" }));
    expect(base.perWorkedHour).toBe(base.perPaidHour);
    expect(calculatePay(pay({ amount: 60000, period: "year", weeksOff: 4 })).perWorkedHour).toBe(
      31.25,
    );
    expect(
      calculatePay(pay({ amount: 60000, period: "year", unpaidHours: 10 })).perWorkedHour.toFixed(
        4,
      ),
    ).toBe("23.0769");
  });
  it("lists the same pay at other weekly hours, including the visitor's own", () => {
    const rows = calculatePay(pay({ hours: 37.5 })).hoursRows;
    expect(rows.map((r) => r.hours)).toEqual([20, 25, 30, 32, 35, 37.5, 40, 45, 50, 55, 60]);
    expect(rows.find((r) => r.hours === 32)!.annual).toBe(33280);
    const ot = calculatePay(pay({ overtime: "federal" })).hoursRows;
    expect(ot.find((r) => r.hours === 50)!.annual).toBe(57200);
    const salary = calculatePay(pay({ amount: 60000, period: "year" })).hoursRows;
    expect(salary.find((r) => r.hours === 50)!.perHour.toFixed(4)).toBe("23.0769");
    expect(salary.every((r) => r.annual === 60000)).toBe(true);
  });
  it("rejects impossible inputs", () => {
    for (const bad of [
      { amount: 0 },
      { amount: -5 },
      { amount: 10000001 },
      { hours: 0 },
      { hours: 169 },
      { weeks: 0 },
      { weeks: 53 },
      { weeksOff: -1 },
      { weeksOff: 52 },
      { unpaidHours: -1 },
      { hours: 100, unpaidHours: 69 },
      { amount: Number.NaN },
    ])
      expect(paySchema.safeParse(pay(bad)).success, JSON.stringify(bad)).toBe(false);
    expect(paySchema.safeParse(pay({ hours: 100, unpaidHours: 68 })).success).toBe(true);
    expect(paySchema.safeParse(pay({ weeks: 50, weeksOff: 49.5 })).success).toBe(true);
  });
});

describe("helpers the pay guides use", () => {
  it("counts weekdays on the U.S. calendar", () => {
    // 2026 and 2027 start on a Thursday and a Friday: 52 weeks + 1 weekday = 261.
    // 2028 is a leap year that starts on a Saturday: 52 weeks + Saturday and Sunday = 260.
    expect(weekdaysInYear(2026)).toBe(261);
    expect(weekdaysInYear(2027)).toBe(261);
    expect(weekdaysInYear(2028)).toBe(260);
    expect(weekdaysInYear(2032)).toBe(262); // leap year starting on a Thursday
  });
  it("spreads a salary over any number of hours", () => {
    expect(perHourOf(60000, 2080).toFixed(4)).toBe("28.8462");
    expect(perHourOf(60000, 2087).toFixed(4)).toBe("28.7494");
    expect(perHourOf(60000, 2088).toFixed(4)).toBe("28.7356");
    expect(perHourOf(60000, 2000).toNumber()).toBe(30);
  });
  it("finds the hourly wage that matches a salary, with and without overtime", () => {
    expect(breakEvenHourly(60000, 40, 52, "federal").toFixed(4)).toBe("28.8462");
    // 45 hours with 5 at time and a half count as 47.5 paid hours a week.
    expect(breakEvenHourly(60000, 45, 52, "federal").toFixed(4)).toBe("24.2915");
    expect(breakEvenHourly(60000, 50, 52, "federal").toFixed(4)).toBe("20.9790");
    expect(breakEvenHourly(60000, 45, 52, "none").toFixed(4)).toBe("25.6410");
    // Round trip: the break-even wage, paid with overtime, returns the salary.
    const wage = breakEvenHourly(60000, 45, 52, "federal").toNumber();
    expect(
      Math.round(calculatePay(pay({ amount: wage, hours: 45, overtime: "federal" })).annual),
    ).toBe(60000);
  });
});
