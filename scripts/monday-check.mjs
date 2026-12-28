// Every Monday: checks the live site, then asks Anas for one number and tells him where things
// stand, as a comment on the "Monday check" issue. GitHub emails it to him, and his answer comes
// back through scripts/monday-reply.mjs. It also opens the reminders that are due
// (data/reminders.json). Workflow: .github/workflows/monday-check.yml.
//   node scripts/monday-check.mjs --print   shows the message and sends nothing
import { readFile } from "node:fs/promises";
import config from "./release.config.mjs";
import { comment, forHelp, mondayIssue, remind, report, solved } from "./lib/issues.mjs";
import { mondayIntro, mondayMessage, mondayTitle } from "./lib/monday.mjs";
import { liveProblem, readJson } from "./lib/release.mjs";
import { evaluateSchedule, todayIn } from "./lib/source-freshness.mjs";

const print = process.argv.includes("--print");
const problem = print ? null : await liveProblem();
const { results } = await evaluateSchedule({ readText: (path) => readFile(path, "utf8") });
const message = mondayMessage({
  history: readJson("data/index-history.json").counts,
  waiting: readJson("data/waiting-pages.json"),
  livePages: readJson("data/public-pages.json"),
  gas: readJson("data/eia-gasoline-weekly.json"),
  electricity: readJson("data/eia-residential-electricity-rates.json"),
  freshness: results,
  problem,
  today: todayIn(config.timeZone),
});
if (print) console.log(`# ${mondayTitle}\n\n${mondayIntro}\n\n---\n\n${message}`);
else {
  comment(mondayIssue(mondayTitle, mondayIntro), message);
  const title = "The live site has a problem";
  if (problem)
    report(
      title,
      [
        "The Monday check of realcosttools.online found something wrong. Open the site in your browser first. If it doesn't open at all, look at vercel.com (deployments) and at the place where you bought the domain.",
        forHelp({
          log: problem,
          task: "The weekly check of the live site fails (scripts/qa-http.mjs). Find out why and fix it.",
        }),
      ].join("\n\n"),
    );
  else solved(title, "Solved: this week's check found nothing wrong.");
  const today = new Date().toISOString().slice(0, 10);
  for (const r of readJson("data/reminders.json").reminders)
    if (r.on <= today)
      remind(
        r.title,
        [
          r.why,
          r.steps.map((step, i) => `${i + 1}. ${step}`).join("\n"),
          forHelp({ log: r.pages.join("\n"), task: `${r.title}. ${r.why} ${r.steps.join(" ")}` }),
        ].join("\n\n"),
      );
}
