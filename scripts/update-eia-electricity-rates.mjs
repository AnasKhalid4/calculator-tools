import { readFile, writeFile, rename } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const snapshotUrl = new URL("data/eia-residential-electricity-rates.json", root);
const bundled = JSON.parse(await readFile(snapshotUrl, "utf8"));
const key = process.env.EIA_API_KEY?.trim();
const release = process.env.EIA_RELEASE_DATE;
const period = process.env.EIA_PERIOD;
if (!key) {
  console.log("No EIA_API_KEY configured. Retained the bundled reference snapshot.");
  process.exit(0);
}
if (!/^\d{4}-\d{2}-\d{2}$/.test(release ?? "") || !/^\d{4}-\d{2}$/.test(period ?? "")) {
  console.error(
    "Set EIA_PERIOD (YYYY-MM) and the verified EIA_RELEASE_DATE (YYYY-MM-DD). The release date must be checked on Electric Power Monthly; it is not inferred from retrieval time. Snapshot retained.",
  );
  process.exit(1);
}
const query = new URLSearchParams({
  api_key: key,
  frequency: "monthly",
  "data[0]": "price",
  "facets[sectorid][]": "RES",
  start: period,
  end: period,
  "sort[0][column]": "stateid",
  "sort[0][direction]": "asc",
  length: "100",
});
try {
  const response = await fetch("https://api.eia.gov/v2/electricity/retail-sales/data/?" + query, {
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("Reference request failed");
  const body = await response.json();
  const rows = body?.response?.data;
  if (!Array.isArray(rows) || body.error) throw new Error("Invalid reference response");
  const rates = bundled.rates.map(({ state, code }) => {
    const matches = rows.filter(
      (row) => row.stateid === code && row.period === period && row.sectorid === "RES",
    );
    if (matches.length !== 1) throw new Error("Missing or duplicate state reference");
    const row = matches[0],
      value = Number(row.price);
    if (
      !Number.isFinite(value) ||
      value <= 0 ||
      value > 1000 ||
      !String(row["price-units"]).toLowerCase().includes("kilowatthour")
    )
      throw new Error("Invalid price or unit");
    return { state, code, value, unit: "cents/kWh" };
  });
  if (rates.length !== 52 || new Set(rates.map((r) => r.code)).size !== 52)
    throw new Error("Incomplete state coverage");
  const today = new Date().toISOString().slice(0, 10);
  if (
    release > today ||
    period < bundled.sourcePeriod ||
    new Date(release + "T00:00:00Z").toISOString().slice(0, 10) !== release
  )
    throw new Error("Invalid publication period");
  const next = {
    ...bundled,
    source:
      "U.S. Energy Information Administration, electricity retail-sales API, residential sector",
    downloadUrl: "https://api.eia.gov/v2/electricity/retail-sales/data/",
    sourcePeriod: period,
    lastUpdated: release,
    retrievedAt: today,
    rates,
  };
  const text = JSON.stringify(next, null, 2) + "\n";
  // Validate everything before staging either file. API responses (which echo the key) are never saved/logged.
  const destinations = [
    snapshotUrl,
    new URL("public/reference/eia-residential-electricity-rates.json", root),
  ];
  for (const dest of destinations) await writeFile(new URL(dest.href + ".tmp"), text);
  for (const dest of destinations) await rename(new URL(dest.href + ".tmp"), dest);
  console.log(
    "Updated 52 residential reference rows for " +
      period +
      ". Review the data diff and run npm test, npm run check:sources, and npm run build.",
  );
} catch {
  console.error(
    "EIA update failed validation or the request could not complete. Existing snapshots are retained for request/validation failures. No API response or key was logged. Check both files if a filesystem write was interrupted.",
  );
  process.exitCode = 1;
}
