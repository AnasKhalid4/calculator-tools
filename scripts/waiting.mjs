// The finished pages that aren't live yet (data/waiting-pages.json), for whoever builds them.
//   npm run waiting              the rule, the list, and what each page still needs
//   npm run waiting -- check     builds the site with every waiting page on, runs all checks, and
//                                puts the files back
//   npm run waiting -- on        leaves them on, to look at in a browser. Never commit this.
//   npm run waiting -- off       puts the files back
import { readFile } from "node:fs/promises";
import config from "./release.config.mjs";
import { whereWeStand } from "./lib/monday.mjs";
import { goLive, readyPages } from "./lib/queue.mjs";
import { failedCheck, git, readJson, writeJson } from "./lib/release.mjs";
import { evaluateSchedule, todayIn } from "./lib/source-freshness.mjs";

const live = "data/public-pages.json",
  list = "data/waiting-pages.json";
const today = todayIn(config.timeZone);
const [command = "status"] = process.argv.slice(2);

function on() {
  if (git("status", "--porcelain", "--", live, list))
    throw new Error(`Commit your changes to ${live} and ${list} first: "off" would erase them.`);
  const waiting = readJson(list);
  let pages = readJson(live);
  for (const page of waiting.pages) pages = goLive(page, pages, today);
  writeJson(live, pages);
  writeJson(list, { ...waiting, pages: [] });
  console.log(`On for now: ${waiting.pages.map((p) => p.name).join(", ") || "nothing is waiting"}`);
}
const off = () => git("checkout", "--quiet", "HEAD", "--", live, list);

if (command === "on") on();
else if (command === "off") off();
else if (command === "check") {
  on();
  try {
    const failed = failedCheck();
    if (failed) {
      console.error(`\n${failed.name} failed:\n${failed.tail}`);
      process.exitCode = 1;
    } else console.log("Every waiting page passes every check.");
  } finally {
    off();
  }
} else {
  const waiting = readJson(list);
  const { results } = await evaluateSchedule({ readText: (path) => readFile(path, "utf8") });
  const { ready, blocked } = readyPages(waiting.pages, {
    today,
    live: new Set(readJson(live).map((p) => p.path)),
    fresh: new Set(results.filter((r) => r.ok).map((r) => r.id)),
  });
  console.log(whereWeStand(readJson("data/index-history.json").counts, waiting.paused));
  for (const page of ready) console.log(`ready    ${page.name} (until ${page.publishBy})`);
  for (const { page, why } of blocked) console.log(`waiting  ${page.name}: ${why}`);
}
