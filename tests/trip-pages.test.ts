import { describe, it, expect } from "vitest";
import { searchContent } from "../lib/search-content";
import { tripResult, tripToolDefault, usGas, normalizeTrip } from "../lib/trip-tool";
import { allTools, tools, toolGroups, toolsInGroup } from "../lib/catalog";
import gas from "../data/eia-gasoline-weekly.json";
import { renderToStaticMarkup } from "react-dom/server";
import { CostExamples } from "../components/cost-examples";

// The trip calculator's page and results. The guides are tested in tests/guides.test.ts.
describe("trip tool page and result", () => {
  const price = gas.prices[0].value;
  const cents = (n: number) =>
    "$" +
    (Math.round(n * 100 + 1e-9) / 100).toLocaleString("en-US", {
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
      `At 25 MPG it’s ${cents((1000 / 25) * price)}, and at 35 MPG it’s ${cents((1000 / 35) * price)}`,
    );
    expect(faq("How far will $20 of gas get me?")).toContain(
      `About ${Math.round((20 / price) * 30)} miles in a car that gets 30 MPG`,
    );
    expect(faq("How much gas money should I give for a 2-hour drive?")).toContain(
      `About ${cents(2 * price)} if you and the driver split it, or ${cents(4 * price)} if you pay`,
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
    expect(r.interpretation).toContain(`That’s 16.67 gallons`);
    expect(r.insights.map((i) => i.label)).not.toContain(
      "Gas per person, before tolls and parking",
    );
    const east = gas.prices.find((p) => p.id === "r10")!;
    expect(
      tripResult({ ...tripToolDefault, priceArea: "r10", gas: east.value }).interpretation,
    ).toContain("EIA’s East Coast average");
    expect(r.interpretation).not.toContain("average average");
    expect(r.table?.selected).toBe(2);
    expect(r.table?.selectedNote).toBe("(your group)");
    const chicago = gas.prices.find((p) => p.id === "yord")!;
    expect(
      tripResult({ ...tripToolDefault, priceArea: "yord", gas: chicago.value }).interpretation,
    ).toContain("EIA’s Chicago average");
  });
  it("labels a typed price as the visitor's own", () => {
    const typed = normalizeTrip({ ...tripToolDefault, gas: (price + 0.111).toFixed(3) });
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

describe("tool page cost examples", () => {
  it("prices the round-trip table and the split at the opening EIA price", () => {
    const price = gas.prices[0].value;
    const html = renderToStaticMarkup(CostExamples({ id: "trip" }));
    const cents = (n: number) =>
      "$" +
      (Math.round(n * 100 + 1e-9) / 100).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    // Round trips: 2 × one-way miles ÷ MPG × price.
    for (const miles of [100, 250, 500])
      for (const mpg of [25, 30, 40]) expect(html).toContain(cents(((2 * miles) / mpg) * price));
    // 300 miles at 30 MPG = 10 gallons; four people, then three passengers.
    expect(html).toContain(`uses 10 gallons, or ${cents(10 * price)}`);
    expect(html).toContain(cents((10 * price) / 4));
    expect(html).toContain(cents((10 * price) / 3));
  });
});

describe("12-tool layout", () => {
  it("keeps permanent numbers and puts every tool in one of four groups", () => {
    expect(allTools.map((t) => `${t.number} ${t.id}`)).toEqual([
      "01 car",
      "02 rent",
      "03 electricity",
      "04 commute",
      "05 trip",
      "06 salary",
      "07 mileage",
      "08 ev",
      "09 split",
    ]);
    expect(toolGroups.map((g) => g.title)).toEqual([
      "Car & driving",
      "Housing & rent",
      "Home energy",
      "Work & pay",
    ]);
    const group = (id: string) => allTools.filter((t) => t.group === id).map((t) => t.id);
    expect(group("car-driving")).toEqual(["car", "trip", "mileage"]);
    expect(group("housing-rent")).toEqual(["rent", "split"]);
    expect(group("home-energy")).toEqual(["electricity", "ev"]);
    expect(group("work-pay")).toEqual(["commute", "salary"]);
    expect(toolGroups.flatMap((g) => toolsInGroup(g.id)).length).toBe(tools.length);
  });
});
