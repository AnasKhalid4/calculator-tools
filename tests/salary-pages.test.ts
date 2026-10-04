// @vitest-environment node
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { CostExamples } from "../components/cost-examples";
import { guides, guideForTool, type Guide } from "../lib/guides";
import { guideExample } from "../lib/guide-examples";
import { searchContent } from "../lib/search-content";
import { toolContent, sourceRegistry } from "../lib/content";
import { tools } from "../lib/catalog";
import { payResult, payToolDefault } from "../lib/salary-tool";
import { calculatePay } from "../lib/calculations/salary";
import { calculateRent } from "../lib/calculations/rent";
import { rentDefault } from "../lib/defaults";
import {
  workHoursGuide,
  federalHolidays2027,
  holidayWeekdays2027,
  opm2027Count,
} from "../lib/work-hours-guide";
import { twentyAnHourGuide } from "../lib/twenty-an-hour-guide";
import { sixtyThousandGuide } from "../lib/sixty-thousand-guide";
import { hourlyVsSalaryGuide, offerA, offerB, offerBShort } from "../lib/hourly-vs-salary-guide";

const week: Guide[] = [hourlyVsSalaryGuide, sixtyThousandGuide, twentyAnHourGuide, workHoursGuide];
const text = (g: Guide) =>
  [
    g.title,
    g.description,
    g.intro,
    ...(g.quickAnswer ?? []),
    ...g.sections.flatMap((s) => [
      s.heading,
      ...s.paragraphs,
      ...(s.checklist ?? []),
      ...(s.table ? [s.table.caption, ...s.table.rows.flat(), ...s.table.notes] : []),
    ]),
    ...g.sources.map((s) => s.context),
  ].join("\n");
const rows = (g: Guide, id: string) => g.sections.find((s) => s.id === id)!.table!.rows;
const pay = (over: Partial<typeof payToolDefault> = {}) =>
  calculatePay({ ...payToolDefault, ...over });

