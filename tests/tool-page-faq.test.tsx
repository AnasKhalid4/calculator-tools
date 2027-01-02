// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { CostExamples } from "../components/cost-examples";
import "@testing-library/jest-dom/vitest";
import { searchContent, salaryFor1500Rent } from "../lib/search-content";
import { calculateRent } from "../lib/calculations/rent";
import { rentDefault } from "../lib/defaults";
import { resultFor } from "../lib/results";
import { Calculator } from "../components/calculator/calculator";
import { TripCalculator } from "../components/calculator/trip-calculator";
import { SalaryCalculator } from "../components/calculator/salary-calculator";
import { MileageCalculator } from "../components/calculator/mileage-calculator";
import { SplitCalculator } from "../components/calculator/split-calculator";
import { EvCalculator } from "../components/calculator/ev-calculator";
import { mileageForm, mileageToolDefault } from "../lib/mileage-tool";
import { evForm, evToolDefault } from "../lib/ev-tool";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { eiaPeriodLabel } from "../lib/eia-period";
import { formFields, forms } from "../lib/form-specs";
import { payForm, payToolDefault } from "../lib/salary-tool";
import { tripFields, tripToolDefault } from "../lib/trip-tool";
import { allTools as tools } from "../lib/catalog";
import { toolContent } from "../lib/content";
import { toolSources } from "../lib/sources";
import { carDefault, commuteDefault } from "../lib/defaults";
import snapshot from "../data/eia-residential-electricity-rates.json";
import policy from "../data/seo-automation-policy.json";
afterEach(cleanup);

const answer = (id: keyof typeof searchContent, q: string) =>
  searchContent[id].faq.find((f) => f.q === q)!.a;

describe("tool page answers to People-also-ask questions", () => {
  it("prices the rent questions with the rent engine and the page's example inputs", () => {
    // 70,000 ÷ 12 × 0.30 = 1,750, less 200 + 25 = 1,525; 100,000 ÷ 12 × 0.30 − 225 = 2,275.
    const at70k = answer("rent", "How much rent can you afford making $70,000 a year?");
    expect(at70k).toMatch(/^About \$1,525 a month, if rent, utilities and renters insurance/);
    expect(at70k).toContain("30% of $70,000 is $1,750 a month");
    expect(at70k).toContain("On $100,000 a year it’s $2,275.");
    // (1,500 + 200 + 25) × 12 ÷ 0.30, checked independently of the helper.
    expect(salaryFor1500Rent).toBe(69000);
    expect(
      calculateRent({ ...rentDefault, income: salaryFor1500Rent, rent: 1500 }).rentBenchmark,
    ).toBe(1500);
    expect(answer("rent", "What salary do I need to afford $1,500 rent?")).toContain(
      "$69,000 a year before tax",
    );
    const hourly = answer("rent", "Can I afford $1,000 rent making $20 an hour?");
    // 20 × 40 × 52 ÷ 12 = 3,466.67; × 0.30 = 1,040; − 225 = 815. At 48 weeks: 960 − 225 = 735.
    expect(hourly).toMatch(/^Not within 30% of your pay, even at full-time hours\./);
    expect(hourly).toContain("you earn $3,466.67 a month before tax");
    expect(hourly).toContain("30% of that is $1,040, which leaves $815 for rent");
    expect(hourly).toContain("With 48 paid weeks it leaves $735.");
    // 900 + 1,800 + 300 + 1,800 + 50 + 200 + 150 + 500 = 5,700, as in the cost example above it.
    const move = answer("rent", "How much money do I need to move into an apartment?");
    expect(move).toContain("a $1,800 apartment takes $5,700 before you get the keys");
    expect(renderToStaticMarkup(CostExamples({ id: "rent" }))).toContain("<strong>$5,700</strong>");
  });

  it("cites HUD's cost-burden bands without calling 30% a rule or a limit", () => {
    const text = answer("rent", "What is the 30% rent rule?");
    expect(text).toContain(
      "30 to 50 percent of income a moderate burden and more than 50 percent a severe one",
    );
    expect(text).toContain("checked September 23, 2026");
    expect(text).toContain("It isn’t a law or a landlord’s approval rule");
  });

  it("prices the monthly commute question with the commute engine", () => {
    const text = answer("commute", "How do I calculate my monthly commute cost?");
    // 15 × 2 × 3 × 48 = 4,320 mi; 4,320 ÷ 30 × 3.50 = 504; + 144 days × (10 + 4) + 432 wear = 2,952.
    expect(text).toContain("is 4,320 miles a year");
    expect(text).toContain("gas is $504.00");
    expect(text).toContain("the year costs $2,952.00");
    expect(text).toContain("In this page’s example that’s $246.00 a month");
    // Five days: 2,952 ÷ 3 × 5 = 4,920. Two fewer days save 1,968 and 96 days × 70 min = 112 hours.
    expect(answer("commute", "How much does a hybrid work schedule save on commuting?")).toContain(
      "going in 3 days a week instead of five saves $1,968 a year and 112 hours of travel",
    );
  });

  it("prices the fix-or-replace question with the car engine, to the cent", () => {
    const text = answer("car", "Is it cheaper to fix or replace a car?");
    expect(text).toContain("fixing is cheaper by $3,597.50 over 3 years");
    expect(text).toContain("Keeping the car with a $3,000 repair costs $13,640.00");
    expect(text).toContain("replacing it with a $22,000 car costs $17,237.50");
  });

  it("labels the rent result in plain words", () => {
    expect(resultFor("rent", rentDefault).label).toBe(
      "Rent that keeps housing at 30% of gross income",
    );
  });
});

