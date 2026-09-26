import { readFile } from "node:fs/promises";
import { evaluateSchedule } from "./lib/source-freshness.mjs";
const readText = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");
const load = async (path) => JSON.parse(await readText(path));
const a = await load("data/eia-residential-electricity-rates.json"),
  b = await load("public/reference/eia-residential-electricity-rates.json");
if (
  JSON.stringify(a) !== JSON.stringify(b) ||
  a.rates.length !== 52 ||
  new Set(a.rates.map((r) => r.code)).size !== 52 ||
  a.rates.some((r) => !Number.isFinite(r.value) || r.value <= 0)
) {
  console.error("Reference files are inconsistent, incomplete, or invalid.");
  process.exit(1);
}
console.log(
  "52 reference rows verified. Period " + a.sourcePeriod + "; release " + a.lastUpdated + ".",
);
// Release-aware: a time-sensitive source fails once its publisher's next scheduled release date
// has arrived (data/source-schedule.json), and separately when it exceeds its age limit.
const { today, results, ok } = await evaluateSchedule({ readText });
for (const r of results)
  (r.ok ? console.log : console.error)((r.ok ? "OK  " : "FAIL ") + r.message);
console.log(`Checked ${results.length} time-sensitive source(s) on ${today} (America/New_York).`);
if (!ok) process.exitCode = 1;
