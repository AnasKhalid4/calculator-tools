// @vitest-environment node
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { CostExamples } from "../components/cost-examples";
import { searchContent } from "../lib/search-content";
import { toolContent } from "../lib/content";
import { toolSources } from "../lib/sources";
import { payResult, payToolDefault } from "../lib/salary-tool";
import { calculatePay } from "../lib/calculations/salary";

// The pay calculator's page and results. The guides are tested in tests/guides.test.ts.
const pay = (over: Partial<typeof payToolDefault> = {}) =>
  calculatePay({ ...payToolDefault, ...over });

describe("salary to hourly tool page", () => {
  const answer = (q: string) => searchContent.salary.faq.find((f) => f.q === q)!.a;
  it("answers People-also-ask questions with independently checkable numbers", () => {
    expect(answer("How do I calculate my hourly rate from my salary?")).toContain(
      "$50,000 a year is $24.04 an hour",
    );
    expect((50000 / 2080).toFixed(2)).toBe("24.04");
    expect(answer("How do I calculate my hourly rate from my salary?")).toContain("pays $21.37");
    expect((50000 / 2340).toFixed(2)).toBe("21.37");
    expect(answer("What is a $40,000 salary per hour?")).toContain("$19.23 an hour");
    expect(answer("What is a $40,000 salary per hour?")).toContain("it’s $17.09");
    expect(answer("What is a $40,000 salary per hour?")).toContain("$1,538.46 a paycheck");
    expect((40000 / 26).toFixed(2)).toBe("1538.46");
    expect(answer("What is $70,000 a year hourly?")).toContain(
      "$33.65 an hour on a 2,080-hour year",
    );
    expect(answer("What is $70,000 a year hourly?")).toContain("$5,833.33 a month and $2,692.31");
    expect(answer("How much is $20 an hour a year?")).toContain(
      "$41,600.00 before tax at 40 hours a week for 52 paid weeks. With two unpaid weeks (50 paid) it’s $40,000.00; at 32 hours a week for 52 weeks it’s $33,280.00.",
    );
    expect(answer("How much is time and a half for $20 an hour?")).toContain(
      "pays $900.00 for the 45 hours at the regular rate, plus half the rate again for the 5 hours over 40 ($50.00), or $950.00 for the week: $49,400.00 a year",
    );
    expect(searchContent.salary.faq.length + toolContent.salary.faq.length).toBeGreaterThanOrEqual(
      5,
    );
    expect(searchContent.salary.title.length).toBeLessThanOrEqual(60);
    expect(searchContent.salary.description).toContain(
      "$28.85 an hour at 40 hours a week, $25.64 at 45",
    );
  });
  it("states only engine-backed figures in the context copy", () => {
    const guide = toolContent.salary.guide.join(" ");
    expect(guide).toContain("$20 an hour is $41,600 a year only at 40 hours for 52 paid weeks");
    expect(pay().annual).toBe(41600);
    expect(guide).toContain("two unpaid weeks take $1,600 off, and a 32-hour week takes a fifth");
    expect(pay().annual - pay({ weeks: 50 }).annual).toBe(1600);
    expect(pay({ hours: 32 }).annual / pay().annual).toBe(0.8);
  });
  it("cites its own sources and states the formula it uses", () => {
    expect(toolContent.salary.sources.map((key) => toolSources[key].url)).toEqual([
      "https://www.dol.gov/agencies/whd/overtime",
      "https://www.dol.gov/agencies/whd/overtime/salary-levels",
      "https://www.dol.gov/agencies/whd/fact-sheets/17a-overtime",
      "https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/",
      "https://www.irs.gov/individuals/tax-withholding-estimator",
    ]);
    expect(toolContent.salary.formula.join(" ")).toContain(
      "× weeks worked (paid weeks − paid weeks off)",
    );
    expect(toolContent.salary.formula.join(" ")).toContain("Per day = yearly ÷ paid weeks ÷ 5.");
    const cap = payResult({ ...payToolDefault, hours: 50, overtime: "federal", weeksOff: 3 }).table!
      .caption;
    expect(cap).toContain("3 weeks off paid without overtime");
  });
  it("pays no overtime premium in paid weeks off, and shows math a reader can redo", () => {
    // 20 × 50 × 52 = 52,000 straight + 10 × 10 × 49 worked weeks = 4,900 premium.
    const off = payResult({
      ...payToolDefault,
      hours: 50,
      overtime: "federal",
      weeksOff: 3,
    });
    expect(off.primary).toBe(56900);
    expect(off.math[2]).toBe(
      "Yearly pay = $1,100.00 × 49 weeks worked + $1,000.00 × 3 weeks off = $56,900.00.",
    );
    expect(1100 * 49 + 1000 * 3).toBe(56900);
    // 18.75 × 43 = 806.25; + 3 × 18.75 × 0.5 = 28.125; 834.375 × 52 = 43,387.50.
    const odd = payResult({ ...payToolDefault, amount: 18.75, hours: 43, overtime: "federal" });
    expect(odd.math[0]).toContain("= $28.125. Total $834.375.");
    expect(odd.math[1]).toBe("Yearly pay = $834.375 × 52 weeks = $43,387.50.");
    // Overtime chosen but no hours over 40: no overtime rows, no "overtime included" label.
    const under = payResult({ ...payToolDefault, hours: 38, overtime: "federal" });
    expect(under.metrics[0].label).toBe("Per paid hour");
    expect(under.breakdown.some((b) => /Overtime/.test(b.label))).toBe(false);
    expect(under.insights.some((b) => /Overtime/.test(b.label))).toBe(false);
    // Singular units and the per-day row.
    const one = payResult({ ...payToolDefault, hours: 1, weeks: 1 });
    expect(one.math[0]).toBe("Paid hours a year = 1 hour × 1 week = 1 hour.");
    expect(payResult(payToolDefault).insights).toContainEqual({
      label: "Per day, 5-day week (average)",
      value: "$160.00",
    });
    // Fixed paychecks: fewer paid weeks change only the hourly figure, and the page says so.
    const biweekly = payResult({ ...payToolDefault, amount: 2000, period: "biweek", weeks: 50 });
    expect(biweekly.metrics[1].value).toBe("$52,000.00");
    expect(biweekly.warnings.join(" ")).toContain(
      "paid weeks below 52 change only the pay per paid hour, not the yearly pay",
    );
  });
  it("renders the tool's cost-example tables from the engine", () => {
    const html = renderToStaticMarkup(CostExamples({ id: "salary" }));
    const cells = [...html.matchAll(/<t[dh][^>]*>([^<]*)<\/t[dh]>/g)].map((m) => m[1]);
    // $15, $20, $25, $30 an hour × (40 × 52, 40 × 50, 32 × 52).
    for (const w of [15, 20, 25, 30])
      for (const [h, wk] of [
        [40, 52],
        [40, 50],
        [32, 52],
      ])
        expect(cells).toContain(
          "$" + (w * h * wk).toLocaleString("en-US", { minimumFractionDigits: 2 }),
        );
    // Salaries ÷ 2,080, ÷ 2,340 and ÷ 26.
    for (const s of [40000, 50000, 60000, 75000, 100000])
      for (const d of [2080, 2340, 26])
        expect(cells).toContain(
          "$" +
            (Math.round((s / d) * 100) / 100).toLocaleString("en-US", {
              minimumFractionDigits: 2,
            }),
        );
  });
  it("opens on the labeled example and shows the three brief scenarios", () => {
    const opening = payResult(payToolDefault);
    expect([opening.label, opening.primary, opening.unit]).toEqual([
      "Your $20.00 an hour",
      41600,
      "a year before tax",
    ]);
    const salaried = payResult({
      ...payToolDefault,
      amount: 60000,
      period: "year",
      hours: 45,
      weeksOff: 3,
      unpaidHours: 5,
    });
    expect(salaried.metrics.map((m) => m.value)).toEqual([
      "$25.64",
      "$60,000.00",
      "$5,000.00",
      "$2,307.69",
    ]);
    expect(salaried.insights[0]).toEqual({ label: "Per hour you actually work", value: "$24.49" });
    const overtime = payResult({
      ...payToolDefault,
      amount: 18,
      hours: 45,
      weeks: 50,
      overtime: "federal",
    });
    expect(overtime.metrics.map((m) => m.value)).toEqual([
      "$19.00",
      "$42,750.00",
      "$3,562.50",
      "$1,644.23",
    ]);
    // Metric labels line up across modes, so saved scenarios compare row by row.
    expect(opening.metrics.map((m) => m.label)).toEqual(salaried.metrics.map((m) => m.label));
  });
});