describe("calculator layout", () => {
  const forms_ = {
    car: <Calculator id="car" />,
    rent: <Calculator id="rent" />,
    electricity: (
      <QueryClientProvider client={new QueryClient()}>
        <Calculator id="electricity" />
      </QueryClientProvider>
    ),
    commute: <Calculator id="commute" />,
    trip: <TripCalculator />,
    salary: <SalaryCalculator />,
    mileage: <MileageCalculator />,
    split: <SplitCalculator />,
    ev: <EvCalculator />,
  };
  const follows = (a: Node, b: Node) =>
    Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  it.each(tools.map((t) => t.id))(
    "%s: a few main inputs, then the result, then everything else",
    (id) => {
      const { container } = render(forms_[id]);
      const main = container.querySelector(".calculator-form")!;
      const more = container.querySelector(".calculator-more")!;
      const result = container.querySelector("#result")!;
      const inputs = main.querySelectorAll("input, select").length;
      expect(inputs).toBeGreaterThanOrEqual(5);
      expect(inputs).toBeLessThanOrEqual(9);
      const button = screen.getByRole("button", { name: /Calculate my estimate/ });
      expect(main.contains(button)).toBe(true);
      expect(follows(button, result)).toBe(true);
      expect(follows(result, more)).toBe(true);
      expect(more).toHaveTextContent("How well do you know these inputs?");
      expect(more).toHaveTextContent("Remember useful preferences (optional)");
      expect(result).toHaveAttribute("aria-labelledby", "result-heading");
      // One form holds both parts, so either button calculates with every input.
      expect(container.querySelectorAll("form")).toHaveLength(1);
      expect(main.closest("form")).toBe(more.closest("form"));
    },
  );
  it("offers an input for every value the calculators use", () => {
    const keys = (fields: { key: string }[]) => fields.map((f) => f.key).sort();
    expect(keys(formFields(forms.car))).toEqual(Object.keys(carDefault).sort());
    expect(keys(formFields(forms.rent))).toEqual(Object.keys(rentDefault).sort());
    expect(keys(formFields(forms.commute))).toEqual(Object.keys(commuteDefault).sort());
    expect(keys(formFields(payForm))).toEqual(Object.keys(payToolDefault).sort());
    expect(keys(formFields(mileageForm))).toEqual(Object.keys(mileageToolDefault).sort());
    expect(
      [...keys(formFields(evForm)), "state", "rateSource", "rate", "gasSource", "gas"].sort(),
    ).toEqual(Object.keys(evToolDefault).sort());
    expect(
      [...keys([...tripFields.drive, ...tripFields.payers]), "gas", "priceArea"].sort(),
    ).toEqual(Object.keys(tripToolDefault).sort());
  });
});

describe("tool pages", () => {
  it("cite sources that exist, each checked on a real date", () => {
    for (const tool of tools) {
      expect(toolContent[tool.id].sources.length).toBeGreaterThan(0);
      for (const key of toolContent[tool.id].sources) {
        expect(toolSources[key].url).toMatch(/^https:\/\//);
        expect(toolSources[key].checked).toMatch(/^20\d\d-(0[1-9]|1[0-2])-\d\d$/);
        expect(Date.parse(toolSources[key].checked)).toBeLessThanOrEqual(Date.now());
      }
    }
    // Nothing is listed that no calculator uses.
    const used = new Set(tools.flatMap((t) => toolContent[t.id].sources));
    expect(Object.keys(toolSources).sort()).toEqual([...used].sort());
  });
  it("match the titles and descriptions the search automation compares with", () => {
    for (const tool of tools) {
      const page = policy.pages.find((p) => p.path === "/tools/" + tool.slug)!;
      expect(page.before).toEqual({
        title: searchContent[tool.id].title,
        description: searchContent[tool.id].description,
      });
    }
  });
});

describe("tool opening values", () => {
  it("opens the tools on the dated EIA U.S. rate and no time value, leaving guide fixtures alone", async () => {
    const { defaults, electricityDefault, commuteDefault } = await import("../lib/defaults");
    const snapshot = (await import("../data/eia-residential-electricity-rates.json")).default;
    const us = snapshot.rates.find((r) => r.code === "US")!.value;
    expect(defaults.electricity).toMatchObject({ rate: us, rateSource: "state", state: "US" });
    expect(defaults.commute.timeValue).toBe(0);
    // Some guides start from these fixtures.
    expect(electricityDefault.rateSource).toBe("bill");
    expect(commuteDefault.timeValue).toBe(30);
    expect(resultFor("commute", defaults.commute).metrics[3].value).toBe(
      "Add a time value (optional)",
    );
  });

  it("prices the space-heater answer at the opening rate", () => {
    const text = answer("electricity", "How much does a 1,500-watt space heater cost to run?");
    // 1.5 kWh an hour; 1.5 × 5 × 30 = 225 kWh a month, at EIA's U.S. average.
    const cents = snapshot.rates.find((r) => r.code === "US")!.value;
    expect(text).toContain(`${cents}¢ per kWh for ${eiaPeriodLabel}`);
    expect(text).toContain(`About ${Math.round(1.5 * cents)} cents an hour`);
    // In whole ten-thousandths of a dollar, so an exact half rounds up as it does on paper.
    const hour = Math.round((Math.round(cents * 100) * 15) / 10) / 10000;
    expect(text).toContain(`1.5 kWh × $${(cents / 100).toFixed(4)} = $${hour.toFixed(4)}`);
    expect(text).toContain(
      `uses 225 kWh and costs $${(Math.round(Math.round(cents * 100) * 2.25) / 100).toFixed(2)}.`,
    );
    expect(answer("electricity", "How do you calculate electricity cost?")).not.toMatch(/^Yes/);
  });
});
