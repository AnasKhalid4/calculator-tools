// Refreshes the gas and electricity prices when EIA has published new ones. GitHub runs it every
// day (.github/workflows/refresh-prices.yml), including between releases.
//   node scripts/refresh-prices.mjs --due   only says whether new prices should be out by now
//   node scripts/refresh-prices.mjs         fetches, checks and publishes them
// Each source is its own release, so a problem with one never holds up the other. A price that
// moved more than `limits` allows waits for a person: run the workflow by hand and tick the box.
import { pathToFileURL } from "node:url";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import config from "./release.config.mjs";
import { forHelp, report, solved } from "./lib/issues.mjs";
import { daysBetween, redate } from "./lib/queue.mjs";
import { git, liveProblem, pause, readJson, release, run, writeJson } from "./lib/release.mjs";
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
    prices: () => {
      const prices = readJson(files.electricity).rates.map((r) => [
        r.code === "US" ? "U.S." : r.state,
        r.value,
      ]);
      // Revisions to prior-year and year-to-date columns also change guide answers.
      if (config.electricityDetails) {
        const data = readJson(config.electricityDetails);
        for (const row of [{ ...data.us, state: "U.S." }, ...data.states])
          for (const field of ["previous", "ytdCurrent", "ytdPrevious"])
            prices.push([row.state + " " + field, row[field]]);
      }
      return prices;
    },
    label: () => readJson(files.electricity).sourcePeriod,
  },
];
const readText = (path) => readFile(path, "utf8");
const freshness = async (ids) => (await evaluateSchedule({ readText, ids })).results;
const today = (await evaluateSchedule({ readText, ids: [] })).today;
const problemTitle = (source) => `The ${source.name} prices could not be updated`;
const sourceTitle = (source) => problemTitle(source) + " (source check)";

/** Prices that moved more than the limits, as "Hawaii: 49.68 → 71.20". */
function bigChanges(before, after, limits) {
  const old = new Map(before);
  return after
    .filter(([name, value]) => {
      const was = old.get(name);
      return Math.abs(value / was - 1) > (name.startsWith("U.S.") ? limits.us : limits.area);
    })
    .map(([name, value]) => `${name}: ${old.get(name)} → ${value}`);
}

