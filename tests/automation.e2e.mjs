// The jobs GitHub runs by itself, end to end in a throwaway repository: a local folder stands in for
// GitHub, small scripts stand in for EIA, the build and the live site, and a pretend `gh` keeps the
// issues in a file. Nothing here touches the real repository. Run: npm run test:automation
import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { todayIn } from "../scripts/lib/source-freshness.mjs";

const project = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = mkdtempSync(join(tmpdir(), "automation-"));
after(() => rmSync(base, { recursive: true, force: true }));
let work,
  remote,
  count = 0;

const today = todayIn("America/New_York");
const day = (offset) => new Date(Date.parse(today) + offset * 86400000).toISOString().slice(0, 10);
const git = (...args) => execFileSync("git", args, { cwd: work, encoding: "utf8" }).trim();
const write = (path, value) => {
  mkdirSync(dirname(join(work, path)), { recursive: true });
  writeFileSync(
    join(work, path),
    typeof value === "string" ? value : JSON.stringify(value, null, 2) + "\n",
  );
};
const read = (path) => JSON.parse(readFileSync(join(work, path), "utf8"));
/** A file as it is on the pretend GitHub, which is what Vercel would publish. */
const pushed = (path) =>
  JSON.parse(execFileSync("git", ["show", `main:${path}`], { cwd: remote, encoding: "utf8" }));
const log = () =>
  execFileSync("git", ["log", "--format=%s", "main"], { cwd: remote, encoding: "utf8" })
    .trim()
    .split("\n");
const issues = () =>
  existsSync(join(work, "../issues.json"))
    ? JSON.parse(readFileSync(join(work, "../issues.json"), "utf8"))
    : [];
const titled = (title, state) =>
  issues().filter((i) => i.title.includes(title) && (!state || i.state === state));
/** Switches for the stand-ins: a file that exists makes something go wrong or right. */
const flag = (name, value = "") => writeFileSync(join(work, "..", name), value);

function job(script, env = {}, ...args) {
  // Each GitHub run starts from a clean copy of the main branch.
  git("fetch", "-q", "origin");
  git("reset", "-q", "--hard", "origin/main");
  const r = spawnSync("node", [`scripts/${script}`, ...args], {
    cwd: work,
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: `${join(work, "../bin")}:${process.env.PATH}`,
      GITHUB_REPOSITORY: "owner/site",
      GITHUB_REPOSITORY_OWNER: "owner",
      GITHUB_OUTPUT: "",
      ACCEPT_BIG_CHANGE: "",
      REHEARSAL: "",
      ISSUE: "1",
      ...env,
    },
  });
  const out = r.stdout + r.stderr;
  assert.equal(r.status, 0, out);
  assert.equal(
    git("status", "--porcelain", "--untracked-files=no"),
    "",
    `left changes behind:\n${out}`,
  );
  return out;
}

const live = [
  "/",
  "/tools",
  "/guides",
  "/methodology",
  "/sources",
  "/tools/old",
  "/guides/old",
].map((path) => ({ path, modified: day(-30) }));
const page = (name, slug, extra = {}) => ({
  name,
  paths: [`/tools/${slug}`, `/methodology/${slug}`],
  finished: day(-20),
  sources: ["eia-gasoline-weekly"],
  publishBy: day(60),
  ...extra,
});
const history = (...numbers) => ({
  counts: numbers.map((indexed, i) => ({
    date: day(-7 * (numbers.length - i)),
    indexed,
    pages: 7,
  })),
});
const gasFile = (value, due) => ({
  sourcePeriod: day(due - 8),
  lastUpdated: day(due - 7),
  nextRelease: day(due),
  prices: [
    { name: "U.S.", value },
    { name: "Texas", value: value - 0.4 },
  ],
});
const powerFile = (value, period) => ({
  sourcePeriod: period,
  lastUpdated: day(-20),
  rates: [
    { state: "U.S. Average", code: "US", value },
    { state: "Hawaii", code: "HI", value: value * 2 },
  ],
});

