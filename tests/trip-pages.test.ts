import { describe, it, expect } from "vitest";
import { gasMoneyGuide } from "../lib/gas-money-guide";
import { crossCountryGuide } from "../lib/cross-country-guide";
import { driveOrFlyGuide } from "../lib/drive-or-fly-guide";
import { drivingSpeedGuide } from "../lib/driving-speed-guide";
import { guideExample } from "../lib/guide-examples";
import { guides, guideForTool, type Guide } from "../lib/guides";
import { searchContent } from "../lib/search-content";
import { tripResult, tripToolDefault, usGas, normalizeTrip } from "../lib/trip-tool";
import { tools, toolGroups, toolsInGroup } from "../lib/catalog";
import gas from "../data/eia-gasoline-weekly.json";

const text = (g: Guide) =>
  [
    g.description,
    g.intro,
    ...(g.quickAnswer ?? []),
    ...g.sections.flatMap((s) => [
      ...s.paragraphs,
      ...(s.checklist ?? []),
      ...(s.table ? [s.table.caption, ...s.table.rows.flat(), ...s.table.notes] : []),
    ]),
  ].join("\n");
const table = (g: Guide, id: string) => g.sections.find((s) => s.id === id)!.table!.rows;

describe("week-01 guides quote the dated 21 Sep 2026 EIA price", () => {
  // Every expected amount below was worked out by hand: miles ÷ MPG × $4.478.
  it("gas money: 120 miles at 30 MPG is 4 gallons, $17.91, $8.96 each for two", () => {
    const t = text(gasMoneyGuide);
    expect(t).toContain("uses 4 gallons");
    expect(t).toContain("that’s $17.91: $8.96 each");
    expect(t).toContain("about $0.149 a mile");
    expect(table(gasMoneyGuide, "from-the-miles")).toEqual([
      ["1 hour", "60", "2", "$8.96", "$4.48", "$2.99"],
      ["2 hours", "120", "4", "$17.91", "$8.96", "$5.97"],
      ["3 hours", "180", "6", "$26.87", "$13.43", "$8.96"],
      ["4 hours", "240", "8", "$35.82", "$17.91", "$11.94"],
      ["6 hours", "360", "12", "$53.74", "$26.87", "$17.91"],
      ["8 hours", "480", "16", "$71.65", "$35.82", "$23.88"],
    ]);
    expect(table(gasMoneyGuide, "driver-share")).toEqual([
      ["2", "$17.91", "$35.82"],
      ["3", "$11.94", "$17.91"],
      ["4", "$8.96", "$11.94"],
      ["5", "$7.16", "$8.96"],
    ]);
    // $35.824 + $12 tolls = $47.824; ÷ 3 = $15.94.
    expect(t).toContain("the total becomes $47.82, or $15.94 each instead of $11.94");
    expect(t).toContain("76 cents a mile for business use, 23.5 cents");
  });
  it("cross-country: FHWA route lengths at 20–40 MPG", () => {
    expect(table(crossCountryGuide, "gas-by-route")).toEqual([
      ["I-80, California to New Jersey (2,891.59)", "$647.43", "$517.94", "$431.62", "$323.71"],
      ["I-40, California to North Carolina (2,552.90)", "$571.59", "$457.28", "$381.06", "$285.80"],
      ["I-10, California to Florida (2,457.62)", "$550.26", "$440.21", "$366.84", "$275.13"],
    ]);
    expect(table(crossCountryGuide, "where-you-fill-up")).toEqual([
      ["U.S. average", "$4.478", "$89.56"],
      ["West Coast (PADD 5)", "$5.600", "$112.00"],
      ["California", "$6.003", "$120.06"],
      ["Rocky Mountain (PADD 4)", "$4.510", "$90.20"],
      ["Midwest (PADD 2)", "$4.386", "$87.72"],
      ["East Coast (PADD 1)", "$4.285", "$85.70"],
      ["Gulf Coast (PADD 3)", "$3.972", "$79.44"],
    ]);
    const t = text(crossCountryGuide);
    expect(t).toContain("takes 115.7 gallons");
    expect(t).toContain("$1,035.88 for I-80 end to end and back");
    expect(table(crossCountryGuide, "split").map((r) => r[1])).toEqual([
      "$517.94",
      "$258.97",
      "$172.65",
      "$129.49",
    ]);
  });
  it("drive or fly: BTS fares against the gas for a 1,200-mile round trip", () => {
    expect(table(driveOrFlyGuide, "per-person")).toEqual([
      ["1", "$535", "$179.12", "$179.12"],
      ["2", "$1,070", "$179.12", "$89.56"],
      ["3", "$1,605", "$179.12", "$59.71"],
      ["4", "$2,140", "$179.12", "$44.78"],
      ["5", "$2,675", "$179.12", "$35.82"],
    ]);
    // $535 ÷ ($4.478 ÷ 30) = 3,584.2 miles.
    expect(table(driveOrFlyGuide, "break-even")).toEqual([
      ["1", "$535", "3,584", "1,792"],
      ["2", "$1,070", "7,168", "3,584"],
      ["4", "$2,140", "14,337", "7,168"],
    ]);
    const t = text(driveOrFlyGuide);
    expect(t).toContain("about 3,580 miles");
    expect(t).toContain("about 14,340 miles");
    expect(t).toContain("is 20 hours behind the wheel");
  });
  it("driving slower: DOE midsize-car MPG by speed over 500 miles", () => {
    expect(table(drivingSpeedGuide, "mpg-by-speed")).toEqual([
      ["45 mph", "43", "11.6", "$52.07", "11 h 7 min"],
      ["55 mph", "45", "11.1", "$49.76", "9 h 5 min"],
      ["65 mph", "38", "13.2", "$58.92", "7 h 42 min"],
      ["75 mph", "32", "15.6", "$69.97", "6 h 40 min"],
    ]);
    expect(table(drivingSpeedGuide, "time-vs-gas")).toEqual([
      ["55 → 65 mph", "$9.17", "84 min", "$6.55"],
      ["65 → 75 mph", "$11.05", "62 min", "$10.77"],
      ["55 → 75 mph", "$20.21", "145 min", "$8.34"],
    ]);
    expect(text(drivingSpeedGuide)).toContain(
      "costs $149.27 at $4.478 a gallon; at 27 MPG, 10% lower, it costs $165.85, a difference of $16.59",
    );
  });
  it("worked examples come from the same engine", () => {
    expect(guideExample("trip-gas-money").rows[2][1]).toBe("$35.82");
    expect(guideExample("trip-cross-country").rows[1][1]).toBe("$517.94");
    expect(guideExample("trip-drive-fly").rows[2][1]).toBe("$44.78");
    expect(guideExample("trip-speed").rows[2][1]).toBe("$11.05");
  });
  it("registers the four guides with unique slugs, real dates, images and the AI line", () => {
    const week = [gasMoneyGuide, crossCountryGuide, driveOrFlyGuide, drivingSpeedGuide];
    expect(guides.slice(0, 4)).toEqual(week);
    expect(guideForTool("trip")).toBe(gasMoneyGuide);
    for (const g of week) {
      expect(g.tool).toBe("trip");
      expect(g.title.length).toBeLessThanOrEqual(60);
      expect(g.description.length).toBeLessThanOrEqual(160);
      expect(g.image?.src).toBe(`/images/guides/${g.slug}.webp`);
      expect(g.reviewed).toBe("2026-09-27");
      expect(text(g)).toMatch(/AI-assisted research and drafting/);
      expect(text(g)).not.toMatch(/coming soon|TODO|TBD|placeholder/i);
      for (const s of g.sections)
        for (const row of s.table?.rows ?? []) expect(row).toHaveLength(s.table!.headers.length);
    }
  });
});

