import { JSDOM } from "jsdom";
import { writeFile, mkdir } from "node:fs/promises";
import publicPages from "../data/public-pages.json" with { type: "json" };
import waiting from "../data/waiting-pages.json" with { type: "json" };
const args = process.argv.slice(2);
const origin = new URL(args.find((a) => !a.startsWith("--")) || "http://localhost:3001").origin;
const canonicalOrigin = new URL(
  args
    .find((a) => a.startsWith("--canonical-origin="))
    ?.split("=")
    .slice(1)
    .join("=") || origin,
).origin;
const expectIndexable = args.includes("--expect-indexable");
const reportPath = args.find((arg) => arg.startsWith("--report="))?.slice(9);
const paths = publicPages.map(({ path }) => path);
const expectedHeadings = {
  "/tools/car-repair-vs-replace": "Car repair cost calculator: is the repair worth it?",
  "/tools/rent-affordability-move-in": "Apartment move-in cost & rent affordability calculator",
  "/tools/appliance-electricity-cost": "Appliance electricity cost calculator",
  "/tools/commute-cost": "Commute cost calculator",
  "/tools/trip-gas-cost": "Gas calculator for trips: cost and each person’s share",
  "/tools/salary-to-hourly": "Salary to hourly calculator: convert your pay both ways",
  "/tools/mileage-reimbursement":
    "Mileage reimbursement calculator: does your rate cover the drive?",
  "/tools/rent-split": "Rent split calculator for roommates",
  "/tools/ev-charging-cost": "EV charging cost calculator: what a month of driving costs",
};
const reports = [],
  failures = [],
  titles = new Set(),
  descriptions = new Set(),
  links = new Set(),
  assets = new Set();