beforeEach(() => {
  const home = join(base, String(++count));
  work = join(home, "work");
  remote = join(home, "remote.git");
  mkdirSync(join(home, "bin"), { recursive: true });
  execFileSync("git", ["init", "-q", "--bare", "-b", "main", remote]);
  execFileSync("git", ["clone", "-q", remote, work], { stdio: "ignore" });
  git("switch", "-q", "-c", "main");
  git("config", "user.name", "owner");
  git("config", "user.email", "1+owner@users.noreply.github.com");
  for (const folder of ["scripts", "scripts/lib"]) {
    mkdirSync(join(work, folder), { recursive: true });
    for (const f of readdirSync(join(project, folder)).filter((n) => n.endsWith(".mjs")))
      copyFileSync(join(project, folder, f), join(work, folder, f));
  }
  write(
    "scripts/release.config.mjs",
    `export default { timeZone: "America/New_York", siteOrigin: "https://example.test", remote: "origin", branch: "main",
  checks: [{ name: "Tests", command: "node stand-ins/checks.mjs" }],
  reviews: { "irs-mileage-rate": { name: "IRS mileage rates", url: "https://example.test/irs", async check() {
    if ((await import("node:fs")).existsSync("../irs-changed")) throw new Error("IRS notice changed");
    return "IRS verified";
  } } },
  update: { "eia-gasoline-weekly": "node stand-ins/update.mjs gas", "eia-electricity-monthly": "node stand-ins/update.mjs electricity" },
  announce: "node stand-ins/announce.mjs ", liveCheck: "node stand-ins/live.mjs", pauseBeforeRetry: 0 };\n`,
  );
  // EIA: copies the new file when there is one.
  write(
    "stand-ins/update.mjs",
    `import { existsSync, copyFileSync } from "node:fs";
const from = "../new-" + process.argv[2] + ".json";
const to = { gas: "data/eia-gasoline-weekly.json", electricity: "data/eia-residential-electricity-rates.json" }[process.argv[2]];
if (existsSync("../eia-down") || existsSync("../" + process.argv[2] + "-down")) { console.error("EIA answered 503"); process.exit(1); }
if (existsSync(from)) copyFileSync(from, to); console.log("read EIA");\n`,
  );
  // The checks fail when a file they read holds the word given in ../bad.
  write(
    "stand-ins/checks.mjs",
    `import { existsSync, readFileSync } from "node:fs";
const bad = existsSync("../bad") ? readFileSync("../bad", "utf8") : null;
if (bad && ["data/public-pages.json", "data/eia-gasoline-weekly.json"].some((f) => readFileSync(f, "utf8").includes(bad))) { console.error("a test failed because of " + bad); process.exit(1); }\n`,
  );
  write(
    "stand-ins/announce.mjs",
    `import { existsSync, writeFileSync } from "node:fs";
if (existsSync("../deploy-fails")) { console.error("The live site doesn't show this release."); process.exit(3); }
writeFileSync("../announced", process.argv[2]);\n`,
  );
  // The live site breaks for good when ../live-broken exists, or after a release with ../live-breaks.
  write(
    "stand-ins/live.mjs",
    `import { existsSync } from "node:fs";
if (existsSync("../live-broken") || (existsSync("../live-breaks") && existsSync("../announced"))) { console.error("canonical missing"); process.exit(1); }\n`,
  );
  write(
    "../bin/gh",
    `#!/usr/bin/env node
const { existsSync, readFileSync, writeFileSync } = require("node:fs");
const file = ${JSON.stringify(join(home, "issues.json"))}, a = process.argv.slice(2);
const all = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
const opt = (n) => { const i = a.findIndex((x) => x === "--" + n || x.startsWith("--" + n + "=")); return i < 0 ? undefined : a[i].includes("=") ? a[i].slice(n.length + 3) : a[i + 1]; };
const save = () => writeFileSync(file, JSON.stringify(all, null, 1));
if (a[0] === "label") process.exit(0);
if (a[1] === "list") console.log(JSON.stringify(all.filter((i) => i.label === opt("label") && (opt("state") === "all" || i.state === opt("state")))));
else if (a[1] === "create") { all.push({ number: all.length + 1, title: opt("title"), body: opt("body"), label: opt("label"), assignee: opt("assignee"), state: "open", comments: [] }); save(); console.log("https://github.com/owner/site/issues/" + all.length); }
else { const issue = all.find((i) => i.number === Number(a[2])); if (!issue) { console.error("no issue " + a[2]); process.exit(1); }
  if (a[1] === "comment") issue.comments.push(opt("body")); else if (a[1] === "close") { issue.state = "closed"; issue.comments.push(opt("comment")); } else process.exit(1); save(); }\n`,
  );
  chmodSync(join(home, "bin/gh"), 0o755);

  write("data/public-pages.json", live);
  write("data/waiting-pages.json", {
    paused: false,
    pages: [page("Page A", "a"), page("Page B", "b")],
  });
  write("data/index-history.json", history(3));
  write("data/reminders.json", { reminders: [] });
  write("data/eia-gasoline-weekly.json", gasFile(3.3, 2));
  write("data/eia-residential-electricity-rates.json", powerFile(18, "2026-10"));
  write("public/reference/readme.txt", "reference files\n");
  write("data/source-schedule.json", {
    timeZone: "America/New_York",
    sources: [
      {
        id: "eia-gasoline-weekly",
        name: "Gas",
        file: "data/eia-gasoline-weekly.json",
        periodField: "sourcePeriod",
        releasedField: "lastUpdated",
        nextReleaseField: "nextRelease",
        pages: ["/tools/old", "/tools/a"],
      },
      {
        id: "eia-electricity-monthly",
        name: "Electricity",
        file: "data/eia-residential-electricity-rates.json",
        periodField: "sourcePeriod",
        releasedField: "lastUpdated",
        nextReleaseByPeriod: {
          "2026-10": { nextRelease: day(10) },
          "2026-11": { nextRelease: day(40) },
        },
        pages: ["/guides/old"],
      },
    ],
  });
  git("add", "-A");
  git("commit", "-q", "-m", "start");
  git("push", "-q", "origin", "main");
});
/** Changes the starting files, on the pretend GitHub too. */
const start = (files) => {
  for (const [path, value] of Object.entries(files)) write(path, value);
  git("add", "-A");
  git("commit", "-q", "-m", "setup");
  git("push", "-q", "origin", "main");
};
const newGas = (value) =>
  writeFileSync(join(work, "../new-gas.json"), JSON.stringify(gasFile(value, 7), null, 2));
