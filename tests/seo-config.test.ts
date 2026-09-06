import { describe, expect, it } from "vitest";
import { resolveSiteConfig, canonicalUrl, crawlerRules } from "../lib/site-config.mjs";

describe("canonical and indexing configuration", () => {
  it("normalizes the owner's HTTPS origin and permits explicit indexing", () => {
    const config = resolveSiteConfig(" https://RealCostTools.online/ ", "true");
    expect(config).toEqual({
      siteOrigin: "https://realcosttools.online",
      productionIndexing: true,
      issues: [],
    });
    expect(canonicalUrl(config.siteOrigin, "/tools/commute-cost?utm_source=test#examples")).toBe(
      "https://realcosttools.online/tools/commute-cost",
    );
    expect(canonicalUrl(config.siteOrigin, "/")).toBe("https://realcosttools.online/");
  });
  it.each([
    undefined,
    "",
    "http://realcosttools.online",
    "https://localhost",
    "https://preview.localhost",
    "https://127.0.0.1",
    "https://192.168.1.2",
    "https://[::1]",
    "https://demo.local",
    "https://example.com",
    "https://preview.test",
    "https://realcosttools.online:3001",
  ])("does not index nonproduction origin %s", (url) => {
    expect(resolveSiteConfig(url, "true").productionIndexing).toBe(false);
  });
  it.each([
    "not a url",
    "ftp://realcosttools.online",
    "https://user:pass@realcosttools.online",
    "https://realcosttools.online/tools",
    "https://realcosttools.online?x=1",
    "https://realcosttools.online#main",
  ])("rejects a malformed canonical origin %s", (url) => {
    const config = resolveSiteConfig(url, "true");
    expect(config.productionIndexing).toBe(false);
    expect(config.siteOrigin).toBe("http://localhost:3000");
  });
  it.each([undefined, "false", "TRUE", "1"])("requires explicit opt-in instead of %s", (flag) => {
    expect(resolveSiteConfig("https://realcosttools.online", flag).productionIndexing).toBe(false);
  });
  it.each(["https://other.site", "//other.site", "/\\other.site"])(
    "rejects an external canonical path %s",
    (path) => {
      expect(() => canonicalUrl("https://realcosttools.online", path)).toThrow();
    },
  );
  it("allows production query crawling and blocks the preview", () => {
    expect(crawlerRules(true)).toEqual({ userAgent: "*", allow: "/" });
    expect(crawlerRules(false)).toEqual({ userAgent: "*", disallow: "/" });
  });
});