describe("trip tool page and result", () => {
  const price = gas.prices[0].value;
  const cents = (n: number) =>
    "$" +
    (Math.round(n * 100) / 100).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  it("opens on EIA's latest weekly U.S. average", () => {
    expect(usGas).toEqual(gas.prices[0]);
    expect(gas.prices[0].id).toBe("nus");
    expect(tripToolDefault).toMatchObject({ priceArea: "nus", gas: price, distance: 250 });
  });
  it("answers its FAQs with the opening price, worked independently", () => {
    const faq = (q: string) => searchContent.trip.faq.find((f) => f.q === q)!.a;
    expect(faq("How do I calculate the gas cost for a trip?")).toContain(
      `that’s ${cents((500 / 30) * price)}`,
    );
    expect(faq("How much will gas cost for a 1,000-mile trip?")).toContain(
      `${cents((1000 / 25) * price)} in a car that gets 25 MPG (40 gallons)`,
    );
    expect(faq("How far will $20 of gas get me?")).toContain(
      `, ${Math.round((20 / price) * 30)} miles at 30 MPG`,
    );
    expect(faq("How much gas money should I give for a 2-hour drive?")).toContain(
      `that’s ${cents(4 * price)}, or ${cents(2 * price)} each`,
    );
    expect(searchContent.trip.title.length).toBeLessThanOrEqual(60);
  });
  it("words the result answer-first and labels the EIA price once", () => {
    const r = tripResult(tripToolDefault);
    expect(r.label).toBe("Your 500-mile round trip");
    expect(r.unit).toBe("in gas");
    expect(r.primary).toBeCloseTo((500 / 30) * price, 10);
    expect(r.interpretation).toContain("Split 3 ways, that’s");
    expect(r.interpretation).toContain("EIA’s U.S. average for the week of");
    expect(r.interpretation).not.toContain("average average");
    expect(r.table?.selected).toBe(2);
    expect(r.table?.selectedNote).toBe("(your group)");
    const chicago = gas.prices.find((p) => p.id === "yord")!;
    expect(
      tripResult({ ...tripToolDefault, priceArea: "yord", gas: chicago.value }).interpretation,
    ).toContain("EIA’s Chicago average");
  });
  it("labels a typed price as the visitor's own", () => {
    const typed = normalizeTrip({ ...tripToolDefault, gas: "3.999" });
    expect(typed.priceArea).toBe("own");
    expect(tripResult(typed).interpretation).toContain("the price you entered");
    expect(tripResult(typed).warnings.join(" ")).not.toContain("EIA’s weekly price");
  });
  it("covers the solo driver and passengers-only cases in words", () => {
    expect(tripResult({ ...tripToolDefault, people: 1 }).interpretation).toContain(
      "Driving alone, you cover it all.",
    );
    const p = tripResult({ ...tripToolDefault, people: 2, split: "passengers" });
    expect(p.interpretation).toContain("The passenger pays all $");
    expect(p.interpretation).not.toContain("Split 1 way");
    expect(p.insights[0]).toMatchObject({ label: "If the driver paid a share too" });
  });
});

describe("12-tool layout", () => {
  it("keeps permanent numbers and puts every tool in one of four groups", () => {
    expect(tools.map((t) => `${t.number} ${t.id}`)).toEqual([
      "01 car",
      "02 rent",
      "03 electricity",
      "04 commute",
      "05 trip",
    ]);
    expect(toolGroups.map((g) => g.title)).toEqual([
      "Car & driving",
      "Housing & rent",
      "Home energy",
      "Work & pay",
    ]);
    expect(toolsInGroup("car-driving").map((t) => t.id)).toEqual(["car", "trip"]);
    expect(toolGroups.flatMap((g) => toolsInGroup(g.id)).length).toBe(tools.length);
  });
});