const dates = () =>
  Object.fromEntries(pushed("data/public-pages.json").map((p) => [p.path, p.modified]));

test("prices: does nothing while both are current", () => {
  const output = join(work, "../output");
  assert.match(
    job("refresh-prices.mjs", { GITHUB_OUTPUT: output }, "--due"),
    /Nothing to do today/,
  );
  assert.equal(readFileSync(output, "utf8"), "due=false\n");
  job("refresh-prices.mjs");
  assert.deepEqual(log(), ["start"]);
});

test("daily checks: the same dates with new prices count, a retrieval date alone does not", () => {
  flag("new-gas.json", JSON.stringify({ ...gasFile(3.3, 2), retrievedAt: today }));
  flag("new-electricity.json", JSON.stringify({ ...powerFile(18, "2026-10"), retrievedAt: today }));
  const unchanged = job("refresh-prices.mjs");
  assert.match(unchanged, /Verified electricity/);
  assert.match(unchanged, /Verified gas/);
  assert.match(unchanged, /IRS verified/);
  assert.deepEqual(log(), ["start"]);
  flag("new-gas.json", JSON.stringify(gasFile(3.4, 2)));
  flag("new-electricity.json", JSON.stringify(powerFile(18.1, "2026-10")));
  job("refresh-prices.mjs");
  assert.equal(pushed("data/eia-gasoline-weekly.json").prices[0].value, 3.4);
  assert.equal(pushed("data/eia-residential-electricity-rates.json").rates[0].value, 18.1);
  assert.equal(log().length, 3);
  job("refresh-prices.mjs");
  assert.equal(log().length, 3, "no second deployment for an unchanged check");
});

