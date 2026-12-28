import { describe, expect, it } from "vitest";
import publicPages from "../data/public-pages.json";
import schedule from "../data/source-schedule.json";
import { allTools, tools } from "../lib/catalog";
import { toolContent } from "../lib/content";
import { allGuides, guideForTool } from "../lib/guides";
import { waitingPages } from "./waiting";

// Finished pages wait in data/waiting-pages.json until GitHub publishes them, one a week.
const live = publicPages.map((p) => p.path);
const hidden = waitingPages.flatMap((p) => p.paths);

describe("waiting pages", () => {
  it("are every finished page that isn't live, each listed once", () => {
    const finished = [
      ...allTools.flatMap((t) => ["/tools/" + t.slug, "/methodology/" + t.methodology]),
      ...allGuides.map((g) => "/guides/" + g.slug),
    ];
    expect([...hidden].sort()).toEqual(finished.filter((p) => !live.includes(p)).sort());
    expect(new Set([...live, ...hidden]).size).toBe(live.length + hidden.length);
  });
  it("say what has to be current on the day and how long their facts hold", () => {
    const sources = schedule.sources.map((s) => s.id);
    for (const page of waitingPages) {
      expect(page.name.length).toBeGreaterThan(5);
      for (const id of page.sources) expect(sources, page.name).toContain(id);
      expect(page.finished).toMatch(/^\d{4}-\d\d-\d\d$/);
      expect(page.publishBy > page.finished, page.name).toBe(true);
    }
  });
  it("aren't what a live calculator points to", () => {
    for (const tool of tools) {
      expect(tools.map((t) => t.id)).toContain(toolContent[tool.id].related);
      expect(live).toContain("/guides/" + guideForTool(tool.id).slug);
    }
  });
});
