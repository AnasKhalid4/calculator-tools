import { resolveSiteConfig } from "../lib/site-config.mjs";
const config = resolveSiteConfig(
  process.env.NEXT_PUBLIC_SITE_URL,
  process.env.NEXT_PUBLIC_ALLOW_INDEXING,
  process.env.VERCEL_ENV,
);
const blocked = [...config.issues];
const followUp = [];
if (!process.env.NEXT_PUBLIC_OPERATOR_NAME?.trim())
  followUp.push(
    "A public operator identity has not been provided. RealCostTools is the brand, not a verified legal entity.",
  );
if (!process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim())
  followUp.push("Contact form is a demo by owner request; it does not deliver messages.");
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
