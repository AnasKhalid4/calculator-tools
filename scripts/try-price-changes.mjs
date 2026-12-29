// Would the site survive the next price releases without anyone touching a sentence? Changes the
// saved prices the way real releases could, runs every test on each version, lists what breaks and
// puts the files back. Run it for every new page that shows a gas or electricity price, because
// after January 2027 GitHub refreshes prices alone:  npm run test:prices   (about 4 minutes)
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { git, readJson, undoLocalChanges, writeJson } from "./lib/release.mjs";
import { todayIn } from "./lib/source-freshness.mjs";

const files = {
  gas: "data/eia-gasoline-weekly.json",
  rates: "data/eia-residential-electricity-rates.json",
  mirror: "public/reference/eia-residential-electricity-rates.json",
  state: "data/state-energy-prices.json",
  schedule: "data/source-schedule.json",
};
const today = todayIn("America/New_York");
const inDays = (n) => new Date(Date.parse(today) + n * 86400000).toISOString().slice(0, 10);
/** EIA publishes a month's electricity prices about 55 days after the month ends. */
const releaseOf = (period) =>
  new Date(Date.UTC(Number(period.slice(0, 4)), Number(period.slice(5)) + 1, 25))
    .toISOString()
    .slice(0, 10);
const round = (value, digits) => Number(value.toFixed(digits));

/** All gas prices times `factor`, with a small difference between areas. */
function gas(factor) {
  const file = readJson(files.gas);
  Object.assign(file, {
    sourcePeriod: inDays(-1),
    lastUpdated: today,
    nextRelease: inDays(7),
    retrievedAt: today,
  });
  file.prices.forEach(
    (p, i) => (p.value = round(p.value * factor * (1 + (((i * 7) % 5) - 2) / 200), 3)),
  );
  writeJson(files.gas, file);
}
/** All electricity prices times `factor`; `spread` makes states drift apart, `fall` sets the year. */
function electricity(factor, { period, spread = 0, fall } = {}) {
  const state = readJson(files.state),
    rates = readJson(files.rates),
    schedule = readJson(files.schedule);
  Object.assign(state.electricity, {
    currentPeriod: period,
    previousPeriod: `${Number(period.slice(0, 4)) - 1}${period.slice(4)}`,
    released: releaseOf(period),
  });
  state.checked = today;
  [state.us, ...state.states].forEach((s, i) => {
    const k = factor * (1 + ((((i * 37) % 11) - 5) * spread) / 100);
    s.current = round(s.current * k, 2);
    s.ytdCurrent = round(s.ytdCurrent * k, 2);
    if (fall === "none" && s.current <= s.previous) s.previous = round(s.current * 0.97, 2);
    if (fall === "all") s.previous = round(s.current * 1.05, 2);
  });
  Object.assign(rates, {
    sourcePeriod: period,
    lastUpdated: releaseOf(period),
    retrievedAt: today,
  });
  for (const r of rates.rates)
    r.value = (r.code === "US" ? state.us : state.states.find((s) => s.code === r.code)).current;
  schedule.sources.find((s) => s.id === "eia-electricity-monthly").nextReleaseByPeriod[period] = {
    nextRelease: new Date(Date.parse(releaseOf(period)) + 30 * 86400000).toISOString().slice(0, 10),
    checked: today,
  };
  writeJson(files.state, state);
  writeJson(files.rates, rates);
  writeJson(files.mirror, rates);
  writeJson(files.schedule, schedule);
}

const cases = {
  "gas −35%": () => gas(0.65),
  "gas −20%": () => gas(0.8),
  "gas −8%": () => gas(0.92),
  "gas +8%": () => gas(1.08),
  "gas +25%": () => gas(1.25),
  "gas +60%": () => gas(1.6),
  "electricity +4%, November": () => electricity(1.04, { period: "2027-11", spread: 1 }),
  "electricity −15%, December": () => electricity(0.85, { period: "2027-12", spread: 3 }),
  "electricity +10%, January": () => electricity(1.1, { period: "2028-01", spread: 1 }),
  "electricity up in every state": () => electricity(1.03, { period: "2027-02", fall: "none" }),
  "electricity down in every state": () => electricity(1, { period: "2027-03", fall: "all" }),
  "gas +40% and electricity +25%, June": () => {
    gas(1.4);
    electricity(1.25, { period: "2027-06", spread: 3 });
  },
};

if (git("status", "--porcelain", "--", ...Object.values(files))) {
  console.error("Commit the price files first: this puts them back from the last commit.");
  process.exit(1);
}
mkdirSync("reports", { recursive: true });
let broken = 0;
for (const [name, change] of Object.entries(cases)) {
  const report = "reports/price-changes.json";
  // A crashed test runner must never be mistaken for the previous simulation passing.
  rmSync(report, { force: true });
  let result;
  try {
    change();
    result = spawnSync("npx", ["vitest", "run", "--reporter=json", `--outputFile=${report}`], {
      encoding: "utf8",
    });
  } finally {
    undoLocalChanges();
  }
  if (result.error) throw result.error;
  const summary = readJson(report);
  const failed = summary.testResults.flatMap((file) =>
    file.assertionResults
      .filter((t) => t.status === "failed")
      .map(
        (t) =>
          `${file.name.split("/").at(-1)} › ${t.title}\n      ${t.failureMessages[0]?.split("\n")[0]}`,
      ),
  );
  if (
    !failed.length &&
    (result.status !== 0 ||
      !summary.success ||
      !summary.numPassedTests ||
      summary.numPassedTests !== summary.numTotalTests)
  ) {
    failed.push(
      "The test runner did not finish all tests successfully. " + (result.stderr ?? "").slice(-500),
    );
  }
  broken += failed.length;
  console.log(`${failed.length ? "BREAKS" : "ok    "} ${name}`);
  for (const f of failed) console.log(`    ${f}`);
}
console.log(broken ? `${broken} test(s) break.` : "Nothing breaks.");
process.exitCode = broken ? 1 : 0;
