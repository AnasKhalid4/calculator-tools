// Messages to Anas. GitHub emails him each issue assigned to him and each comment on it, and an
// answer to that email becomes a comment. Uses the `gh` command, which GitHub's machines have.
import { execFileSync } from "node:child_process";

const gh = (...args) => execFileSync("gh", args, { encoding: "utf8" }).trim();
/** In a rehearsal the messages are only printed. */
const rehearse = (what, body) => {
  if (!process.env.REHEARSAL) return false;
  console.log(`\n[rehearsal, not sent] ${what}\n${body}\n`);
  return true;
};
const owner = process.env.GITHUB_REPOSITORY_OWNER;
export const repo = process.env.GITHUB_REPOSITORY ?? "AnasKhalid4/calculator-tools";

const list = (label, state) =>
  JSON.parse(
    gh(
      "issue",
      "list",
      "--label",
      label,
      "--state",
      state,
      "--limit",
      "200",
      "--json",
      "number,title",
    ),
  );
const find = (title, label, state) => list(label, state).find((i) => i.title === title)?.number;

function open(title, body, label) {
  if (rehearse(`New ${label} message: ${title}`, body)) return 0;
  gh("label", "create", label, "--force");
  const url = gh(
    "issue",
    "create",
    `--title=${title}`,
    `--body=${body}`,
    `--label=${label}`,
    `--assignee=${owner}`,
  );
  return Number(url.split("/").at(-1));
}

/** Tells him about a problem. While that message is still open it isn't sent again. */
export function report(title, body) {
  if (find(title, "needs-attention", "open")) return console.log(`Already reported: ${title}`);
  open(title, body, "needs-attention");
  console.log(`Reported: ${title}`);
}

/** Closes a problem that went away. */
export function solved(title, comment) {
  const number = find(title, "needs-attention", "open");
  if (number && !rehearse(`Close: ${title}`, comment))
    gh("issue", "close", String(number), "--comment", comment);
}

/** Opens a reminder once. A reminder he closed doesn't come back. */
export function remind(title, body) {
  if (find(title, "reminder", "all")) return;
  open(title, body, "reminder");
  console.log(`Reminder: ${title}`);
}

export function comment(number, body) {
  if (!rehearse("Comment", body)) gh("issue", "comment", String(number), "--body", body);
}

/** The one conversation where he answers each Monday. */
export function mondayIssue(title, body) {
  return find(title, "monday", "open") ?? open(title, body, "monday");
}

/** The end of a problem message: what happened to the site, the log, and words for an AI assistant. */
export function forHelp({ log, task }) {
  return [
    "**If you want help,** paste this into any AI assistant that can open GitHub:",
    "```text",
    `Repository: https://github.com/${repo}. Read AGENTS.md and docs/HANDOVER.md first.`,
    task,
    "Test the fix the way docs/PUBLISHING.md says before you push it.",
    "```",
    "<details><summary>Technical details</summary>",
    "",
    "```text",
    log.replaceAll("```", "'''").slice(-6000),
    "```",
    "</details>",
  ].join("\n");
}