test("daily checks: accept early releases but reject older, missing and future data", () => {
  const missing = gasFile(3.25, 3);
  missing.prices.pop();
  for (const invalid of [gasFile(3.25, 1), missing, gasFile(3.25, 10)]) {
    flag("new-gas.json", JSON.stringify(invalid));
    job("refresh-prices.mjs");
    assert.deepEqual(log(), ["start"]);
  }
  assert.equal(titled("gas prices could not be updated", "open").length, 1);
  newGas(3.4);
  job("refresh-prices.mjs");
  assert.equal(pushed("data/eia-gasoline-weekly.json").prices[0].value, 3.4);
  assert.equal(titled("gas prices could not be updated", "closed").length, 1);
});

test("daily checks: a source outage holds its own pages even before the next release date", () => {
  start({ "data/index-history.json": history(1, 2, 3, 4) });
  flag("gas-down");
  job("monday-check.mjs");
  reply("5");
  assert.equal(dates()["/tools/a"], undefined);
  assert.equal(dates()["/tools/b"], undefined);
  assert.equal(titled("gas prices could not be updated", "open").length, 1);
  assert.match(talk(), /No finished page/);
});

test("daily checks: a large same-week correction waits for review even if the old file is in date", () => {
  start({ "data/index-history.json": history(1, 2, 3, 4) });
  flag("new-gas.json", JSON.stringify(gasFile(5, 2)));
  job("monday-check.mjs");
  reply("5");
  assert.equal(dates()["/tools/a"], undefined);
  assert.equal(titled("price changed a lot", "open").length, 1);
  assert.equal(pushed("data/eia-gasoline-weekly.json").prices[0].value, 3.3);
});

test("daily checks: a revised tax notice holds just the dependent page and never edits tax data", () => {
  const schedule = read("data/source-schedule.json");
  schedule.sources.push({
    ...schedule.sources[0],
    id: "irs-mileage-rate",
    name: "IRS",
    file: "data/tax.json",
  });
  const tax = { sourcePeriod: "year", lastUpdated: day(-2), nextRelease: day(180) };
  start({
    "data/index-history.json": history(1, 2, 3, 4),
    "data/source-schedule.json": schedule,
    "data/tax.json": tax,
    "data/waiting-pages.json": {
      paused: false,
      pages: [page("Page A", "a", { sources: ["irs-mileage-rate"] }), page("Page B", "b")],
    },
  });
  flag("irs-changed");
  job("monday-check.mjs");
  reply("5");
  assert.equal(dates()["/tools/a"], undefined);
  assert.equal(dates()["/tools/b"], today);
  assert.equal(titled("IRS mileage rates", "open").length, 1);
  assert.deepEqual(pushed("data/tax.json"), tax);
  rmSync(join(work, "../irs-changed"));
  job("refresh-prices.mjs");
  assert.equal(titled("IRS mileage rates", "closed").length, 1);
});

test("prices: a new price goes live with new dates on its own pages only", () => {
  start({ "data/eia-gasoline-weekly.json": gasFile(3.3, 0) });
  const output = join(work, "../output");
  job("refresh-prices.mjs", { GITHUB_OUTPUT: output }, "--due");
  assert.equal(readFileSync(output, "utf8"), "due=true\n");
  newGas(3.4);
  job("refresh-prices.mjs");
  assert.match(log()[0], /^Refresh gas prices: week of /);
  assert.equal(pushed("data/eia-gasoline-weekly.json").prices[0].value, 3.4);
  assert.equal(dates()["/tools/old"], today);
  assert.equal(dates()["/guides/old"], day(-30));
  assert.equal(dates()["/tools/a"], undefined, "a waiting page must not go live with a price");
  assert.equal(issues().length, 0);
});

