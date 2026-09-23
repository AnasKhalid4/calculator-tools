const localOrigin = "http://localhost:3000";

/** @param {string | undefined} rawUrl @param {string | undefined} allowIndexing @param {string} [deploymentEnvironment] */
export function resolveSiteConfig(rawUrl, allowIndexing, deploymentEnvironment) {
  const issues = [];
  let url;
  try {
    url = new URL(rawUrl?.trim() || localOrigin);
    if (
      !["https:", "http:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    )
      throw new Error("origin required");
  } catch {
    issues.push(
      "NEXT_PUBLIC_SITE_URL must be an HTTP(S) origin without a path, credentials, query, or fragment.",
    );
    url = new URL(localOrigin);
  }
  const host = url.hostname.replace(/\.$/, "").toLowerCase();
  const isPublicDomain =
    host.includes(".") &&
    !host.includes(":") &&
    !/^\d+(\.\d+){3}$/.test(host) &&
    !/(^|\.)(localhost|local|internal|test|invalid|example)$/.test(host) &&
    !/(^|\.)example\.(com|org|net)$/.test(host);
  if (!rawUrl?.trim()) issues.push("Set the final website origin.");
  if (url.protocol !== "https:" || !isPublicDomain || url.port)
    issues.push("Public indexing requires an HTTPS domain with no custom port.");
  if (allowIndexing !== "true")
    issues.push("Indexing is disabled until NEXT_PUBLIC_ALLOW_INDEXING=true.");
  if (deploymentEnvironment === "preview" || deploymentEnvironment === "development")
    issues.push("Indexing is disabled for this Vercel preview/development environment.");
  return {
    siteOrigin: url.origin,
    productionIndexing: issues.length === 0,
    issues,
  };
}

/** @param {string} origin @param {string} path */
export function canonicalUrl(origin, path) {
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\"))
    throw new Error("Canonical paths must be local absolute paths.");
  const url = new URL(path, origin);
  url.search = "";
  url.hash = "";
  return url.href;
}

// Client-navigation prefetch payloads. Pages are server-rendered, so crawlers never need them;
// Search Console showed them taking 42% of Googlebot's requests in September 2026.
export const rscPrefetchDisallows = ["/*?_rsc=", "/*&_rsc="];

/** @param {boolean} indexable */
export function crawlerRules(indexable) {
  // Query variants need to be crawlable so crawlers can read their clean canonical.
  return indexable
    ? { userAgent: "*", allow: "/", disallow: rscPrefetchDisallows }
    : { userAgent: "*", disallow: "/" };
}