const expectedUrl = (path) => new URL(path, canonicalOrigin).href;
const get = (path) => fetch(new URL(path, origin), { signal: AbortSignal.timeout(20000) });
for (const path of paths) {
  const response = await get(path);
  const html = await response.text();
  const dom = new JSDOM(html),
    doc = dom.window.document;
  // Read metadata from <head> only: Google accepts rel="canonical" only in the head, and a
  // streamed copy at the end of <body> would otherwise pass unnoticed.
  const head = doc.head;
  const title = head.querySelector("title")?.textContent,
    description = head.querySelector('meta[name="description"]')?.content;
  const canonical = head.querySelector('link[rel="canonical"]')?.href;
  const robots = head.querySelector('meta[name="robots"]')?.content || "";
  const h1 = doc.querySelector("h1")?.textContent.trim();
  const jsonLd = [...doc.querySelectorAll('script[type="application/ld+json"]')].map((s) => {
    try {
      return JSON.parse(s.textContent);
    } catch {
      return null;
    }
  });
  const errors = [];
  if (response.status !== 200) errors.push("status " + response.status);
  if (doc.querySelectorAll("h1").length !== 1) errors.push("h1 count");
  if (!title || titles.has(title)) errors.push("missing/duplicate title");
  if (!description || descriptions.has(description)) errors.push("missing/duplicate description");
  if (doc.querySelectorAll('link[rel="canonical"]').length !== 1 || canonical !== expectedUrl(path))
    errors.push("canonical origin/path");
  if (
    doc.body.querySelector(
      'title, meta[name="description"], meta[name="robots"], meta[property^="og:"]',
    )
  )
    errors.push("metadata outside head");
  if (doc.documentElement.lang !== "en-US" || !doc.querySelector("main#main"))
    errors.push("language/landmarks");
  if (!robots || /noindex/i.test(robots) === expectIndexable)
    errors.push("unexpected indexing directive");
  if (expectIndexable && /noindex/i.test(response.headers.get("x-robots-tag") || ""))
    errors.push("HTTP noindex");
  if (head.querySelector('meta[property="og:url"]')?.content !== expectedUrl(path))
    errors.push("Open Graph URL");
  if (head.querySelector('meta[property="og:site_name"]')?.content !== "RealCostTools")
    errors.push("brand metadata");
  if (jsonLd.some((x) => x === null)) errors.push("invalid JSON-LD");
  if (expectedHeadings[path]) {
    if (h1 !== expectedHeadings[path]) errors.push("calculator intent H1");
    const asked = [...doc.querySelectorAll(".faq-item h3")].map((n) => n.textContent);
    if (!doc.querySelector(".cost-example-table") || asked.length < 5)
      errors.push("missing server-rendered examples/answers");
    // Answers stay on the page in the open, and the structured data repeats exactly those.
    if (doc.querySelector(".tool-reading details")) errors.push("text hidden behind a click");
    const faq = jsonLd.find((j) => j?.["@type"] === "FAQPage")?.mainEntity ?? [];
    const answers = [...doc.querySelectorAll(".faq-item p")].map((n) => n.textContent);
    if (
      faq.map((x) => x.name).join("|") !== asked.join("|") ||
      faq.map((x) => x.acceptedAnswer.text).join("|") !== answers.join("|")
    )
      errors.push("question structured data differs from the page");
    const app = jsonLd.find((j) => j?.["@type"] === "WebApplication");
    if (
      !app ||
      app.name !== h1 ||
      app.url !== expectedUrl(path) ||
      app.inLanguage !== "en-US" ||
      app.offers?.priceCurrency !== "USD"
    )
      errors.push("application structured data");
    const crumbs = jsonLd.find((j) => j?.["@type"] === "BreadcrumbList");
    if (crumbs?.itemListElement?.at(-1)?.item !== expectedUrl(path))
      errors.push("breadcrumb canonical");
  }
  if (path.startsWith("/guides/")) {
    const article = jsonLd.find((item) => item?.["@type"] === "Article");
    const crumbs = jsonLd.find((item) => item?.["@type"] === "BreadcrumbList");
    if (article?.headline !== h1 || article?.mainEntityOfPage !== expectedUrl(path))
      errors.push("guide article metadata");
    if (crumbs?.itemListElement?.at(-1)?.item !== expectedUrl(path))
      errors.push("guide breadcrumb canonical");
    if (
      !doc.querySelector(".guide-example-table") ||
      !doc.querySelector("#sources a[href^='https://']")
    )
      errors.push("missing guide example/source");
  }
  // Headings say what follows. Slogans end in a full stop.
  for (const n of doc.querySelectorAll("main h1, main h2, main h3"))
    if (/[.!]$/.test(n.textContent.trim())) errors.push("slogan heading: " + n.textContent.trim());
  for (const key of [
    "x-content-type-options",
    "referrer-policy",
    "x-frame-options",
    "permissions-policy",
  ])
    if (!response.headers.get(key)) errors.push("missing " + key);
  for (const a of doc.querySelectorAll("a[href]")) {
    const url = new URL(a.getAttribute("href"), origin + path);
    if (url.origin === origin) {
      links.add(url.pathname);
      if (
        url.pathname === path &&
        url.hash &&
        !doc.getElementById(decodeURIComponent(url.hash.slice(1)))
      )
        errors.push("broken fragment " + url.hash);
    }
  }
  for (const a of doc.querySelectorAll(
    'script[src],link[rel="stylesheet"][href],link[rel="icon"][href]',
  )) {
    const url = new URL(a.getAttribute("src") || a.getAttribute("href"), origin);
    if (url.origin === origin) assets.add(url.href);
  }
  titles.add(title);
  descriptions.add(description);
  reports.push({
    path,
    status: response.status,
    title,
    description,
    h1,
    canonical,
    robots,
    htmlBytes: Buffer.byteLength(html),
    jsonLdTypes: jsonLd.map((j) => j?.["@type"]),
    errors,
  });
  failures.push(...errors.map((e) => path + ": " + e));
  dom.window.close();
}
for (const path of links)
  if (!paths.includes(path)) {
    const response = await get(path);
    if (!response.ok) failures.push("Broken internal link " + path + " " + response.status);
  }
