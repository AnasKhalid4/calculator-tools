import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import energy from "../data/state-energy-prices.json";
import { allTools as tools } from "../lib/catalog";
import { toolContent } from "../lib/content";
import { editorialPages } from "../lib/editorial";
import { allGuides as guides } from "../lib/guides";
import { searchContent } from "../lib/search-content";

// Pages people and AI assistants can quote: plain headings, the answer first, nothing vague.
// The built pages are checked for hidden answers by scripts/qa-http.mjs. Rules: docs/AI-SEARCH.md.
const words = (text: string) => text.trim().split(/\s+/).length;
const sentences = (text: string) => text.split(/(?<=[.?!])\s+(?=[A-Z$“‘0-9])/);
const faqs = tools.flatMap((t) =>
  [...searchContent[t.id].faq, ...toolContent[t.id].faq].map((f) => ({ page: t.slug, ...f })),
);

describe("answers on calculator pages", () => {
  it.each(faqs)("$page: $q", ({ q, a }) => {
    expect(q).toMatch(/\?$/);
    expect(q[0]).toBe(q[0].toUpperCase());
    // The first sentence answers on its own; the rest explains.
    expect(words(sentences(a)[0])).toBeLessThanOrEqual(32);
    expect(words(a)).toBeLessThanOrEqual(110);
    // A yes-or-no question gets a yes, a no, or the condition straight away.
    if (/^(does|do|can|are|is this)\b/i.test(q) && !/^can i afford/i.test(q))
      expect(a).toMatch(/^(Yes|No)\b/);
  });
  it("asks each question once on a page", () => {
    const keys = faqs.map((f) => f.page + f.q);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("titles and headings", () => {
  const headings = [
    ...tools.flatMap((t) => [searchContent[t.id].heading, toolContent[t.id].guideTitle]),
    ...guides.flatMap((g) => [g.heading, ...g.sections.map((s) => s.heading)]),
    ...Object.values(editorialPages).flatMap((p) => [p.title, ...p.sections.map((s) => s.heading)]),
  ];
  it("name what follows instead of using a slogan", () => {
    for (const h of headings) expect(h, h).not.toMatch(/[.!]$|^(learn more|overview|conclusion)$/i);
  });
  it("asks a real question on every calculator card", () => {
    for (const t of tools)
      expect(t.question, t.id).toMatch(/^(how|what|should|does|is|can)\b.*\?$/i);
  });
});

describe("guides", () => {
  it.each(guides)("$slug answers before it explains", (guide) => {
    expect(guide.quickAnswer!.length).toBeGreaterThanOrEqual(3);
    // A figure in the first two sentences or in the quick answer's first point.
    const opening = [...sentences(guide.intro).slice(0, 2), guide.quickAnswer![0]].join(" ");
    expect(opening).toMatch(/\d/);
  });
  it("describes the state table for dataset search with the same month and columns", () => {
    const { dataset, sections } = guides.find((g) => g.dataset)!;
    expect(dataset!.period).toBe(energy.electricity.currentPeriod);
    expect(dataset!.description.length).toBeGreaterThanOrEqual(50);
    expect(dataset!.columns).toHaveLength(6);
    expect(sections.some((s) => s.id === dataset!.termsId)).toBe(true);
    expect(existsSync(`app${dataset!.csv}/route.ts`)).toBe(true);
  });
});
