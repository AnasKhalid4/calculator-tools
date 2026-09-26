// Settings for scripts/publish-week.mjs. The end-to-end test swaps this file for its own.
const publishConfig = {
  // Publish dates are the calendar date in this time zone (the U.S. audience's date).
  timeZone: "America/New_York",
  production: "main",
  remote: "origin",
  siteOrigin: "https://realcosttools.online",
  // Run in order after the merge and dating. Any failure resets production to the pre-merge commit.
  checks: [
    { name: "TypeScript", command: "npx tsc --noEmit -p ." },
    { name: "oxlint", command: "npx oxlint lib app scripts tests data components" },
    { name: "App tests", command: "npx vitest run" },
    { name: "SEO-automation tests", command: "node --test tests/seo-automation.test.mjs" },
    { name: "Source freshness", command: "node scripts/check-source-freshness.mjs" },
    {
      name: "Production build",
      command: "node node_modules/vinext/dist/cli.js build",
      env: {
        NITRO_PRESET: "vercel",
        NEXT_PUBLIC_SITE_URL: "https://realcosttools.online",
        NEXT_PUBLIC_ALLOW_INDEXING: "true",
      },
    },
  ],
};
export default publishConfig;
