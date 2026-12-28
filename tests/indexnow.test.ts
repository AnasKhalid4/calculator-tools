import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import {
  changedPaths,
  key,
  keyFile,
  origin,
  payload,
  sitemapMatches,
} from "../scripts/lib/indexnow.mjs";
import pages from "../data/public-pages.json";
import { siteOrigin } from "../lib/seo";

describe("telling Bing about changed pages", () => {
  it("serves the key at the site's root and names it in the workflow", () => {
    expect(key).toMatch(/^[0-9a-f]{32}$/);
    expect(existsSync(keyFile)).toBe(true);
    expect(readFileSync(keyFile, "utf8")).toBe(key);
    expect(readFileSync(".github/workflows/indexnow.yml", "utf8")).toContain(keyFile);
  });
  it("sends pages that are new, re-dated or gone, and leaves the rest alone", () => {
    const before = [
      { path: "/a", modified: "2026-12-01" },
      { path: "/b", modified: "2026-12-01" },
      { path: "/gone", modified: "2026-12-01" },
    ];
    const after = [
      { path: "/new", modified: "2026-12-28" },
      { path: "/a", modified: "2026-12-28" },
      { path: "/b", modified: "2026-12-01" },
    ];
    expect(changedPaths(before, after)).toEqual(["/new", "/a", "/gone"]);
    expect(changedPaths(after, after)).toEqual([]);
  });
  it("sends full addresses on this site only", () => {
    const body = payload(["/", "/tools", "/tools"]);
    expect(body.urlList).toEqual([origin + "/", origin + "/tools"]);
    expect(body.keyLocation).toBe(`${origin}/${key}.txt`);
    expect(siteOrigin === origin || siteOrigin.includes("localhost")).toBe(true);
  });
  it("waits until the live sitemap has the release's dates", () => {
    const xml = (list: { path: string; modified: string }[]) =>
      `<urlset>${list.map((p) => `<url><loc>${origin}${p.path}</loc><lastmod>${p.modified}</lastmod></url>`).join("")}</urlset>`;
    expect(sitemapMatches(xml(pages), pages)).toBe(true);
    expect(sitemapMatches(xml(pages.slice(1)), pages)).toBe(false);
    expect(
      sitemapMatches(xml([{ ...pages[0], modified: "2026-01-01" }, ...pages.slice(1)]), pages),
    ).toBe(false);
  });
});