test("prices: waits quietly for a late release, then tells him once, and closes it when solved", () => {
  start({ "data/eia-gasoline-weekly.json": gasFile(3.3, -2) });
  job("refresh-prices.mjs");
  assert.equal(issues().length, 0);
  start({ "data/eia-gasoline-weekly.json": gasFile(3.3, -6) });
  flag("eia-down");
  job("refresh-prices.mjs");
  job("refresh-prices.mjs");
  assert.equal(titled("gas prices could not be updated", "open").length, 1);
  assert.match(issues()[0].body, /were due 6 days ago/);
  assert.match(issues()[0].body, /EIA answered 503/);
  assert.equal(issues()[0].assignee, "owner");
  rmSync(join(work, "../eia-down"));
  newGas(3.35);
  job("refresh-prices.mjs");
  assert.equal(pushed("data/eia-gasoline-weekly.json").prices[0].value, 3.35);
  assert.equal(titled("gas prices could not be updated", "closed").length, 1);
});

test("prices: a failed check keeps the old price and doesn't hold up the other source", () => {
  start({
    "data/eia-gasoline-weekly.json": gasFile(3.3, 0),
    "data/source-schedule.json": (() => {
      const s = read("data/source-schedule.json");
      s.sources[1].nextReleaseByPeriod["2026-10"].nextRelease = day(-1);
      return s;
    })(),
  });
  newGas(3.456);
  writeFileSync(
    join(work, "../new-electricity.json"),
    JSON.stringify(powerFile(18.5, "2026-11"), null, 2),
  );
  flag("bad", "3.456");
  job("refresh-prices.mjs");
  assert.equal(pushed("data/eia-gasoline-weekly.json").prices[0].value, 3.3);
  assert.equal(pushed("data/eia-residential-electricity-rates.json").rates[0].value, 18.5);
  assert.deepEqual(log().slice(0, 2), ["Refresh electricity prices: 2026-11", "setup"]);
  assert.match(
    titled("gas prices could not be updated", "open")[0].body,
    /a test failed because of 3\.456/,
  );
});

test("prices: a very big change waits for a person", () => {
  start({ "data/eia-gasoline-weekly.json": gasFile(3.3, 0) });
  newGas(4.2);
  job("refresh-prices.mjs");
  assert.deepEqual(log().slice(0, 1), ["setup"]);
  assert.match(titled("price changed a lot", "open")[0].body, /U\.S\.: 3\.3 → 4\.2/);
  job("refresh-prices.mjs", { ACCEPT_BIG_CHANGE: "true" });
  assert.equal(pushed("data/eia-gasoline-weekly.json").prices[0].value, 4.2);
  assert.equal(titled("price changed a lot", "closed").length, 1);
});

