// Refreshes the gas and electricity prices when EIA has published new ones. GitHub runs it every
// weekday (.github/workflows/refresh-prices.yml).
//   node scripts/refresh-prices.mjs --due   only says whether new prices should be out by now
//   node scripts/refresh-prices.mjs         fetches, checks and publishes them
// Each source is its own release, so a problem with one never holds up the other. A price that
// moved more than `limits` allows waits for a person: run the workflow by hand and tick the box.
import { appendFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import config from "./release.config.mjs";
import { forHelp, report, solved } from "./lib/issues.mjs";
import { daysBetween, redate } from "./lib/queue.mjs";
import {
  liveProblem,
  pause,
  readJson,
  release,
  run,
  undoLocalChanges,
  writeJson,
} from "./lib/release.mjs";
import { evaluateSchedule } from "./lib/source-freshness.mjs";

const files = {
  gas: "data/eia-gasoline-weekly.json",
  electricity: "data/eia-residential-electricity-rates.json",
};
const sources = [
  {
    id: "eia-gasoline-weekly",
    name: "gas",
    page: "https://www.eia.gov/petroleum/gasdiesel/",
    // Largest believable change for the U.S. average and for one area, and how many days a release
    // may be late before he hears about it.
    limits: { us: 0.2, area: 0.35 },
    patience: 4,
    prices: () => readJson(files.gas).prices.map((p) => [p.name, p.value]),
    label: () => `week of ${readJson(files.gas).sourcePeriod}`,
  },
  {
    id: "eia-electricity-monthly",
    name: "electricity",
    page: "https://www.eia.gov/electricity/monthly/",
    limits: { us: 0.15, area: 0.45 },
    patience: 14,
    prices: () =>
      readJson(files.electricity).rates.map((r) => [r.code === "US" ? "U.S." : r.state, r.value]),
    label: () => readJson(files.electricity).sourcePeriod,
  },
];
const readText = (path) => readFile(path, "utf8");
const freshness = async (ids) => (await evaluateSchedule({ readText, ids })).results;
const today = (await evaluateSchedule({ readText, ids: [] })).today;
const problemTitle = (source) => `The ${source.name} prices could not be updated`;

/** Prices that moved more than the limits, as "Hawaii: 49.68 → 71.20". */
function bigChanges(before, after, limits) {
  const old = new Map(before);
  return after
    .filter(([name, value]) => {
      const was = old.get(name);
      return Math.abs(value / was - 1) > (name === "U.S." ? limits.us : limits.area);
    })
    .map(([name, value]) => `${name}: ${old.get(name)} → ${value}`);
}

async function refresh(source, status) {
  const before = { label: source.label(), prices: source.prices() };
  let update;
  for (let attempt = 1; attempt <= 3; attempt++) {
    update = run(config.update[source.id]);
    if (update.ok) break;
    if (attempt < 3) await pause();
  }
  console.log(update.tail);
  const [now] = await freshness([source.id]);
  if (!update.ok || !now.ok || source.label() === before.label) {
    undoLocalChanges();
    // EIA is often a day late after a holiday, and its site is sometimes down. Try again tomorrow.
    const late = daysBetween(status.nextRelease ?? today, today);
    console.log(`No new ${source.name} prices yet; they were due ${late} day(s) ago.`);
    if (late > source.patience)
      report(
        problemTitle(source),
        [
          `New ${source.name} prices were due ${late} days ago, and the site still shows the old ones (${before.label}). They are shown with their date, so nothing on the site is wrong. GitHub tries again every weekday.`,
          `**You don't have to do anything** unless this message is still open after two weeks.`,
          forHelp({
            log: update.tail,
            task: `The ${source.name} prices no longer update: the job refresh-prices.yml can't read ${source.page}. Find out what changed on that page and fix ${config.update[source.id].split(" ").at(-1)}.`,
          }),
        ].join("\n\n"),
      );
    return;
  }

  const big = bigChanges(before.prices, source.prices(), source.limits);
  if (big.length && process.env.ACCEPT_BIG_CHANGE !== "true") {
    undoLocalChanges();
    report(
      `Please look: the ${source.name} price changed a lot`,
      [
        `EIA's new ${source.name} prices are very different from the last ones, so I didn't put them on the site:`,
        big
          .slice(0, 10)
          .map((line) => `- ${line}`)
          .join("\n"),
        `1. Open ${source.page} and compare.\n2. If EIA shows the same new price, open https://github.com/${process.env.GITHUB_REPOSITORY}/actions/workflows/refresh-prices.yml, press **Run workflow**, tick the box and press the green button.\n3. If it doesn't, do nothing. The site keeps the old price with its date.`,
      ].join("\n\n"),
    );
    return;
  }

  const { pages } = readJson("data/source-schedule.json").sources.find((s) => s.id === source.id);
  writeJson("data/public-pages.json", redate(readJson("data/public-pages.json"), pages, today));
  const result = await release(`Refresh ${source.name} prices: ${source.label()}`);
  if (result.status === "live") {
    solved(
      problemTitle(source),
      `Solved: the site now shows the ${source.name} prices for the ${source.label()}.`,
    );
    solved(
      `Please look: the ${source.name} price changed a lot`,
      "The new prices are on the site.",
    );
    console.log(`The new ${source.name} prices are live.`);
    return;
  }
  undoLocalChanges();
  // Someone else pushed at the same moment: tomorrow's run does it.
  if (result.status === "not-pushed")
    return console.log("The push was refused. Trying again tomorrow.");
  const site =
    result.status === "not-live"
      ? "GitHub has the new prices, but the website still shows the old ones after 12 minutes. Open vercel.com, choose the project, and look at the newest deployment: it says what went wrong."
      : result.status === "undone"
        ? "The new prices were live for a few minutes. Then a check of the live site failed, so I put the old ones back."
        : "The new prices failed a check, so the site keeps the old ones with their date.";
  report(
    problemTitle(source),
    [
      site,
      forHelp({
        log: result.detail ?? "",
        task: `The new EIA ${source.name} prices (${source.label()}) fail a check in refresh-prices.yml. Run "npm run ${source.name === "gas" ? "update:gas" : "update:electricity"}", then "npm test", and fix what is wrong. If a sentence isn't true at the new price, change the sentence, not the test.`,
      }),
    ].join("\n\n"),
  );
}

const due = (await freshness(sources.map((s) => s.id))).filter((r) => !r.ok);
for (const r of due) console.log(r.message);
if (process.argv.includes("--due")) {
  if (!due.length) console.log("Both prices are current. Nothing to do today.");
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, `due=${due.length > 0}\n`);
} else if (due.length) {
  // A release can't be judged on a site that already has a problem. The Monday check reports it.
  const problem = await liveProblem();
  if (problem) console.log(`The live site has a problem, so nothing was changed.\n${problem}`);
  else
    for (const status of due)
      await refresh(
        sources.find((s) => s.id === status.id),
        status,
      );
}
