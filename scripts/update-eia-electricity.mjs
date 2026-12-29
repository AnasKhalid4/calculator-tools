// Refresh the state electricity prices from EIA's public pages. No API key is needed.
//   npm run update:electricity              fetch, check and write
//   npm run update:electricity -- --check   fetch and check only; change nothing
// It rewrites the calculator's snapshot and its public copy, the guides' state file and the next
// release date. The guides and calculators read those files, so no page needs editing. Then run
// `npm test`: it fails if the new prices make a sentence in a guide untrue.
import { readFile, writeFile } from "node:fs/promises";
import { refreshElectricity, releaseInfo, residentialPrices } from "./lib/eia-electricity.mjs";
import { todayIn } from "./lib/source-freshness.mjs";

const base = "https://www.eia.gov/electricity/monthly/";
const page = async (path) => {
  const response = await fetch(base + path, {
    headers: { "User-Agent": "Mozilla/5.0 (RealCostTools data refresh)" },
    signal: AbortSignal.timeout(30000),
    redirect: "error",
  });
  if (!response.ok) throw new Error(`EIA answered ${response.status} for ${base + path}`);
  return response.text();
};
const file = (path) => new URL("../" + path, import.meta.url);
const read = async (path) => JSON.parse(await readFile(file(path), "utf8"));
const files = {
  rates: "data/eia-residential-electricity-rates.json",
  mirror: "public/reference/eia-residential-electricity-rates.json",
  prices: "data/state-energy-prices.json",
  schedule: "data/source-schedule.json",
};

const [home, monthHtml, ytdHtml] = await Promise.all([
  page(""),
  page("epm_table_grapher.php?t=epmt_5_6_a"),
  page("epm_table_grapher.php?t=epmt_5_6_b"),
]);
const [rates, prices, schedule] = await Promise.all([
  read(files.rates),
  read(files.prices),
  read(files.schedule),
]);
const info = releaseInfo(home);
if (info.released < rates.lastUpdated || info.released > todayIn("America/New_York"))
  throw new Error("Unexpected electricity release date.");
for (const [html, table] of [
  [monthHtml, "5.6.A"],
  [ytdHtml, "5.6.B"],
]) {
  if (!html.includes("Table " + table + ".") || !/\(Cents per Kilowatthour\)/i.test(html))
    throw new Error("Expected EIA table " + table + " priced in cents per kilowatthour.");
}
const next = refreshElectricity({
  info,
  month: residentialPrices(monthHtml),
  ytd: residentialPrices(ytdHtml, { yearToDate: true }),
  today: todayIn("America/New_York"),
  rates,
  prices,
  schedule,
});
console.log(
  `EIA residential electricity, ${info.period}: U.S. ${next.prices.us.current}¢ per kWh (${next.prices.us.previous}¢ a year earlier), ${next.prices.states.length} states and D.C. Released ${info.released}; next release ${info.nextRelease}.`,
);
if (process.argv.includes("--check")) process.exit(0);
const json = (value) => JSON.stringify(value, null, 2) + "\n";
await writeFile(file(files.rates), json(next.rates));
await writeFile(file(files.mirror), json(next.rates));
await writeFile(file(files.prices), json(next.prices));
await writeFile(file(files.schedule), json(next.schedule));
console.log("Wrote the price files. Now run: npm test");
