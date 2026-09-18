import { describe, expect, it } from "vitest";
import publicPages from "../data/public-pages.json";
import { tools } from "../lib/catalog";
import { editorialPages } from "../lib/editorial";
import { guides } from "../lib/guides";
import { searchContent } from "../lib/search-content";
import { sourceRegistry, toolContent } from "../lib/content";
import policy from "../data/seo-automation-policy.json";
import {
  guideExample,
  rentGuideInput,
  commuteGuideInput,
  commuterBenefitGuideInput,
  energyGuideInput,
} from "../lib/guide-examples";
import { calculateRent } from "../lib/calculations/rent";
import { calculateCommute } from "../lib/calculations/commute";
import { calculateElectricity } from "../lib/calculations/electricity";
import { rtoGuideInput } from "../lib/five-day-rto-guide";
import { spaceHeaterInput, spaceHeaterGuide } from "../lib/space-heater-guide";

describe("public guide release", () => {
  it("prices heater runtime without confusing annualization with a heating season", () => {
    const result = calculateElectricity(spaceHeaterInput);
    expect([result.monthlyKwh, result.monthlyCost, result.annualCost]).toEqual([360, 72, 864]);
    expect(spaceHeaterGuide.sections[0].table!.rows).toEqual([
      ["1", "1.5", "$0.30", "45", "$9.00"],
      ["4", "6", "$1.20", "180", "$36.00"],
      ["8", "12", "$2.40", "360", "$72.00"],
    ]);
    expect(guideExample("space-heater").rows[2][1]).toBe("$864.00");
    for (const section of spaceHeaterGuide.sections) {
      for (const index of section.sourceIndexes ?? [])
        expect(spaceHeaterGuide.sources[index]?.url).toMatch(/^https:/);
    }
  });
  it("keeps RTO increments distinct from total spending and assigned time value", () => {
    const guide = guides.find((g) => g.slug === "five-day-rto-commute-cost")!;
    const old = calculateCommute(rtoGuideInput);
    const full = calculateCommute({ ...rtoGuideInput, days: 5 });
    expect([old.direct, full.direct, old.cashSaved, old.hoursSaved]).toEqual([
      2707.2, 4512, 1804.8, 128,
    ]);
    expect(old.timeCost).toBe(0);
    expect(guide.sections.find((s) => s.id === "worked-example")!.table!.rows).toContainEqual([
      "Annual direct cost, including wear",
      "$2,707.20",
      "$4,512.00",
      "$1,804.80",
    ]);
    expect(guide.sections.find((s) => s.id === "previous-schedule")!.table!.rows).toEqual([
      ["2 → 5 days", "5,760", "$2,707.20", "$225.60", "192"],
      ["3 → 5 days", "3,840", "$1,804.80", "$150.40", "128"],
      ["4 → 5 days", "1,920", "$902.40", "$75.20", "64"],
    ]);
    expect(guideExample(guide.exampleId!).rows[0][1]).toBe("$1,804.80");
    for (const section of guide.sections) {
      for (const row of section.table?.rows ?? [])
        expect(row).toHaveLength(section.table!.headers.length);
    }
  });
  it("keeps the sitemap inventory aligned with actual routes, not a fixed page count", () => {
    const expected = [
      "/",
      "/tools",
      "/guides",
      "/methodology",
      "/sources",
      ...Object.keys(editorialPages).map((p) => "/" + p),
      ...tools.flatMap((t) => ["/tools/" + t.slug, "/methodology/" + t.methodology]),
      ...guides.map((g) => "/guides/" + g.slug),
    ];
    expect(publicPages.map((p) => p.path).sort()).toEqual(expected.sort());
    expect(new Set(expected).size).toBe(expected.length);
  });
  it("keeps automation's expected baseline aligned with the actual calculator copy", () => {
    for (const tool of tools) {
      const reviewed = policy.pages.find((p) => p.path === "/tools/" + tool.slug)!;
      expect(reviewed.before).toEqual({
        title: searchContent[tool.id].title,
        description: searchContent[tool.id].description,
      });
    }
  });
  it("verifies independent arithmetic expectations for the published worked examples", () => {
    expect(calculateRent(rentGuideInput).moveIn).toBe(2800);
    const offer = calculateCommute(commuteGuideInput).offer!;
    expect(offer).toEqual({ extraCommute: 1968, net: 10032, extraHours: 112 });
    const comparison = calculateElectricity(energyGuideInput).comparison!;
    expect(comparison.current).toBe(200);
    expect(comparison.alternative).toBe(120);
    expect(comparison.annualSavings).toBe(80);
    expect(guideExample("car").rows[0][1]).toBe("$13,640.00");
    expect(guideExample("car").rows[1][1]).toBe("$17,237.50");
    expect(guideExample("car").rows[3][1]).toBe("$6,597.50");
    expect(guideExample("commute").rows[4][1]).toBe("$89.57");
  });
  it("uses the commuter-benefit fare example without inventing a tax saving", () => {
    const guide = guides.find((g) => g.slug === "commuter-benefit-pretax-savings")!;
    const first = calculateCommute(commuterBenefitGuideInput);
    const second = calculateCommute({ ...commuterBenefitGuideInput });
    expect(first.transit!.annual).toBe(2400);
    expect(second.transit!.annual).toBe(200 * 12);
    expect(calculateCommute({ ...commuterBenefitGuideInput, days: 0 }).transit!.annual).toBe(2400);
    const example = guideExample(guide.exampleId ?? guide.tool);
    expect(example.rows).toContainEqual(["Annual transit fare: $200 × 12", "$2,400.00"]);
    expect(example.rows).toContainEqual(["Tax saving", "Not calculated"]);
    expect(example.caption).not.toContain("$12,000");
  });
  it("keeps conditional payroll illustrations separate from calculator results and sources", () => {
    const guide = guides.find((g) => g.slug === "commuter-benefit-pretax-savings")!;
    const illustration = guide.sections.find((s) => s.id === "payroll-tax-illustration")!;
    expect(illustration.paragraphs.join(" ")).toContain(
      "not tax results produced by the commute calculator",
    );
    expect(illustration.table!.rows.map((row) => row[2])).toEqual([
      "$200 × 6.2% = $12.40",
      "$200 × 1.45% = $2.90",
      "$12.40 + $2.90 = $15.30",
    ]);
    expect(illustration.table!.notes.join(" ")).toContain("$2,400 × 7.65% = $183.60");
    expect(illustration.table!.notes.join(" ")).toContain("annual Social Security saving is zero");
    for (const section of guide.sections) {
      for (const index of section.sourceIndexes ?? [])
        expect(guide.sources[index]?.url).toMatch(/^https:/);
      for (const row of section.table?.rows ?? [])
        expect(row).toHaveLength(section.table!.headers.length);
    }
    for (const source of guide.sources.filter((s) => !s.url.includes("realcosttools.online"))) {
      expect(sourceRegistry.find((s) => s.url === source.url)?.checked).toBe("2026-09-12");
    }
    expect(toolContent.commute.sourceIndexes.map((i) => sourceRegistry[i].url)).toEqual([
      "https://newsroom.aaa.com/asset/2025-your-driving-cost-fact-sheet/",
      "https://www.irs.gov/tax-professionals/standard-mileage-rates",
    ]);
    expect(sourceRegistry.slice(0, 6).every((s) => s.checked === "2026-09-05")).toBe(true);
  });
});
