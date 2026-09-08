import { describe, expect, it } from "vitest";
import publicPages from "../data/public-pages.json";
import { tools } from "../lib/catalog";
import { editorialPages } from "../lib/editorial";
import { guides } from "../lib/guides";
import { searchContent } from "../lib/search-content";
import policy from "../data/seo-automation-policy.json";
import {
  guideExample,
  rentGuideInput,
  commuteGuideInput,
  energyGuideInput,
} from "../lib/guide-examples";
import { calculateRent } from "../lib/calculations/rent";
import { calculateCommute } from "../lib/calculations/commute";
import { calculateElectricity } from "../lib/calculations/electricity";

describe("public guide release", () => {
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
});