describe("week-02 guides", () => {
  it("registers the four guides with unique slugs, dates, images, sources and the AI line", () => {
    expect(guides.filter((g) => g.tool === "salary")).toEqual(week);
    expect(guideForTool("salary")).toBe(hourlyVsSalaryGuide);
    expect(new Set(guides.map((g) => g.slug)).size).toBe(guides.length);
    for (const g of week) {
      expect(g.title.length).toBeLessThanOrEqual(60);
      expect(g.description.length).toBeLessThanOrEqual(160);
      expect(g.image?.src).toBe(`/images/guides/${g.slug}.webp`);
      // The owner-made originals: 1672×941, except hourly-vs-salary at 1671×941.
      expect([g.image?.width, g.image?.height]).toEqual([
        g === hourlyVsSalaryGuide ? 1671 : 1672,
        941,
      ]);
      expect(g.reviewed).toBe("2026-10-04");
      expect(text(g)).toMatch(/AI-assisted research and drafting/);
      expect(text(g)).not.toMatch(/coming soon|TODO|TBD|placeholder|lorem/i);
      for (const s of g.sections) {
        for (const row of s.table?.rows ?? []) expect(row).toHaveLength(s.table!.headers.length);
        for (const i of s.sourceIndexes ?? []) expect(g.sources[i]?.url).toMatch(/^https:\/\//);
        // Links stay inside this week and earlier weeks (all published or in this release).
        for (const l of s.links ?? [])
          expect(
            l.href.startsWith("/guides/")
              ? guides.some((x) => l.href === "/guides/" + x.slug)
              : tools.some((t) => l.href.startsWith("/tools/" + t.slug)),
            l.href,
          ).toBe(true);
      }
      expect(g.sections.some((s) => s.example)).toBe(true);
    }
  });

  it("work hours: calendar counts, OPM holidays and divisors", () => {
    // OPM's 11 dates for 2027, plus New Year's Day 2028 observed on Fri Dec 31, 2027 (OPM 2028).
    expect(federalHolidays2027).toHaveLength(12);
    expect(opm2027Count).toBe(11);
    expect(holidayWeekdays2027).toBe(12);
    const weekday = (iso: string) => new Date(iso + "T12:00:00Z").getUTCDay();
    // Juneteenth, July 4, Christmas 2027 and New Year's Day 2028 fall on weekends.
    expect(["2027-06-19", "2027-07-04", "2027-12-25", "2028-01-01"].map(weekday)).toEqual([
      6, 0, 6, 6,
    ]);
    expect(federalHolidays2027.every(([iso]) => iso.startsWith("2027-"))).toBe(true);
    expect(rows(workHoursGuide, "a-schedule-not-a-calendar")).toEqual([
      ["2026", "261", "2,088"],
      ["2027", "261", "2,088"],
      ["2028", "260", "2,080"],
    ]);
    // 261 − 12 = 249 days = 1,992 hours; − 10 vacation days = 239 days = 1,912 hours.
    expect(rows(workHoursGuide, "why-2087")).toEqual([
      ["2,080", "40 hours × 52 weeks", "$28.85"],
      ["2,087", "OPM’s divisor for federal pay", "$28.75"],
      ["2,088", "2027 weekdays × 8 hours", "$28.74"],
      ["1,992", "2027 weekdays less 12 federal holiday dates", "$30.12"],
      ["1,912", "…and less 10 vacation days", "$31.38"],
    ]);
    expect((60000 / 1992).toFixed(2)).toBe("30.12");
    expect((60000 / 1912).toFixed(2)).toBe("31.38");
    // Every row: hours a week × 52, and × 50.
    expect(rows(workHoursGuide, "other-schedules")).toEqual(
      [20, 25, 30, 32, 35, 37.5, 40, 45].map((h) => [
        String(h),
        (h * 52).toLocaleString("en-US"),
        (h * 50).toLocaleString("en-US"),
      ]),
    );
    const t = text(workHoursGuide);
    expect(t).toContain("Either way that’s 1,560 hours a year (30 × 52, or 130 × 12)");
    expect(t).toContain(
      "an average workweek of 34.4 hours for all employees on private nonfarm payrolls in September 2026 (a preliminary figure released October 2, 2026, which BLS revises), which is 1,788.8 hours over 52 weeks",
    );
    expect(34.4 * 52).toBeCloseTo(1788.8, 9);
    expect(t).toContain("40.6 hours in manufacturing, 30.6 in retail trade and 25.5 in leisure");
    expect(t).toContain("12 federal holiday dates fall on 2027 weekdays");
    expect(t).not.toMatch(/every online pay calculator/);
    expect(workHoursGuide.description).toContain("261 weekdays (2,088 hours)");
    expect(workHoursGuide.description).toContain("12 federal holiday dates and 1,992 remain");
    const ex = guideExample("pay-hours");
    expect(ex.rows.map((r) => r[1])).toEqual(["2,080 hours", "$28.85", "1,960 hours", "$30.61"]);
    expect(text(workHoursGuide)).toContain("$28.85 per paid hour and $30.61 per hour worked");
  });

  it("$20 an hour: every unit, schedule and overtime figure", () => {
    expect(rows(twentyAnHourGuide, "every-pay-unit").map((r) => r[1])).toEqual([
      "$20.00",
      "$160.00",
      "$800.00",
      "$1,600.00",
      "$1,733.33",
      "$3,466.67",
      "$41,600.00",
    ]);
    // Independent arithmetic: 20 × hours × weeks.
    expect(rows(twentyAnHourGuide, "when-it-is-less")).toEqual(
      [
        [40, 52],
        [40, 50],
        [40, 48],
        [36, 52],
        [32, 52],
        [30, 52],
        [25, 52],
        [20, 52],
      ].map(([h, w]) => [
        String(h),
        String(w),
        "$" + (20 * h * w).toLocaleString("en-US", { minimumFractionDigits: 2 }),
        "$" +
          (Math.round(((20 * h * w) / 12) * 100) / 100).toLocaleString("en-US", {
            minimumFractionDigits: 2,
          }),
      ]),
    );
    // 45 h: 20 × 45 + 10 × 5 = 950 a week; 50 h: 20 × 50 + 10 × 10 = 1,100; 42 h: 840 + 20 = 860.
    expect(rows(twentyAnHourGuide, "overtime")).toEqual([
      ["42", "$43,680.00", "$44,720.00", "$1,040.00"],
      ["45", "$46,800.00", "$49,400.00", "$2,600.00"],
      ["50", "$52,000.00", "$57,200.00", "$5,200.00"],
    ]);
    const t = text(twentyAnHourGuide);
    expect(t).toContain("Each unpaid 40-hour week takes $800 off the year.");
    expect(20 * 40).toBe(800);
    expect(t).toContain("that’s $30 for each overtime hour");
    expect(20 * 1.5).toBe(30);
    expect(t).toContain("pays $950.00 ($900.00 for 45 hours at $20");
    expect(t).toContain("At 40 hours for 52 weeks that’s $15,080 a year.");
    expect(7.25 * 2080).toBe(15080);
    expect(twentyAnHourGuide.description).toContain("$40,000; 32 hours a week, $33,280");
    // Same monthly figure as the live rent tool's FAQ and engine.
    expect(
      calculateRent({ ...rentDefault, income: 20, incomePeriod: "hourly", hours: 40, weeks: 52 })
        .gross,
    ).toBe(pay().monthly);
  });

  it("$60,000: units, hours, time off and the salary level", () => {
    expect(rows(sixtyThousandGuide, "every-pay-unit").map((r) => r[1])).toEqual([
      "$28.85",
      "$1,153.85",
      "$2,307.69",
      "$2,500.00",
      "$5,000.00",
    ]);
    expect(rows(sixtyThousandGuide, "hours-you-actually-work")).toEqual([
      ["40", "2,080", "$28.85"],
      ["45", "2,340", "$25.64"],
      ["50", "2,600", "$23.08"],
      ["55", "2,860", "$20.98"],
      ["60", "3,120", "$19.23"],
    ]);
    // 60,000 ÷ 2,340; 60,000 ÷ (45 × 49); 60,000 ÷ (50 × 49).
    expect(rows(sixtyThousandGuide, "time-off-and-commute").map((r) => r.slice(1))).toEqual([
      ["2,340", "$25.64"],
      ["2,205", "$27.21"],
      ["2,450", "$24.49"],
    ]);
    const t = text(sixtyThousandGuide);
    expect(t).toContain("$60,000 a year is $1,153.85 a week, above that level");
    expect(684 * 52).toBe(35568);
    expect(t).toContain("which gives $28.75 an hour");
    expect(guideExample("pay-60k").rows.map((r) => r[1])).toEqual([
      "$25.64",
      "49 weeks",
      "2,450 hours",
      "$24.49",
      "$28.85",
    ]);
  });

  it("hourly vs salary: break-even wages and the two offers", () => {
    // Break-even = salary ÷ (52 × (hours + 0.5 × hours over 40)).
    const be = (s: number, h: number) =>
      "$" + (Math.round((s / (52 * (h + 0.5 * Math.max(0, h - 40)))) * 100) / 100).toFixed(2);
    expect(rows(hourlyVsSalaryGuide, "break-even")).toEqual(
      [50000, 60000, 75000].map((s) => [
        "$" + s.toLocaleString("en-US"),
        be(s, 40),
        be(s, 45),
        be(s, 50),
        "$" + (Math.round((s / (45 * 52)) * 100) / 100).toFixed(2),
      ]),
    );
    expect(offerA.annual).toBe(60000);
    expect(offerA.perWorkedHour.toFixed(2)).toBe("27.21");
    // 26 × 45 + 13 × 5 = 1,235 a week × 50 = 61,750; ÷ 2,250 hours = 27.444.
    expect(offerB.annual).toBe(61750);
    expect(offerB.perWorkedHour.toFixed(2)).toBe("27.44");
    expect(offerBShort.annual).toBe(52000);
    const t = text(hourlyVsSalaryGuide);
    expect(t).toContain("Offer B pays $61,750 a year, $1,750 more than Offer A");
    expect(t).toContain("it pays $52,000, $8,000 less than the salary");
    expect(hourlyVsSalaryGuide.intro).toContain("an hourly wage of $24.29 pays the same $60,000");
    expect(guideExample("pay-vs").rows.map((r) => r[1])).toEqual([
      "$1,170.00",
      "$65.00",
      "$1,235.00",
      "$61,750.00",
      "$27.44",
    ]);
  });
});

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
  it("cites the registry sources it lists, appended after week 01", () => {
    expect(toolContent.salary.sourceIndexes.map((i) => sourceRegistry[i].url)).toEqual([
      "https://www.dol.gov/agencies/whd/overtime",
      "https://www.dol.gov/agencies/whd/overtime/salary-levels",
      "https://www.dol.gov/agencies/whd/fact-sheets/17a-overtime",
      "https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/",
      "https://www.irs.gov/individuals/tax-withholding-estimator",
    ]);
    expect(sourceRegistry.slice(44).every((s) => s.checked === "2026-10-04")).toBe(true);
    expect(sourceRegistry).toHaveLength(58);
    expect(sourceRegistry.slice(54).map((x) => x.url)).toEqual([
      "https://www.bls.gov/news.release/empsit.t18.htm",
      "https://www.irs.gov/publications/p15",
      "https://www.irs.gov/newsroom/what-to-know-about-the-no-tax-on-overtime-deduction",
      "https://www.irs.gov/newsroom/treasury-irs-issue-faqs-to-address-the-new-deduction-for-qualified-overtime-compensation-under-the-one-big-beautiful-bill",
    ]);
    expect(toolContent.salary.formula.join(" ")).toContain(
      "× weeks worked (paid weeks − paid weeks off)",
    );
    expect(toolContent.salary.formula.join(" ")).toContain("Per day = yearly ÷ paid weeks ÷ 5.");
    const t = text(hourlyVsSalaryGuide);
    expect(t).toContain("For tax years 2025 through 2028");
    expect(t).not.toContain("not on whether it’s quoted by the hour or the year");
    expect(t).toContain("with one exception for overtime in federal income tax");
    expect(t).toContain("a valid Social Security number");
    expect(text(twentyAnHourGuide)).toContain("a valid Social Security number");
    expect(t).toContain(
      "capped at $12,500 a year ($25,000 filing jointly) and phases out above $150,000",
    );
    expect(text(twentyAnHourGuide)).toContain("up to $12,500 a year ($25,000 filing jointly)");
    expect(text(workHoursGuide)).toContain("counts 260 weekdays");
    expect((40 * 52) / 8).toBe(260);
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
  it("links every guide to its siblings and answers the tax question with IRS wording", () => {
    const links = (g: Guide) => g.sections.flatMap((s) => (s.links ?? []).map((l) => l.href));
    expect(links(twentyAnHourGuide)).toContain("/guides/hourly-vs-salary");
    expect(links(workHoursGuide)).toContain("/guides/20-an-hour-is-how-much-a-year");
    expect(links(hourlyVsSalaryGuide)).toEqual(
      expect.arrayContaining([
        "/guides/60000-a-year-is-how-much-an-hour",
        "/guides/how-many-work-hours-in-a-year",
      ]),
    );
    expect(links(sixtyThousandGuide)).toContain("/guides/how-many-work-hours-in-a-year");
    expect(text(hourlyVsSalaryGuide)).toContain(
      "it doesn’t matter how the pay is measured or paid",
    );
    expect(sixtyThousandGuide.sources.map((s) => s.url)).toContain(
      "https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/",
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
