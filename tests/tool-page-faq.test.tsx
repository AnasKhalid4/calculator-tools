// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { searchContent, salaryFor1500Rent } from "../lib/search-content";
import { calculateRent } from "../lib/calculations/rent";
import { rentDefault } from "../lib/defaults";
import { resultFor } from "../lib/results";
import { Calculator } from "../components/calculator/calculator";
afterEach(cleanup);

const answer = (id: keyof typeof searchContent, q: string) =>
  searchContent[id].faq.find((f) => f.q === q)!.a;

describe("tool page answers to People-also-ask questions", () => {
  it("prices the rent questions with the rent engine and the page's example inputs", () => {
    expect(answer("rent", "How much rent can you afford making $70,000 a year?")).toContain(
      "30% is $1,750 a month for total housing",
    );
    expect(answer("rent", "How much rent can you afford making $70,000 a year?")).toContain(
      "$1,525 is left for rent. On $100,000 the same inputs leave $2,275.",
    );
    // (1,500 + 200 + 25) × 12 ÷ 0.30, checked independently of the helper.
    expect(salaryFor1500Rent).toBe(69000);
    expect(
      calculateRent({ ...rentDefault, income: salaryFor1500Rent, rent: 1500 }).rentBenchmark,
    ).toBe(1500);
    expect(answer("rent", "What salary do I need to afford $1,500 rent?")).toContain(
      "$1,500 of rent needs $69,000 a year in gross income",
    );
    const hourly = answer("rent", "Can I afford $1,000 rent making $20 an hour?");
    expect(hourly).toContain("$20 an hour is $3,466.67 a month before tax");
    expect(hourly).toContain("$1,040 for total housing, which leaves $815 for rent");
    expect(hourly).toContain("At 48 paid weeks it leaves $735.");
    expect(hourly).toContain("On both schedules $1,000 is above that benchmark");
  });

  it("cites HUD's cost-burden bands without calling 30% a rule or a limit", () => {
    const text = answer("rent", "What is the 30% rent rule?");
    expect(text).toContain("30 to 50 percent of income as moderate and above 50 percent as severe");
    expect(text).toContain("checked September 23, 2026");
    expect(text).toContain("not a legal limit or a landlord's approval rule");
  });

  it("prices the monthly commute question with the commute engine", () => {
    const text = answer("commute", "How do I calculate my monthly commute cost?");
    // 15 × 2 × 3 × 48 = 4,320 mi; 4,320 ÷ 30 × 3.50 = 504; + 144 days × (10 + 4) + 432 wear = 2,952.
    expect(text).toContain("you drive 4,320 miles a year");
    expect(text).toContain("fuel is $504.00");
    expect(text).toContain("the year costs $2,952.00, or $246.00 a month");
  });

  it("prices the fix-or-replace question with the car engine, to the cent", () => {
    const text = answer("car", "Is it cheaper to fix or replace a car?");
    expect(text).toContain("keeping the car costs $13,640.00 and replacing it $17,237.50");
    expect(text).toContain("so repairing costs $3,597.50 less");
  });

  it("labels the rent result in plain words", () => {
    expect(resultFor("rent", rentDefault).label).toBe(
      "Rent that keeps housing at 30% of gross income",
    );
  });
});

describe("answer-first form order", () => {
  it("puts the Calculate button before the optional input-quality and preference sections", () => {
    const { container } = render(<Calculator id="commute" />);
    const button = screen.getByRole("button", { name: /Calculate my estimate/ });
    const quality = screen.getByText("How well do you know these inputs?");
    const preferences = screen.getByText("Remember useful preferences (optional)");
    const follows = (a: Node, b: Node) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(follows(button, quality)).toBe(true);
    expect(follows(button, preferences)).toBe(true);
    expect(container.querySelector("#result")).toHaveAttribute("aria-labelledby", "result-heading");
  });
});

describe("tool opening values", () => {
  it("opens the tools on the dated EIA U.S. rate and no time value, leaving guide fixtures alone", async () => {
    const { defaults, electricityDefault, commuteDefault } = await import("../lib/defaults");
    const snapshot = (await import("../data/eia-residential-electricity-rates.json")).default;
    const us = snapshot.rates.find((r) => r.code === "US")!.value;
    expect(defaults.electricity).toMatchObject({ rate: us, rateSource: "state", state: "US" });
    expect(defaults.commute.timeValue).toBe(0);
    // Eight guides spread these fixtures; their published figures depend on them.
    expect(electricityDefault.rate).toBe(18.44);
    expect(electricityDefault.rateSource).toBe("bill");
    expect(commuteDefault.timeValue).toBe(30);
    expect(resultFor("commute", defaults.commute).metrics[3].value).toBe(
      "Add a time value (optional)",
    );
  });

  it("prices the space-heater answer at the opening rate", () => {
    const text = answer("electricity", "How much does a 1,500-watt space heater cost to run?");
    // 1.5 kWh × $0.1831 = $0.27465 an hour; 1.5 × 5 × 30 = 225 kWh × $0.1831 = $41.1975.
    expect(text).toContain("18.31 cents per kWh for July 2026");
    expect(text).toContain("$0.2747 per operating hour");
    expect(text).toContain("uses 225 kWh and costs $41.20 a month");
    expect(answer("electricity", "How do you calculate electricity cost?")).not.toMatch(/^Yes/);
  });
});