async function refresh(source, status) {
  // Roll back just this source to its state at entry. A rehearsal can already
  // contain a verified update to another price that has never been committed.
  const schedule = readJson("data/source-schedule.json");
  const entry = schedule.sources.find((s) => s.id === source.id);
  const filesToSave = [
    entry.file,
    entry.mirror,
    "data/source-schedule.json",
    "data/public-pages.json",
  ];
  if (source.name === "electricity") filesToSave.push(config.electricityDetails);
  const saved = filesToSave.filter(Boolean).map((path) => [path, readFileSync(path)]);
  const restore = () => {
    for (const [path, contents] of saved) writeFileSync(path, contents);
  };
  const before = { label: source.label(), prices: source.prices() };
  let update;
  for (let attempt = 1; attempt <= 3; attempt++) {
    update = run(config.update[source.id]);
    if (update.ok) break;
    if (attempt < 3) await pause();
  }
  console.log(update.tail);
  const [now] = await freshness([source.id]);
  const after = update.ok ? source.prices() : [];
  const invalid =
    !now.ok ||
    now.period < status.period ||
    now.released < status.released ||
    after.length !== before.prices.length ||
    after.some(
      ([name, price], index) =>
        name !== before.prices[index][0] || !Number.isFinite(price) || price <= 0,
    );
  if (!update.ok || invalid) {
    restore();
    const late = daysBetween(status.nextRelease ?? today, today);
    console.log(
      "Could not confirm the latest " + source.name + " figures. Keeping the dated copy.",
    );
    // A scheduled EIA release can arrive late over a holiday. An unexpected problem
    // between releases deserves immediate attention, even if the old dates still pass.
    if (status.status !== "newer-release-due" || late > source.patience)
      report(
        sourceTitle(source),
        [
          late > 0
            ? `New ${source.name} prices were due ${late} days ago.`
            : "The daily check needs attention.",
          `I could not confirm the ${source.name} prices at ${source.page}. The last saved figures (${before.label}) stay in place. Pages that need this source have to wait. GitHub tries again every day.`,
          forHelp({
            log: update.tail || now.message,
            task: `Check the official units, dates and rows at ${source.page} and the updater ${config.update[source.id]}. Keep the last confirmed data until they agree.`,
          }),
        ].join("\n\n"),
      );
    return false;
  }

  // A check date by itself is not a reason to deploy. A correction within the same
  // week or month is a genuine change and must pass the same checks as a new period.
  const sameFigures =
    before.label === source.label() &&
    now.released === status.released &&
    before.prices.every(([, value], i) => after[i][1] === value);
  if (status.ok && sameFigures && now.nextRelease === status.nextRelease) {
    restore();
    solved(sourceTitle(source), "The official table matches the saved figures again.");
    solved(
      `Please look: the ${source.name} price changed a lot`,
      "The official table matches the saved figures again.",
    );
    console.log("Verified " + source.name + ". No change.");
    return true;
  }

  const big = bigChanges(before.prices, after, source.limits);
  if (big.length && process.env.ACCEPT_BIG_CHANGE !== "true") {
    restore();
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

  const problem = await liveProblem();
  if (problem) {
    restore();
    console.log("The live site has a problem, so nothing was changed.\n" + problem);
    return false;
  }
  const { pages } = entry;
  if (!sameFigures)
    writeJson("data/public-pages.json", redate(readJson("data/public-pages.json"), pages, today));
  const result = await release(`Refresh ${source.name} prices: ${source.label()}`);
  if (result.status === "live") {
    solved(sourceTitle(source), "The official figures have been verified and published.");
    solved(
      problemTitle(source),
      `Solved: the site now shows the ${source.name} prices for the ${source.label()}.`,
    );
    solved(
      `Please look: the ${source.name} price changed a lot`,
      "The new prices are on the site.",
    );
    console.log(`The new ${source.name} prices are live.`);
    return true;
  }
  // A delayed deployment can leave a new commit on main. Restoring pre-push
  // files here would roll it back inside the next source's commit. Only a failed
  // preflight has uncommitted changes at this point (push resets a refused push).
  if (result.status === "checks-failed") restore();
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

// Only sources that actually passed this run can release a page. A failure
// for one feed never authorizes a fallback to an old price from that feed.
export async function checkSources() {
  if (!process.env.REHEARSAL && git("status", "--porcelain", "--", "data", "public/reference"))
    throw new Error("Save local data edits first. Source checks need a clean copy.");
  const verified = new Set();
  for (const source of sources) {
    const [status] = await freshness([source.id]);
    if (await refresh(source, status)) verified.add(source.id);
  }
  for (const [id, review] of Object.entries(config.reviews ?? {})) {
    const title = "Please check the " + review.name;
    let failure;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(await review.check(today));
        failure = null;
        break;
      } catch (error) {
        failure = error;
        if (attempt < 3) await pause();
      }
    }
    if (failure) {
      console.log(title, failure.message);
      report(
        title,
        `I could not confirm the saved figures. Check ${review.url} before making any change. GitHub will try again tomorrow.\n\n${failure.message}`,
      );
    } else {
      verified.add(id);
      solved(title, "The official source agrees with the saved data again.");
    }
  }
  // A successful read must also pass the normal expiry and mirror checks.
  const { results } = await evaluateSchedule({ readText });
  return new Set(results.filter((r) => r.ok && verified.has(r.id)).map((r) => r.id));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes("--due")) {
    const due = (await freshness(sources.map((s) => s.id))).filter((r) => !r.ok);
    for (const r of due) console.log(r.message);
    if (!due.length) console.log("Both prices are current. Nothing to do today.");
    if (process.env.GITHUB_OUTPUT)
      appendFileSync(process.env.GITHUB_OUTPUT, `due=${due.length > 0}\n`);
  } else await checkSources();
}
