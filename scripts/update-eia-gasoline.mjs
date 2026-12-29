// Refresh data/eia-gasoline-weekly.json from EIA's public page. No API key is needed.
//   npm run update:gas            fetch the page, check it, write the snapshot
//   npm run update:gas -- --check fetch and check only; change nothing
//   npm run update:gas -- --file=page.html   parse a saved copy of the page instead
// The snapshot must keep the same list of areas, because saved scenarios and the calculator's
// price menu refer to them by id. If EIA changes the table, this stops and says so.
import { readFile, writeFile } from "node:fs/promises";
import { parseGasolinePage, gasolineSnapshot } from "./lib/eia-gasoline.mjs";
import { todayIn } from "./lib/source-freshness.mjs";

const target = new URL("../data/eia-gasoline-weekly.json", import.meta.url);
const args = process.argv.slice(2);
const check = args.includes("--check");
const file = args.find((a) => a.startsWith("--file="))?.slice(7);

const html = file
  ? await readFile(file, "utf8")
  : await fetch("https://www.eia.gov/petroleum/gasdiesel/", {
      headers: { "User-Agent": "Mozilla/5.0 (RealCostTools data refresh)" },
      signal: AbortSignal.timeout(30000),
      redirect: "error",
    }).then((r) => {
      if (!r.ok) throw new Error(`EIA page answered ${r.status}.`);
      return r.text();
    });
const parsed = parseGasolinePage(html);
const today = todayIn("America/New_York");
let current = null;
try {
  current = JSON.parse(await readFile(target, "utf8"));
} catch {
  /* first run */
}
if (current) {
  if (parsed.week < current.sourcePeriod || parsed.released < current.lastUpdated)
    throw new Error("EIA's gasoline page is older than the saved release.");
  const before = current.prices.map((p) => p.id).join(",");
  const after = parsed.prices.map((p) => p.id).join(",");
  if (before !== after) {
    console.error(
      `EIA's gasoline table changed.\n  before: ${before}\n  after:  ${after}\nUpdate the snapshot by hand after checking the calculator's price menu.`,
    );
    process.exit(1);
  }
}
const us = parsed.prices[0];
console.log(
  `EIA regular gasoline, week of ${parsed.week}: U.S. $${us.value.toFixed(3)}/gal (${parsed.prices.length} areas). Released ${parsed.released}; next release ${parsed.nextRelease}.`,
);
if (parsed.released > today) throw new Error("This gasoline release is dated in the future.");
if (check) process.exit(0);
if (parsed.nextRelease <= today) {
  console.error(`EIA's next release (${parsed.nextRelease}) is today or past; try again later.`);
  process.exit(1);
}
await writeFile(target, JSON.stringify(gasolineSnapshot(parsed, today), null, 2) + "\n");
console.log(`Wrote data/eia-gasoline-weekly.json (retrieved ${today}, New York date).`);
