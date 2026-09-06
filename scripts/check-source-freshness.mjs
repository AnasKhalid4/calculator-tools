import { readFile } from "node:fs/promises";
const load = async (path) =>
  JSON.parse(await readFile(new URL("../" + path, import.meta.url), "utf8"));
const a = await load("data/eia-residential-electricity-rates.json"),
  b = await load("public/reference/eia-residential-electricity-rates.json");
const age = Math.floor((Date.now() - Date.parse(a.lastUpdated + "T00:00:00Z")) / 86400000);
if (
  JSON.stringify(a) !== JSON.stringify(b) ||
  a.rates.length !== 52 ||
  new Set(a.rates.map((r) => r.code)).size !== 52 ||
  a.rates.some((r) => !Number.isFinite(r.value) || r.value <= 0) ||
  !Number.isFinite(age) ||
  age < 0
) {
  console.error("Reference files are inconsistent, incomplete, or invalid.");
  process.exit(1);
}
console.log(
  "52 reference rows verified. Period " +
    a.sourcePeriod +
    "; release " +
    a.lastUpdated +
    "; age " +
    age +
    " days.",
);
if (age > 120) {
  console.error("Reference snapshot is older than 120 days. Review EIA and update the snapshot.");
  process.exitCode = 1;
}
