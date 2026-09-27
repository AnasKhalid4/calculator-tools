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
    { name: "Local crawl of the build", command: "node scripts/crawl-build.mjs" },
  ],
  // --yes (the GitHub workflow) publishes only when docs/releases/week-NN-gate.json on the week
  // branch marks every one of these "pass" and the fresh-eyes review has zero open findings.
  requiredGates: [
    "checks-and-build",
    "local-crawl",
    "numbers-traced",
    "quality-gate-7g",
    "fresh-eyes-review",
    "fresh-data",
    "images",
    "claims-verified",
  ],
  // `request NN` pushes this tag (plus -2, -3 … for later attempts) to start the workflow.
  requestTagPrefix: "publish-request/week-",
  // verify-live: wait for every new URL to answer 200 on siteOrigin, then run this crawl.
  liveWait: { timeoutSeconds: 900, intervalSeconds: 20 },
  liveCheck: {
    name: "Live crawl",
    command:
      "node scripts/qa-http.mjs https://realcosttools.online --canonical-origin=https://realcosttools.online --expect-indexable --report=reports/qa-live-publish.json",
  },
};
export default publishConfig;
