import { resolveSiteConfig } from "../lib/site-config.mjs";
import identity from "../data/public-site.json" with { type: "json" };
const config = resolveSiteConfig(
  process.env.NEXT_PUBLIC_SITE_URL,
  process.env.NEXT_PUBLIC_ALLOW_INDEXING,
  process.env.VERCEL_ENV,
);
const blocked = [...config.issues];
const followUp = [];
if (!identity.operatorName?.trim())
  followUp.push(
    "A public operator identity has not been provided. RealCostTools is the brand, not a verified legal entity.",
  );
if (!identity.contactEmail?.trim())
  followUp.push("A public contact inbox has not been configured.");
if (
  process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== "true" ||
  !/^G-[A-Z0-9]{6,20}$/.test(process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ?? "")
)
  followUp.push(
    "GA4 usage collection is not configured. Search Console remains a separate source of search performance data.",
  );
console.log(
  JSON.stringify(
    {
      origin: config.siteOrigin,
      indexingConfigured: config.productionIndexing,
      blocked,
      followUp,
      note: "Configuration check only. Verify the deployed HTML, sitemap, robots, HTTPS and redirects; then use the owner’s Search Console property. This script does not publish or verify ownership.",
    },
    null,
    2,
  ),
);
if (blocked.length) process.exitCode = 1;