for (const asset of assets) {
  const response = await get(asset);
  if (!response.ok) failures.push("Broken asset " + new URL(asset).pathname);
}
// A finished page that isn't live yet must not be reachable, whatever links to it later.
for (const path of waiting.pages.flatMap((page) => page.paths)) {
  const response = await get(path);
  if (response.status !== 404) failures.push(`Waiting page ${path} answers ${response.status}`);
}
const queryChecks = [];
for (const path of paths.filter((path) => expectedHeadings[path]))
  for (const query of ["?utm_source=seo-qa", "?qa=1"]) {
    const response = await get(path + query);
    const dom = new JSDOM(await response.text());
    const canonical = dom.window.document.head.querySelector('link[rel="canonical"]')?.href;
    const passed = response.ok && canonical === expectedUrl(path);
    queryChecks.push({ path: path + query, canonical, passed });
    if (!passed) failures.push("Query canonical " + path + query);
    dom.window.close();
  }
const robots = await get("/robots.txt"),
  sitemap = await get("/sitemap.xml");
const robotsText = await robots.text();
// Only the client-navigation prefetch payloads may be disallowed on an indexable site.
const robotsPageRules = robotsText.replace(/^Disallow: \/\*[?&]_rsc=\s*$/gm, "");
if (!robots.ok || !robotsText.includes("Sitemap: " + expectedUrl("/sitemap.xml")))
  failures.push("Robots sitemap origin");
if (
  expectIndexable
    ? /Disallow:\s*\S/.test(robotsPageRules) || !/^Allow: \/\s*$/m.test(robotsText)
    : !/^Disallow: \/\s*$/m.test(robotsText)
)
  failures.push("Robots crawl policy");
const sitemapDom = new JSDOM(await sitemap.text(), { contentType: "text/xml" });
const sitemapUrls = [...sitemapDom.window.document.querySelectorAll("url > loc")].map(
  (n) => new URL(n.textContent).href,
);
if (
  !sitemap.ok ||
  sitemapUrls.length !== paths.length ||
  new Set(sitemapUrls).size !== paths.length ||
  paths.some((p) => !sitemapUrls.includes(expectedUrl(p)))
)
  failures.push("Sitemap canonical coverage");
for (const n of sitemapDom.window.document.querySelectorAll("lastmod"))
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(n.textContent) ||
    n.textContent > new Date().toISOString().slice(0, 10)
  )
    failures.push("Invalid sitemap lastmod");
sitemapDom.window.close();
for (const path of [
  "/qa-intentional-missing",
  "/tools/qa-intentional-missing",
  "/methodology/qa-intentional-missing",
  "/guides/qa-intentional-missing",
]) {
  const response = await get(path);
  if (response.status !== 404) failures.push("Expected 404 " + path + " got " + response.status);
}
const reference = await get("/reference/eia-residential-electricity-rates.json");
const rates = await reference.json();
if (rates.rates?.length !== 52) failures.push("Reference data coverage");
const report = {
  timestamp: new Date().toISOString(),
  origin,
  canonicalOrigin,
  expectIndexable,
  pages: reports,
  queryChecks,
  sitemapUrls,
  robotsText,
  internalPaths: links.size,
  assetsChecked: assets.size,
  referenceRows: rates.rates?.length,
  failures,
};
await mkdir(new URL("../docs/", import.meta.url), { recursive: true });
await writeFile(
  reportPath || new URL("../docs/qa-http-report.json", import.meta.url),
  JSON.stringify(report, null, 2) + "\n",
);
console.log(
  JSON.stringify(
    {
      pages: reports.length,
      queryChecks: queryChecks.length,
      internalPaths: links.size,
      assetsChecked: assets.size,
      failures,
    },
    null,
    2,
  ),
);
if (failures.length) process.exitCode = 1;
