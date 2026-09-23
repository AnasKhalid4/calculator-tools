import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import publicPages from "../../data/public-pages.json" with { type: "json" };
import {
  analyticsBody,
  daysBetween,
  pacificDate,
  shiftDate,
  windowsEnding,
  validateProperty,
} from "./core.mjs";

export function googleApi(token, fetchImpl = fetch) {
  return async (url, method = "GET", body) => {
    if (!["www.googleapis.com", "searchconsole.googleapis.com"].includes(new URL(url).hostname))
      throw new Error("Unexpected Google API host.");
    for (let attempt = 0; attempt < 3; attempt++) {
      const response = await fetchImpl(url, {
        method,
        redirect: "error",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(30000),
      });
      if (response.ok) {
        const text = await response.text();
        return text ? JSON.parse(text) : {};
      }
      if ((response.status === 429 || response.status >= 500) && attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
        continue;
      }
      // Google error bodies may echo account details. Never log credentials or full request headers.
      throw new Error(
        `Google API HTTP ${response.status} for ${new URL(url).pathname.includes("inspect") ? "URL inspection" : "Search Console"}.`,
      );
    }
  };
}
export async function queryAll(api, endpoint, body) {
  const rows = [];
  for (let startRow = 0; startRow < 50000; startRow += 25000) {
    const result = await api(endpoint, "POST", { ...body, startRow, rowLimit: 25000 });
    rows.push(...(result.rows || []));
    if (!result.rows || result.rows.length < 25000) return { rows, truncated: false };
  }
  return { rows, truncated: true };
}
export async function crawlSite(policy, fetchImpl = fetch) {
  const technical = { ok: true, errors: [], pages: [], sitemapUrls: [] };
  const get = async (path) => {
    const started = performance.now();
    const response = await fetchImpl(policy.origin + path, {
      redirect: "manual",
      signal: AbortSignal.timeout(20000),
      headers: { "User-Agent": "RealCostTools-WeeklyQA/1.0" },
    });
    return {
      response,
      text: await response.text(),
      responseMs: Math.round(performance.now() - started),
    };
  };
  try {
    const robots = await get("/robots.txt");
    if (
      robots.response.status !== 200 ||
      /^\s*Disallow:\s*\S/im.test(robots.text.replace(/^Disallow: \/\*[?&]_rsc=\s*$/gm, "")) ||
      !robots.text.includes(`Sitemap: ${policy.origin}/sitemap.xml`)
    )
      technical.errors.push(
        "robots.txt blocks paths, is unavailable, or omits the canonical sitemap.",
      );
    const sitemap = await get("/sitemap.xml");
    if (sitemap.response.status !== 200)
      throw new Error("Sitemap returned HTTP " + sitemap.response.status);
    const dom = new JSDOM(sitemap.text, { contentType: "text/xml" });
    technical.sitemapUrls = [...dom.window.document.querySelectorAll("url > loc")].map(
      (el) => new URL(el.textContent.trim()).href,
    );
    dom.window.close();
    const expected = publicPages
      .map((p) => new URL(p.path, policy.origin).href)
      .sort((a, b) => a.localeCompare(b));
    if (
      JSON.stringify([...technical.sitemapUrls].sort((a, b) => a.localeCompare(b))) !==
      JSON.stringify(expected)
    )
      technical.errors.push("Sitemap differs from the reviewed canonical page inventory.");
  } catch (error) {
    technical.errors.push("Crawl discovery failed: " + error.message);
  }
  const titles = new Set(),
    descriptions = new Set();
  for (const { path } of publicPages) {
    const page = { url: policy.origin + path, errors: [] };
    try {
      const { response, text, responseMs } = await get(path);
      Object.assign(page, { status: response.status, responseMs });
      if (response.status !== 200) page.errors.push("HTTP " + response.status);
      const dom = new JSDOM(text),
        doc = dom.window.document;
      page.title = doc.title;
      page.description = doc.querySelector('meta[name="description"]')?.content;
      page.canonical = doc.querySelector('link[rel="canonical"]')?.href;
      if (!page.title || titles.has(page.title)) page.errors.push("Missing/duplicate title");
      if (!page.description || descriptions.has(page.description))
        page.errors.push("Missing/duplicate description");
      titles.add(page.title);
      descriptions.add(page.description);
      if (doc.querySelectorAll('link[rel="canonical"]').length !== 1 || page.canonical !== page.url)
        page.errors.push("Canonical mismatch");
      if (doc.querySelectorAll("h1").length !== 1) page.errors.push("H1 count");
      const robots =
        [...doc.querySelectorAll('meta[name="robots"],meta[name="googlebot"]')]
          .map((el) => el.content)
          .join(",") +
        "," +
        (response.headers.get("x-robots-tag") || "");
      if (/\b(noindex|none)\b/i.test(robots)) page.errors.push("Page excludes indexing");
      if (doc.documentElement.lang !== "en-US") page.errors.push("U.S. language metadata missing");
      if (doc.querySelector('meta[property="og:url"]')?.content !== page.url)
        page.errors.push("Social canonical mismatch");
      const jsonLd = [...doc.querySelectorAll('script[type="application/ld+json"]')].map((el) =>
        JSON.parse(el.textContent),
      );
      if (
        path.startsWith("/tools/") &&
        (!jsonLd.some((item) => item["@type"] === "SoftwareApplication") ||
          !jsonLd.some((item) => item["@type"] === "BreadcrumbList"))
      )
        page.errors.push("Calculator structured data missing");
      dom.window.close();
    } catch (error) {
      page.errors.push("Fetch/parse failed: " + error.message);
    }
    technical.pages.push(page);
  }
  technical.ok =
    technical.errors.length === 0 && technical.pages.every((p) => p.errors.length === 0);
  return technical;
}
export async function sourceStatus(root, date) {
  try {
    const a = JSON.parse(
      await readFile(new URL("data/eia-residential-electricity-rates.json", root), "utf8"),
    );
    const b = JSON.parse(
      await readFile(
        new URL("public/reference/eia-residential-electricity-rates.json", root),
        "utf8",
      ),
    );
    const age = daysBetween(a.lastUpdated, date);
    const ok =
      JSON.stringify(a) === JSON.stringify(b) &&
      a.rates.length === 52 &&
      new Set(a.rates.map((r) => r.code)).size === 52 &&
      a.rates.every((r) => Number.isFinite(r.value) && r.value > 0) &&
      age >= 0 &&
      age <= 120;
    return {
      ok,
      ageDays: age,
      message: `${ok ? "Pass" : "Review required"}: EIA period ${a.sourcePeriod}, released ${a.lastUpdated}, ${age} days old. Dates and values are never automatically freshened.`,
    };
  } catch {
    return { ok: false, message: "Reference files are missing or invalid." };
  }
}
export async function collectReport({
  policy,
  token,
  property,
  root,
  now = new Date(),
  fetchImpl = fetch,
}) {
  const today = pacificDate(now);
  const report = {
    version: 1,
    generatedAt: now.toISOString(),
    runDate: today,
    sourceCommit: process.env.GITHUB_SHA || "local",
    property,
    complete: false,
    issues: [],
    collectionErrors: [],
    technical: await crawlSite(policy, fetchImpl),
    sources: await sourceStatus(root, today),
    inspections: [],
    sitemap: { submission: "not submitted" },
    analytics: { periods: {}, queries: [], devices: [], fresh: false, truncated: false },
    decisions: [],
  };
  if (!report.technical.ok)
    report.issues.push(
      "Live crawl checks failed. Resolve robots, HTTP, canonical, metadata, or sitemap errors shown below.",
    );
  if (!report.sources.ok) report.issues.push(report.sources.message);
  if (!token) {
    report.collectionErrors.push(
      "Google authentication is not configured. Add the Search Console service account and GitHub authentication settings.",
    );
  } else {
    try {
      validateProperty(property, policy.origin);
      const api = googleApi(token, fetchImpl);
      const base = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}`;
      const endpoint = base + "/searchAnalytics/query";
      const availability = await api(
        endpoint,
        "POST",
        analyticsBody(
          { startDate: shiftDate(today, -70), endDate: shiftDate(today, -3) },
          ["date"],
          false,
        ),
      );
      const dates = (availability.rows || [])
        .map((row) => row.keys?.[0])
        .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date))
        .sort((a, b) => a.localeCompare(b));
      const latest = dates.at(-1);
      report.analytics.latestAvailableDate = latest || null;
      report.analytics.fresh = Boolean(latest && daysBetween(latest, today) <= 7);
      report.analytics.windows = windowsEnding(latest || shiftDate(today, -3));
      if (!latest)
        report.issues.push(
          "No finalized search data returned in the availability window. Collect a baseline; do not interpret this as zero demand.",
        );
      else if (!report.analytics.fresh)
        report.issues.push(
          "Latest available finalized search data is more than seven days old. Metadata changes are blocked.",
        );
      for (const [name, window] of Object.entries(report.analytics.windows)) {
        const totals = await api(endpoint, "POST", analyticsBody(window));
        const pages = await queryAll(api, endpoint, analyticsBody(window, ["page"]));
        report.analytics.truncated ||= pages.truncated;
        report.analytics.periods[name] = { total: totals.rows?.[0] || null, pages: pages.rows };
      }
      const queries = await queryAll(
        api,
        endpoint,
        analyticsBody(report.analytics.windows.month, ["page", "query"]),
      );
      report.analytics.queries = queries.rows;
      report.analytics.truncated ||= queries.truncated;
      report.analytics.devices =
        (await api(endpoint, "POST", analyticsBody(report.analytics.windows.month, ["device"])))
          .rows || [];
      if (report.analytics.truncated)
        report.issues.push(
          "A 50,000-row collection cap was reached. Sample incomplete; changes blocked until the report strategy is reviewed.",
        );
      report.sitemap.registered = (await api(base + "/sitemaps")).sitemap || [];
      for (const { path } of publicPages) {
        const url = policy.origin + path;
        try {
          const result = await api(
            "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
            "POST",
            { inspectionUrl: url, siteUrl: property, languageCode: "en-US" },
          );
          const inspection = result.inspectionResult;
          if (!inspection?.indexStatusResult) throw new Error("Missing index status result.");
          report.inspections.push({ url, ...inspection });
        } catch (error) {
          report.collectionErrors.push(`${url}: ${error.message}`);
          report.inspections.push({ url, error: error.message });
        }
      }
      const problems = report.inspections.filter(
        (p) =>
          p.indexStatusResult?.verdict !== "PASS" || p.indexStatusResult?.googleCanonical !== p.url,
      );
      if (problems.length)
        report.issues.push(
          `${problems.length} pages need an indexing/canonical review. Inspection reflects Google's indexed copy; it is not a live indexing request.`,
        );
    } catch (error) {
      report.collectionErrors.push(error.message);
    }
  }
  report.complete = report.collectionErrors.length === 0;
  report.issues.push(...report.collectionErrors);
  if (report.complete && report.technical.ok)
    report.sitemap.submission = "eligible for submission after this report is saved";
  return report;
}
