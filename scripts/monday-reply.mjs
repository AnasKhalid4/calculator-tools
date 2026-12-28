// Reads Anas's answer to the Monday question, saves the number and, when the rule allows it,
// publishes the next waiting page. Workflow: .github/workflows/monday-reply.yml, which starts only
// on comments he writes himself. REPLY holds the comment, ISSUE the conversation's number.
import { readFile } from "node:fs/promises";
import config from "./release.config.mjs";
import { comment, forHelp, report } from "./lib/issues.mjs";
import * as words from "./lib/monday.mjs";
import { addCount, daysBetween, gate, goLive, readReply, readyPages } from "./lib/queue.mjs";
import {
  liveProblem,
  push,
  readJson,
  release,
  run,
  undoLocalChanges,
  writeJson,
} from "./lib/release.mjs";
import { evaluateSchedule, todayIn } from "./lib/source-freshness.mjs";

const files = {
  history: "data/index-history.json",
  waiting: "data/waiting-pages.json",
  live: "data/public-pages.json",
};
const issue = process.env.ISSUE;
const answer = (...lines) => comment(issue, lines.join("\n\n"));
const today = todayIn(config.timeZone);

/** If this throws, the workflow asks him to reply again. */
function save(message) {
  if (!push(message)) throw new Error(`Not saved, the push was refused: ${message}`);
}

async function publishNext() {
  const waiting = readJson(files.waiting);
  let livePages = readJson(files.live);
  if (waiting.paused || !gate(readJson(files.history).counts).open) return [];
  const newest = livePages
    .map((p) => p.published ?? "")
    .sort()
    .at(-1);
  if (newest && daysBetween(newest, today) < 6)
    return ["A page went live less than a week ago, so the next one follows next Monday."];
  // On a Tuesday or later a newer price may be out. This does nothing when the prices are current.
  console.log(run("node scripts/refresh-prices.mjs").tail);
  livePages = readJson(files.live);
  const { results } = await evaluateSchedule({ readText: (path) => readFile(path, "utf8") });
  const { ready } = readyPages(waiting.pages, {
    today,
    live: new Set(livePages.map((p) => p.path)),
    fresh: new Set(results.filter((r) => r.ok).map((r) => r.id)),
  });
  if (!ready.length) return ["No finished page is ready, so nothing new goes live this week."];
  if (await liveProblem())
    return [
      "The live site has a problem, so I didn't add a page. Please look at the other message about it.",
    ];

  const notes = [];
  for (const page of ready.slice(0, 3)) {
    console.log(`Trying ${page.name}`);
    writeJson(files.live, goLive(page, livePages, today));
    writeJson(files.waiting, { ...waiting, pages: waiting.pages.filter((p) => p !== page) });
    const result = await release(`Publish ${page.name}`);
    if (result.status === "live") return [words.published(page), ...notes];
    undoLocalChanges();
    if (result.status === "not-pushed")
      return [
        "Something else was being published at the same moment. Reply with the number again.",
      ];
    report(
      `${page.name} could not go live`,
      [
        {
          "checks-failed":
            "The page failed a check, so it stays hidden. The rest of the site didn't change.",
          undone:
            "The page was live for a few minutes. Then a check of the live site failed, so I took it back.",
          "not-live":
            "GitHub has the page, but the website doesn't show it after 12 minutes. Open vercel.com, choose the project, and look at the newest deployment: it says what went wrong.",
        }[result.status],
        forHelp({
          log: result.detail ?? "",
          task: `"${page.name}" is in data/waiting-pages.json and fails when it is published. Run "npm run waiting -- check" and fix what is wrong.`,
        }),
      ].join("\n\n"),
    );
    notes.push(`${page.name} could not go live. You get a separate message about it.`);
    if (result.status !== "checks-failed") return notes;
  }
  return notes;
}

const reply = readReply(process.env.REPLY ?? "");
const livePages = readJson(files.live);
if (reply.command) {
  const waiting = readJson(files.waiting);
  const paused = reply.command === "pause";
  if (waiting.paused !== paused) {
    writeJson(files.waiting, { ...waiting, paused });
    save(paused ? "Pause new pages" : "Resume new pages");
  }
  answer(
    paused
      ? "New pages are paused. Prices still refresh by themselves. Reply `resume` to start new pages again."
      : `New pages are on again. ${words.whereWeStand(readJson(files.history).counts, false)}`,
  );
} else if (reply.unclear) answer(words.unclear);
else if (reply.count > livePages.length * 2) answer(words.tooHigh(reply.count, livePages.length));
else {
  const file = readJson(files.history);
  const entry = {
    date: new Date().toISOString().slice(0, 10),
    indexed: reply.count,
    pages: livePages.length,
  };
  const { counts, corrects } = addCount(file.counts, entry);
  writeJson(files.history, { ...file, counts });
  save(`Record ${reply.count} indexed pages`);
  const { paused } = readJson(files.waiting);
  answer(words.saved({ history: counts, corrects, paused }), ...(await publishNext()));
}
