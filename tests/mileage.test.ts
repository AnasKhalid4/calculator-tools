import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import irs from "../data/irs-mileage-rates.json";
import gas from "../data/eia-gasoline-weekly.json";
import schedule from "../data/source-schedule.json";
import { calculateMileage } from "../lib/calculations/mileage";
import {
  mileageFieldLabel,
  mileageResult,
  mileageToolDefault,
  normalizeMileage,
  periodName,
  irsUrl,
} from "../lib/mileage-tool";
import { mileageSchema, type MileageInput } from "../lib/validation/mileage-schema";
import { fieldErrors } from "../lib/validation/messages";
import { searchContent } from "../lib/search-content";
import { CostExamples } from "../components/cost-examples";
import { evaluateSource } from "../scripts/lib/source-freshness.mjs";

const trip = (over: Partial<MileageInput> = {}): MileageInput => ({
  miles: 1000,
  period: "2026b",
  rateSource: "irs",
  rate: 76,
  mpg: 25,
  gas: 3.5,
  upkeep: 12,
  tolls: 0,
  tollsPaid: "yes",
  miles2: 0,
  period2: "2026a",
  ...over,
});
const cents = (n: number) => Math.round(n * 100 + 1e-9) / 100;
const usd = (n: number) =>
  "$" + cents(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const errors = (over: Record<string, unknown>) => {
  const p = mileageSchema.safeParse(normalizeMileage({ ...trip(), ...over }));
  return p.success ? {} : fieldErrors(p.error.issues);
};

describe("IRS rates", () => {
  // IRS Notice 2027-2 sections 3 and 7, and the historical table, read Dec 28, 2026 (U.S.).
  it("match the IRS notice and historical table", () => {
    expect(irs.periods.map((p) => [p.from, p.to, p.business, p.medical, p.charity])).toEqual([
      ["2027-01-01", "2027-12-31", 76.5, 22.5, 14],
      ["2026-07-01", "2026-12-31", 76, 23.5, 14],
      ["2026-01-01", "2026-06-30", 72.5, 20.5, 14],
      ["2025-01-01", "2025-12-31", 70, 21, 14],
      ["2024-01-01", "2024-12-31", 67, 21, 14],
    ]);
  });
  it("cover every day once, newest first", () => {
    const day = 86400000;
    irs.periods.slice(1).forEach((older, i) => {
      expect(Date.parse(irs.periods[i].from) - Date.parse(older.to)).toBe(day);
    });
    expect(irs.periods[0].to).toBe(irs.validThrough);
    expect(Date.parse(irs.newRateFrom) - Date.parse(irs.validThrough)).toBe(day);
  });
  it("go stale the day the next rate starts", () => {
    const entry = schedule.sources.find((s) => s.id === "irs-mileage-rate")!;
    expect(evaluateSource(entry, irs, "2026-12-31").ok).toBe(true);
    expect(evaluateSource(entry, irs, "2027-01-01").ok).toBe(true);
    expect(evaluateSource(entry, irs, "2027-12-31").ok).toBe(true);
    expect(evaluateSource(entry, irs, "2028-01-01").status).toBe("newer-release-due");
  });
  it("links each selected period to the matching IRS source", () => {
    expect(irsUrl("2027")).toBe("https://www.irs.gov/pub/irs-drop/n-27-02.pdf");
    for (const id of ["2026b", "2026a", "2025", "2024"])
      expect(irsUrl(id)).toBe("https://www.irs.gov/tax-professionals/standard-mileage-rates");
  });
  it("are named by their dates", () => {
    expect(irs.periods.map((p) => periodName(p.id))).toEqual([
      "2027",
      "July to December 2026",
      "January to June 2026",
      "2025",
      "2024",
    ]);
  });
});

describe("mileage engine", () => {
  it("uses the date driven on each side of January 1, 2027", () => {
    const r = calculateMileage(trip({ miles: 200, miles2: 300, period2: "2027" }));
    expect(r.lines.map((line) => line.paid)).toEqual([152, 229.5]);
    expect(r.paid).toBe(381.5);
    expect(r.atIrs).toBe(381.5);
    const own = calculateMileage(
      trip({ miles: 200, miles2: 300, period2: "2027", rateSource: "own", rate: 76.25 }),
    );
    expect(own).toMatchObject({ paid: 381.25, aboveIrs: 0.5, belowIrs: 0.75 });
  });
  it("pays 1,000 miles at the IRS rate and takes off gas and upkeep", () => {
    // 1,000 × 0.76 = 760; 1,000 ÷ 25 × 3.50 = 140; 1,000 × 0.12 = 120; 760 − 260 = 500.
    const r = calculateMileage(trip());
    expect(r).toMatchObject({ paid: 760, gas: 140, upkeep: 120, cost: 260, left: 500, atIrs: 760 });
    expect(r.aboveIrs).toBe(0);
    expect(r.belowIrs).toBe(0);
    // 3.50 ÷ 25 = 14¢ of gas, plus 12¢.
    expect(r.breakEvenCents).toBe(26);
  });
  it("shows a loss when an employer's rate doesn't cover the drive", () => {
    // 1,000 × 0.20 = 200, 60 short of the 260 it costs and 560 short of the IRS amount.
    const r = calculateMileage(trip({ rateSource: "own", rate: 20 }));
    expect(r).toMatchObject({ paid: 200, left: -60, belowIrs: 560, aboveIrs: 0 });
    const view = mileageResult(trip({ rateSource: "own", rate: 20 }));
    expect(view.interpretation).toContain("$260.00, which is $60.00 more than you’re paid");
    expect(view.metrics[2]).toEqual({ label: "Not covered", value: "$60.00" });
    expect(view.math.join(" ")).toContain("Not covered = $140.00 + $120.00 − $200.00 = $60.00.");
  });
  it("counts only the part above the IRS rate as wages, date range by date range", () => {
    // Paid 74¢: 2¢ under the July rate on 1,000 miles, 1.5¢ over the January rate on 400.
    const r = calculateMileage(trip({ rateSource: "own", rate: 74, miles2: 400 }));
    expect(r.paid).toBe(1036);
    expect(r.atIrs).toBe(1050); // 760 + 400 × 0.725 = 290
    expect(r.belowIrs).toBe(20);
    expect(r.aboveIrs).toBe(6);
    expect(
      mileageResult(trip({ rateSource: "own", rate: 74, miles2: 400 })).warnings.join(" "),
    ).toContain("$6.00 of this is above the IRS rate");
  });
  it("uses each date range's own rate for miles in both halves of 2026", () => {
    const r = calculateMileage(trip({ miles: 300, miles2: 200 }));
    expect(r.paid).toBe(373); // 228 + 145
    expect(r.miles).toBe(500);
    expect(mileageResult(trip({ miles: 300, miles2: 200 })).table!.selected).toBeUndefined();
  });
  it("adds parking and tolls only when the employer pays them back, but always as a cost", () => {
    expect(calculateMileage(trip({ tolls: 35 }))).toMatchObject({
      paid: 795,
      cost: 295,
      left: 500,
    });
    expect(calculateMileage(trip({ tolls: 35, tollsPaid: "no" }))).toMatchObject({
      paid: 760,
      cost: 295,
      left: 465,
    });
  });
});

describe("mileage form", () => {
  it("follows the IRS rate for the dates unless the visitor types a rate", () => {
    expect(normalizeMileage({ ...trip(), period: "2027" }).rate).toBe(76.5);
    expect(normalizeMileage({ ...trip(), period: "2026a" }).rate).toBe(72.5);
    expect(normalizeMileage({ ...trip(), rateSource: "own", rate: "55" }).rate).toBe(55);
  });
  it("treats blank parking, tolls and second miles as none", () => {
    expect(normalizeMileage({ ...trip(), tolls: "", miles2: "" })).toMatchObject({
      tolls: 0,
      miles2: 0,
    });
  });
  it("catches dollars typed as cents, and the same dates twice", () => {
    expect(errors({ rateSource: "own", rate: "0.76" })).toEqual({
      rate: "This is in cents. For $0.76 a mile, type 76.",
    });
    expect(errors({ upkeep: "0.12" }).upkeep).toContain("type 12");
    expect(errors({ miles2: "50", period2: "2026b" }).miles2).toContain("Pick different dates");
    expect(errors({ miles: "" }).miles).toBe("Enter a number.");
    expect(errors({ rateSource: "own", rate: "0" })).toEqual({});
    expect(mileageFieldLabel(["miles2"])).toBe("Work miles in other dates");
  });
});

describe("mileage page", () => {
  const price = gas.prices[0].value;
  const answer = (q: string) => searchContent.mileage.faq.find((f) => f.q === q)!.a;
  it("opens on 500 miles at the newest IRS rate and this week's gas", () => {
    expect(mileageToolDefault).toMatchObject({ miles: 500, period: "2027", rate: 76.5, gas: price });
    const view = mileageResult(mileageToolDefault);
    expect(view.primary).toBe(382.5);
    expect(view.warnings.join(" ")).toContain("through December 31, 2027");
    expect(searchContent.mileage.intro).toContain("2027 IRS rate of 76.5¢ a mile is $382.50");
    // 500 ÷ 30 × gas + 500 × 11.7¢
    const cost = (500 / 30) * price + 58.5;
    expect(view.interpretation).toContain(
      `cost you about ${usd(cost)}. That leaves ${usd(382.5 - cost)}`,
    );
    expect(view.table!.rows[view.table!.selected!][0]).toBe("76.5¢ (IRS)");
  });
  it("answers with the IRS figures", () => {
    expect(answer("How do I calculate mileage reimbursement?")).toContain(
      "500 miles at the 2027 IRS business rate of 76.5¢, that comes to $382.50.",
    );
    expect(answer("What is the IRS mileage rate for 2027?")).toBe(
      "The IRS business rate for 2027 is 76.5¢ per mile. The rate for medical travel and qualifying moves is 22.5¢ per mile. For charity it’s 14¢ per mile. Only certain military and intelligence community moves qualify.",
    );
    expect(searchContent.mileage.title.length).toBeLessThanOrEqual(60);
    expect(searchContent.mileage.description.length).toBeLessThanOrEqual(160);
  });
  it("shows example tables that plain arithmetic repeats", () => {
    const html = renderToStaticMarkup(CostExamples({ id: "mileage" }));
    for (const miles of [100, 250, 500, 1000, 5000])
      for (const rate of [0.765, 0.76, 0.725]) expect(html).toContain(usd(miles * rate));
    const cost = (1000 / 30) * price + 117;
    for (const rate of [30, 40, 50, 60, 76.5]) expect(html).toContain(usd(rate * 10 - cost));
    // In whole numbers, so an exact half rounds up as it does on paper: price ÷ 30 MPG + 11.7¢.
    const tenths = Math.floor((2 * Math.round(price * 1000) + 7050) / 60);
    expect(html).toContain(`a rate below ${tenths / 10}¢`);
  });
});