test("prices: takes the release back when the live site is wrong afterwards", () => {
  start({ "data/eia-gasoline-weekly.json": gasFile(3.3, 0) });
  newGas(3.4);
  flag("live-breaks");
  job("refresh-prices.mjs");
  assert.match(log()[0], /^Revert "Refresh gas prices/);
  assert.equal(pushed("data/eia-gasoline-weekly.json").prices[0].value, 3.3);
  assert.equal(dates()["/tools/old"], day(-30));
  assert.match(titled("could not be updated", "open")[0].body, /put the old ones back/);
});

test("prices: says so when the website doesn't pick the release up", () => {
  start({ "data/eia-gasoline-weekly.json": gasFile(3.3, 0) });
  newGas(3.4);
  flag("deploy-fails");
  job("refresh-prices.mjs");
  assert.match(titled("could not be updated", "open")[0].body, /Open vercel\.com/);
  assert.equal(pushed("data/eia-gasoline-weekly.json").prices[0].value, 3.4);
  // Rereading the same price cannot prove the website deployed it.
  job("refresh-prices.mjs");
  assert.equal(titled("gas prices could not be updated", "open").length, 1);
  assert.equal(pushed("data/eia-gasoline-weekly.json").prices[0].value, 3.4);
});

test("prices: leaves a site that already has a problem alone", () => {
  start({ "data/eia-gasoline-weekly.json": gasFile(3.3, 0) });
  newGas(3.4);
  flag("live-broken");
  assert.match(job("refresh-prices.mjs"), /nothing was changed/);
  assert.deepEqual(log().slice(0, 1), ["setup"]);
});

test("monday: asks in one conversation, reports a broken site and opens each reminder once", () => {
  start({
    "data/reminders.json": {
      reminders: [
        {
          on: day(-3),
          title: "Renew the domain",
          why: "It runs out.",
          steps: ["Sign in.", "Renew it."],
          pages: ["every page"],
        },
        { on: day(30), title: "Too early", why: "Later.", steps: ["Wait."], pages: ["every page"] },
      ],
    },
  });
  job("monday-check.mjs");
  const [talk] = titled("Monday check");
  assert.equal(talk.assignee, "owner");
  assert.match(
    talk.comments[0],
    /How many of our 7 pages are in Google today\?\*\* \(Last number: 3/,
  );
  assert.match(talk.comments[0], /Next page: Page A \(2 pages are ready\)/);
  assert.match(talk.comments[0], /Electricity price: October 2026/);
  assert.equal(titled("Renew the domain").length, 1);
  assert.equal(titled("Too early").length, 0);
  flag("live-broken");
  job("monday-check.mjs");
  assert.equal(titled("Monday check").length, 1);
  assert.equal(titled("Monday check")[0].comments.length, 2);
  assert.match(titled("Monday check")[0].comments[1], /found a problem/);
  assert.equal(titled("The live site has a problem", "open").length, 1);
  assert.equal(titled("Renew the domain").length, 1);
  rmSync(join(work, "../live-broken"));
  job("monday-check.mjs");
  assert.equal(titled("The live site has a problem", "closed").length, 1);
});

const talk = () => titled("Monday check")[0].comments.at(-1);
const reply = (text) => job("monday-reply.mjs", { REPLY: text });

test("reply: saves the number and publishes nothing before the rule is met", () => {
  job("monday-check.mjs");
  reply("4\n\nOn Monday someone wrote:\n> 3 pages");
  assert.deepEqual(
    pushed("data/index-history.json").counts.map((c) => c.indexed),
    [3, 4],
  );
  assert.equal(pushed("data/index-history.json").counts[1].pages, 7);
  assert.match(talk(), /^Saved: 4 pages in Google, after 3 on .*up 1 week in a row/s);
  assert.deepEqual(log(), ["Record 4 indexed pages", "start"]);
  reply("5");
  assert.deepEqual(
    pushed("data/index-history.json").counts.map((c) => c.indexed),
    [3, 5],
  );
  assert.match(talk(), /This replaces the number you gave earlier this week/);
});

test("reply: asks again when the answer isn't one believable number", () => {
  job("monday-check.mjs");
  reply("thanks");
  assert.match(talk(), /couldn't find one number/);
  reply("44");
  assert.match(talk(), /44 looks too high, because the site has 7 pages/);
  assert.deepEqual(log(), ["start"]);
});

test("reply: publishes the next page after four rises, one a week", () => {
  start({ "data/index-history.json": history(1, 2, 3, 4) });
  job("monday-check.mjs");
  reply("5");
  assert.deepEqual(log().slice(0, 2), ["Publish Page A", "Record 5 indexed pages"]);
  assert.equal(dates()["/tools/a"], today);
  assert.equal(dates()["/methodology/a"], today);
  assert.equal(dates()["/tools"], today);
  assert.equal(dates()["/tools/old"], day(-30));
  assert.equal(dates()["/tools/b"], undefined);
  assert.deepEqual(
    pushed("data/waiting-pages.json").pages.map((p) => p.name),
    ["Page B"],
  );
  assert.match(talk(), /Page A is live:\*\* https:\/\/realcosttools\.online\/tools\/a/);
  assert.match(talk(), /Request indexing/);
  reply("6"); // a correction the same week must not publish another page
  assert.match(talk(), /less than a week ago/);
  assert.equal(dates()["/tools/b"], undefined);
});

test("reply: a page that fails its checks stays hidden and the next one goes live", () => {
  start({ "data/index-history.json": history(1, 2, 3, 4) });
  job("monday-check.mjs");
  flag("bad", "/tools/a");
  reply("5");
  assert.equal(dates()["/tools/a"], undefined);
  assert.equal(dates()["/tools/b"], today);
  assert.deepEqual(
    pushed("data/waiting-pages.json").pages.map((p) => p.name),
    ["Page A"],
  );
  assert.match(titled("Page A could not go live", "open")[0].body, /stays hidden/);
  assert.match(talk(), /Page B is live.*Page A could not go live/s);
});

test("reply: takes a new page back when the live site is wrong", () => {
  start({ "data/index-history.json": history(1, 2, 3, 4) });
  job("monday-check.mjs");
  flag("live-breaks");
  reply("5");
  assert.match(log()[0], /^Revert "Publish Page A"/);
  assert.equal(dates()["/tools/a"], undefined);
  assert.equal(pushed("data/waiting-pages.json").pages.length, 2);
  assert.equal(pushed("data/index-history.json").counts.at(-1).indexed, 5);
  assert.equal(titled("Page A could not go live", "open").length, 1);
});

test("reply: skips a page whose facts or figures are out of date", () => {
  start({
    "data/index-history.json": history(1, 2, 3, 4),
    "data/waiting-pages.json": {
      paused: false,
      pages: [page("Page A", "a", { publishBy: day(-1) }), page("Page B", "b")],
    },
  });
  job("monday-check.mjs");
  assert.match(talk(), /Page A has to wait: its facts were good until/);
  reply("5");
  assert.equal(dates()["/tools/a"], undefined);
  assert.equal(dates()["/tools/b"], today);
});

test("reply: refreshes a stale price before it publishes a page that shows it", () => {
  start({
    "data/index-history.json": history(1, 2, 3, 4),
    "data/eia-gasoline-weekly.json": gasFile(3.3, 0),
  });
  newGas(3.4);
  job("monday-check.mjs");
  reply("5");
  assert.equal(log()[0], "Publish Page A");
  assert.match(log()[1], /^Refresh gas prices: week of /);
  assert.equal(dates()["/tools/old"], today);
  assert.equal(dates()["/tools/a"], today);
});

test("reply: pause and resume", () => {
  start({ "data/index-history.json": history(1, 2, 3, 4) });
  job("monday-check.mjs");
  reply("Pause");
  assert.equal(pushed("data/waiting-pages.json").paused, true);
  reply("5");
  assert.match(talk(), /New pages are paused/);
  assert.equal(dates()["/tools/a"], undefined);
  reply("resume");
  assert.equal(pushed("data/waiting-pages.json").paused, false);
  assert.match(talk(), /New pages may go live, one a week/);
});

test("a rehearsal prints everything and changes nothing", () => {
  start({
    "data/index-history.json": history(1, 2, 3, 4),
    "data/eia-gasoline-weekly.json": gasFile(3.3, 0),
  });
  newGas(3.4);
  const env = { REHEARSAL: "1", REPLY: "5" };
  const run = (script) =>
    spawnSync("node", [`scripts/${script}`], {
      cwd: work,
      encoding: "utf8",
      env: { ...process.env, ...env, PATH: `${join(work, "../bin")}:${process.env.PATH}` },
    }).stdout;
  assert.match(run("refresh-prices.mjs"), /\[rehearsal, not pushed\] Refresh gas prices/);
  assert.match(run("monday-check.mjs"), /\[rehearsal, not sent\] Comment/);
  assert.match(run("monday-reply.mjs"), /not pushed\] Publish Page A.*Page A is live/s);
  assert.deepEqual(log().slice(0, 1), ["setup"]);
  assert.deepEqual(issues(), []);
});

test("reply: two falls in a row stop new pages", () => {
  start({ "data/index-history.json": history(1, 2, 3, 4, 5, 4) });
  job("monday-check.mjs");
  reply("3");
  assert.match(talk(), /The number fell 2 weeks in a row/);
  assert.equal(dates()["/tools/a"], undefined);
});
