// Commands for the jobs GitHub runs (scripts/lib/release.mjs). tests/automation.e2e.mjs swaps this
// file for stand-ins.
import { reviews } from "./lib/reviewed-sources.mjs";

const releaseConfig = {
  reviews,
  electricityDetails: "data/state-energy-prices.json",
  // Page dates are the calendar date here, because the readers are in the United States.
  timeZone: "America/New_York",
  siteOrigin: "https://realcosttools.online",
  remote: "origin",
  branch: "main",
  // Every one has to pass before anything is pushed.
  checks: [
    { name: "TypeScript", command: "npx tsc --noEmit -p ." },
    { name: "Lint", command: "npx oxlint lib app scripts tests data components" },
    { name: "Tests", command: "npx vitest run" },
    { name: "Search automation tests", command: "node --test tests/seo-automation.test.mjs" },
    {
      name: "Production build",
      command: "node node_modules/vinext/dist/cli.js build",
      env: {
        NITRO_PRESET: "vercel",
        NEXT_PUBLIC_SITE_URL: "https://realcosttools.online",
        NEXT_PUBLIC_ALLOW_INDEXING: "true",
      },
    },
    { name: "Crawl of the build", command: "node scripts/crawl-build.mjs" },
  ],
  update: {
    "eia-gasoline-weekly": "node scripts/update-eia-gasoline.mjs",
    "eia-electricity-monthly": "node scripts/update-eia-electricity.mjs",
  },
  // Waits until the push is live, then tells Bing which pages changed since a commit.
  announce: "node scripts/indexnow.mjs --since=",
  liveCheck:
    "node scripts/qa-http.mjs https://realcosttools.online --canonical-origin=https://realcosttools.online --expect-indexable --report=reports/qa-live.json",
  // Seconds to wait before trying again.
  pauseBeforeRetry: 60,
};
export default releaseConfig;
