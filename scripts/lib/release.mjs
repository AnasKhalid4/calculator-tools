// Takes a change to the data files from the working copy to the live site: check it, push it, wait
// for it, check the live site, and take it back if the live site is wrong. GitHub's jobs use it.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import config from "../release.config.mjs";

export const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
export const writeJson = (path, value) =>
  writeFileSync(path, JSON.stringify(value, null, 2) + "\n");
export const pause = (seconds = config.pauseBeforeRetry) =>
  new Promise((resolve) => setTimeout(resolve, seconds * 1000));
export const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const gitWorks = (...args) => spawnSync("git", args, { stdio: "ignore" }).status === 0;

/** Only these folders may change in an automatic release. */
const folders = ["data", "public/reference"];
export const undoLocalChanges = () => git("checkout", "--quiet", "HEAD", "--", ...folders);

export function run(command, env = {}) {
  const r = spawnSync(command, {
    shell: true,
    encoding: "utf8",
    env: { ...process.env, ...env },
    maxBuffer: 64 * 1024 * 1024,
  });
  const lines = ((r.stdout ?? "") + (r.stderr ?? "")).trim().split("\n");
  return { ok: r.status === 0, code: r.status, tail: lines.slice(-30).join("\n") };
}

/** Runs every check on the working copy. Returns the first that failed, or null. */
export function failedCheck(env = {}) {
  for (const check of config.checks) {
    const result = run(check.command, { ...check.env, ...env });
    console.log(`  ${result.ok ? "ok    " : "FAILED"} ${check.name}`);
    if (!result.ok) return { name: check.name, tail: result.tail };
  }
  return null;
}

/** Commits the data files and pushes them. False when the push is refused; then nothing remains. */
export function push(message) {
  if (process.env.REHEARSAL) {
    console.log(`[rehearsal, not pushed] ${message}\n${git("diff", "--stat", "--", ...folders)}`);
    return true;
  }
  const before = git("rev-parse", "HEAD");
  git("add", "--", ...folders);
  git("commit", "--quiet", "-m", message);
  if (gitWorks("push", "--quiet", config.remote, `HEAD:${config.branch}`)) return true;
  git("reset", "--hard", "--quiet", before);
  return false;
}

/** The live site, crawled up to three times so a short network problem doesn't count. */
export async function liveProblem() {
  mkdirSync("reports", { recursive: true });
  let result;
  for (let attempt = 1; attempt <= 3; attempt++) {
    result = run(config.liveCheck);
    if (result.ok) return null;
    if (attempt < 3) await pause();
  }
  return result.tail;
}

/**
 * Check, push, wait, check again.
 * @returns {Promise<{ status: "live" | "checks-failed" | "not-pushed" | "not-live" | "undone",
 *   detail?: string }>} Only "live" and "not-live" leave the change on the main branch.
 */
export async function release(message) {
  const failed = failedCheck();
  if (failed) return { status: "checks-failed", detail: `${failed.name}\n\n${failed.tail}` };
  const before = git("rev-parse", "HEAD");
  if (!push(message)) return { status: "not-pushed" };
  if (process.env.REHEARSAL) return { status: "live" };
  console.log(`  pushed ${git("rev-parse", "--short", "HEAD")}: ${message}`);
  const announced = run(config.announce + before);
  console.log("  " + announced.tail.replaceAll("\n", "\n  "));
  if (announced.code === 3) return { status: "not-live", detail: announced.tail };
  const problem = await liveProblem();
  if (!problem) return { status: "live" };
  // The commit is the newest one, so taking it back can't touch anything else.
  git("revert", "--no-edit", "HEAD");
  const undone = gitWorks("push", "--quiet", config.remote, `HEAD:${config.branch}`);
  return undone
    ? { status: "undone", detail: problem }
    : {
        status: "not-live",
        detail: `The live check failed and undoing it failed too.\n${problem}`,
      };
}
