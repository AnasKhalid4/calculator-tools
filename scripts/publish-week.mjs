#!/usr/bin/env node
// Publish one prepared week to production. Plain-language steps for the owner: docs/PUBLISHING.md.
//
//   npm run publish:week -- NN              check, gate, merge, date, verify, ask, push, tag
//   npm run publish:week -- NN --dry-run    show everything, change nothing
//   npm run publish:week -- NN --force      skip only the "previous week is published" check
//   npm run publish:week -- status          each week: planned / in progress / ready / published
//   npm run publish:week -- request NN      check the week and its gate record, then push a
//                                           publish-request tag; GitHub Actions publishes it
//   node scripts/publish-week.mjs NN --yes  no prompt; needs a passing gate record (workflow only)
//   node scripts/publish-week.mjs verify-live NN [--open-fix]
//                                           after a push: wait for the new URLs, crawl live; on a
//                                           failure --open-fix pushes a fix/week-NN-live branch
//
// Manifest format: docs/releases/README.md. Settings: scripts/publish-week.config.mjs.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { join } from "node:path";
import config from "./publish-week.config.mjs";
import { evaluateSchedule, todayIn } from "./lib/source-freshness.mjs";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const force = args.includes("--force");
const yes = args.includes("--yes");
const openFix = args.includes("--open-fix");
const [command, weekArg] = args.filter((a) => !a.startsWith("--"));
const { production: prod, remote } = config;

class Stop extends Error {}
const stop = (message) => {
  throw new Stop(message);
};
const git = (...a) =>
  execFileSync("git", a, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const gitOk = (...a) => spawnSync("git", a, { stdio: "ignore" }).status === 0;
const say = (line = "") => console.log(line);
const pad = (n) => String(n).padStart(2, "0");

const root = git("rev-parse", "--show-toplevel");
process.chdir(root);

function weekBranches() {
  return git("for-each-ref", "--format=%(refname:short)", "refs/heads/content/")
    .split("\n")
    .filter((b) => /^content\/week-\d{2}-/.test(b));
}
const tagFor = (nn) => `published/week-${nn}`;
const tagExists = (nn) => gitOk("rev-parse", "-q", "--verify", `refs/tags/${tagFor(nn)}`);

function status() {
  const weeks = new Map();
  const roadmap = join(root, "docs", "ROADMAP.md");
  if (existsSync(roadmap))
    for (const line of readFileSync(roadmap, "utf8").split("\n")) {
      const m = line.match(/^\|\s*(\d{2})\s*\|\s*([^|]+?)\s*\|/);
      if (m) weeks.set(m[1], { nn: m[1], name: m[2] });
    }
  for (const branch of weekBranches()) {
    const nn = branch.slice(13, 15);
    weeks.set(nn, { ...weeks.get(nn), nn, branch });
  }
  for (const tag of git("tag", "-l", "published/week-*").split("\n").filter(Boolean)) {
    const nn = tag.slice(-2);
    weeks.set(nn, { ...weeks.get(nn), nn, tag });
  }
  say("Week  Status        Detail");
  for (const w of [...weeks.values()].sort((a, b) => a.nn.localeCompare(b.nn))) {
    let state = "planned",
      detail = w.name ?? "";
    if (w.tag) {
      state = "published";
      // The tag message carries the publish date in config.timeZone; commit dates use local time.
      const subject = git("tag", "-l", "--format=%(contents:subject)", w.tag);
      const date = subject.match(/on (\d{4}-\d{2}-\d{2})$/)?.[1] ?? "date unknown";
      detail = `${detail} (${date}, ${w.tag})`.trim();
    } else if (w.branch) {
      const merged = gitOk("merge-base", "--is-ancestor", w.branch, prod);
      const manifest = gitOk("cat-file", "-e", `${w.branch}:docs/releases/week-${w.nn}.json`);
      state = merged ? "merged, no tag" : manifest ? "ready" : "in progress";
      detail = `${detail} [${w.branch}]`.trim();
    }
    say(`${w.nn}    ${state.padEnd(13)} ${detail}`);
  }
}

// Replace the release's own "published" dates. Returns [{ file, from, to }].
function planDates(manifest, read, today) {
  const changes = [];
  for (const file of manifest.dates?.publishedFields ?? []) {
    const text = read(file);
    const hits = [...text.matchAll(/\bpublished:\s*"(\d{4}-\d{2}-\d{2})"/g)];
    if (hits.length !== 1)
      stop(`${file}: expected exactly one published: "YYYY-MM-DD" field, found ${hits.length}.`);
    changes.push({
      file,
      label: "published",
      from: hits[0][1],
      to: today,
      text: text.replace(hits[0][0], `published: "${today}"`),
    });
  }
  const pages = manifest.dates?.publicPages ?? [];
  if (pages.length) {
    const file = "data/public-pages.json";
    let text = read(file);
    for (const path of pages) {
      const re = new RegExp(
        `("path":\\s*"${path.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}",\\s*"modified":\\s*")(\\d{4}-\\d{2}-\\d{2})(")`,
      );
      const m = text.match(re);
      if (!m) stop(`${file}: no entry with a modified date for ${path}.`);
      changes.push({ file, label: `modified ${path}`, from: m[2], to: today });
      text = text.replace(re, `$1${today}$3`);
    }
    changes.push({ file, label: null, text });
  }
  return changes;
}

const gatePathFor = (nn) => `docs/releases/week-${nn}-gate.json`;

// The build session's gate record (docs/releases/README.md). Returns what blocks publishing.
function gateProblems(nn, ref) {
  const path = gatePathFor(nn);
  if (!gitOk("cat-file", "-e", `${ref}:${path}`))
    return [`No gate record ${path} on the week branch. The build session writes it last.`];
  let record;
  try {
    record = JSON.parse(git("show", `${ref}:${path}`));
  } catch {
    return [`${path} is not valid JSON.`];
  }
  const problems = [];
  if (record.week !== nn) problems.push(`${path}: week is "${record.week}", expected "${nn}".`);
  const gates = Array.isArray(record.gates) ? record.gates : [];
  for (const id of config.requiredGates ?? [])
    if (!gates.some((g) => g.id === id)) problems.push(`Gate "${id}" is missing.`);
  for (const g of gates)
    if (g.status !== "pass")
      problems.push(
        `Gate "${g.id}" is ${g.status ?? "not set"}: ${g.evidence || "no reason given"}`,
      );
    else if (!String(g.evidence ?? "").trim())
      problems.push(`Gate "${g.id}" is marked pass without evidence.`);
  const open = record.freshEyesReview?.openFindings;
  if (open !== 0)
    problems.push(
      `Fresh-eyes review has ${open ?? "an unknown number of"} open findings; it must be 0.`,
    );
  const checked = record.checkedCommit;
  if (!checked || !gitOk("cat-file", "-e", `${checked}^{commit}`))
    problems.push(`checkedCommit "${checked}" is not a commit in this repository.`);
  else if (!gitOk("merge-base", "--is-ancestor", checked, ref))
    problems.push(`checkedCommit ${checked.slice(0, 7)} is not on the week branch.`);
  else {
    const changed = git("diff", "--name-only", checked, ref)
      .split("\n")
      .filter((f) => f && f !== path);
    if (changed.length)
      problems.push(
        `Changed after the gate was checked at ${checked.slice(0, 7)}: ${changed.join(", ")}. ` +
          "Re-run the quality gate and rewrite the gate record.",
      );
  }
  return problems;
}

// Steps 1–2, shared by publishing and `request`: repository checks and the release gates.
// `request` checks against the remote's production (`base`), so a stale local main is fine.
async function prepare(nn, { strictGate, base = prod }) {
  // 1. Check
  if (git("status", "--porcelain", "--untracked-files=no"))
    stop("Tracked files have uncommitted changes. Commit or stash them first.");
  git("fetch", "--quiet", "--tags", remote);
  if (base === prod && git("rev-parse", prod) !== git("rev-parse", `${remote}/${prod}`))
    stop(`Local ${prod} and ${remote}/${prod} differ. Production must equal the remote first.`);
  const branches = weekBranches().filter((b) => b.startsWith(`content/week-${nn}-`));
  if (branches.length !== 1)
    stop(`Expected one branch content/week-${nn}-*, found ${branches.length || "none"}.`);
  const branch = branches[0];
  if (tagExists(nn)) stop(`Week ${nn} is already published (${tagFor(nn)}).`);
  if (gitOk("merge-base", "--is-ancestor", branch, base))
    stop(`${branch} is already merged into ${base}.`);
  const prev = pad(Number(nn) - 1);
  if (Number(nn) > 1 && !tagExists(prev) && !force)
    stop(`Week ${prev} is not published yet (no ${tagFor(prev)} tag). Use --force to override.`);
  const manifestPath = `docs/releases/week-${nn}.json`;
  if (!gitOk("cat-file", "-e", `${branch}:${manifestPath}`))
    stop(`${branch} has no ${manifestPath}.`);
  const fromBranch = (p) => git("show", `${branch}:${p}`);
  const manifest = JSON.parse(fromBranch(manifestPath));
  const title = manifest.tool ?? manifest.title ?? branch;
  say(`Week ${nn}: ${title}  [${branch}]`);

  // 2. Gate: time-sensitive sources and images, read from the week branch
  const problems = [];
  const ids = (manifest.timeSensitiveSources ?? []).map((s) => (typeof s === "string" ? s : s.id));
  if (ids.length) {
    const { today, results } = await evaluateSchedule({
      readText: async (p) => fromBranch(p),
      ids,
    });
    for (const r of results) {
      say(`  ${r.ok ? "fresh" : "STALE"}  ${r.message}`);
      if (!r.ok) problems.push(r.message);
    }
    say(`  (sources checked against ${today}, ${config.timeZone})`);
  }
  for (const image of manifest.images ?? [])
    if (!gitOk("cat-file", "-e", `${branch}:${image}`)) problems.push(`Missing image: ${image}`);
  if (problems.length)
    stop(
      `Run SHIP DAY for week ${nn} first. Nothing was changed.\n  - ${problems.join("\n  - ")}\n` +
        "Stale data or a missing image blocks publishing: the data must be refreshed from its " +
        "source (or the image added) on the week branch, then run this command again.",
    );

  const gate = gateProblems(nn, branch);
  if (strictGate && gate.length)
    stop(`The gate record does not allow publishing week ${nn}:\n  - ${gate.join("\n  - ")}`);
  say(
    gate.length
      ? `  Gate record: not passing (needed only for --yes and request): ${gate[0]}`
      : `  Gate record: every gate passes, 0 open findings`,
  );
  return { branch, manifest, title };
}

async function request(nn) {
  if (force) stop("request does not take --force: the workflow publishes weeks in order only.");
  const base = `${remote}/${prod}`;
  const { branch, title } = await prepare(nn, { strictGate: true, base });
  if (!gitOk("merge-tree", "--write-tree", base, branch))
    stop("Merge conflict. Run SHIP DAY; it merges production into the week branch first.");
  const first = `${config.requestTagPrefix}${nn}`;
  const taken = new Set(
    git("ls-remote", "--tags", remote, `refs/tags/${first}*`)
      .split("\n")
      .map((l) => l.split("refs/tags/")[1])
      .filter(Boolean)
      .concat(git("tag", "-l", `${first}*`).split("\n").filter(Boolean)),
  );
  let tag = first;
  for (let n = 2; taken.has(tag); n++) tag = `${first}-${n}`;
  if (dryRun) {
    say(`DRY RUN — would tag ${branch} as ${tag} and push the tag to ${remote}.`);
    return;
  }
  git("tag", "-a", tag, "-m", `Publish request for week ${nn}: ${title}`, branch);
  if (!gitOk("push", "--quiet", remote, `refs/tags/${tag}`))
    stop(
      `Could not push ${tag} to ${remote}. Check your connection or login, then run: git push ${remote} ${tag}`,
    );
  say(`\nPushed ${tag}. GitHub Actions now checks and publishes week ${nn}.`);
  say(`Watch it: GitHub → your repository → Actions → "Publish week".`);
}

async function verifyLive(nn) {
  const manifestPath = `docs/releases/week-${nn}.json`;
  if (!existsSync(manifestPath))
    stop(
      `${manifestPath} is not in this checkout. Run verify-live on production after publishing.`,
    );
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const urls = manifest.urls ?? [];
  const { timeoutSeconds, intervalSeconds } = config.liveWait;
  const status = async (path) => {
    try {
      const r = await fetch(config.siteOrigin + path, {
        redirect: "manual",
        signal: AbortSignal.timeout(20000),
      });
      return r.status;
    } catch {
      return 0;
    }
  };
  const deadline = Date.now() + timeoutSeconds * 1000;
  let waiting = urls;
  while (waiting.length) {
    const codes = await Promise.all(waiting.map(status));
    waiting = waiting.filter((_, i) => codes[i] !== 200);
    if (!waiting.length) break;
    if (Date.now() > deadline)
      stop(
        `Not live after ${Math.round(timeoutSeconds / 60)} minutes: ${waiting.join(", ")}.\n` +
          "The deploy may not have run or may have failed: check the Vercel dashboard. " +
          "No fix branch was opened, because these pages never went live.",
      );
    say(`  waiting for the deploy: ${waiting.length} URL(s) not live yet`);
    await new Promise((r) => setTimeout(r, intervalSeconds * 1000));
  }
  say(`All ${urls.length} new URLs answer 200 on ${config.siteOrigin}.`);

  const problems = [];
  for (const image of manifest.images ?? []) {
    const path = image.replace(/^public(?=\/)/, "");
    const code = await status(path);
    if (code !== 200) problems.push(`Image ${path} answers ${code}.`);
  }
  mkdirSync("reports", { recursive: true });
  const r = spawnSync(config.liveCheck.command, {
    shell: true,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  const output = ((r.stdout ?? "") + (r.stderr ?? "")).trim();
  if (r.status !== 0)
    problems.push(`${config.liveCheck.name} failed:\n${output.split("\n").slice(-25).join("\n")}`);
  if (!problems.length) {
    say(`${config.liveCheck.name} passed. Week ${nn} is live and checks out.`);
    return;
  }
  let note = "";
  if (openFix) {
    const base = `fix/week-${nn}-live`;
    const exists = (b) =>
      gitOk("rev-parse", "-q", "--verify", `refs/heads/${b}`) ||
      git("ls-remote", "--heads", remote, b) !== "";
    let fix = base;
    for (let n = 2; exists(fix); n++) fix = `${base}-${n}`;
    git("branch", fix, "HEAD");
    note = gitOk("push", "--quiet", remote, fix)
      ? `\nOpened ${fix} from production for the fix. Nothing else was pushed.`
      : `\nCould not push ${fix}; it exists only in this checkout.`;
  }
  stop(`Live check failed for week ${nn}:\n  - ${problems.join("\n  - ")}${note}`);
}

async function publish(nn) {
  const { branch, manifest, title } = await prepare(nn, { strictGate: yes });
  const fromBranch = (p) => git("show", `${branch}:${p}`);
  const today = todayIn(config.timeZone);
  const mergeMessage = `Publish week ${nn}: ${title}`;

  if (dryRun) {
    const conflict = !gitOk("merge-tree", "--write-tree", prod, branch);
    say(`\nDRY RUN — nothing will be changed.`);
    say(`Merge: git merge --no-ff -m "${mergeMessage}" ${branch} into ${prod}`);
    say(conflict ? "  WOULD CONFLICT: Run SHIP DAY first." : "  merges cleanly");
    say(`Dates (${config.timeZone}, ${today}):`);
    for (const c of planDates(manifest, fromBranch, today).filter((c) => c.label))
      say(`  ${c.file}: ${c.label} ${c.from} -> ${c.to}`);
    say("Checks: " + config.checks.map((c) => c.name).join(", "));
    say(`Then: ask "Push to production? (y/N)", push ${prod}, tag ${tagFor(nn)}.`);
    say("URLs: " + (manifest.urls ?? []).map((u) => config.siteOrigin + u).join(" "));
    return;
  }

  // 3. Merge
  git("switch", "--quiet", prod);
  const preMerge = git("rev-parse", "HEAD");
  const rollback = (why) => {
    spawnSync("git", ["merge", "--abort"], { stdio: "ignore" });
    git("reset", "--hard", "--quiet", preMerge);
    stop(`${why}\n${prod} is back at ${preMerge.slice(0, 7)}. Nothing was pushed.`);
  };
  if (!gitOk("merge", "--no-ff", "-m", mergeMessage, branch)) {
    spawnSync("git", ["merge", "--abort"], { stdio: "ignore" });
    git("reset", "--hard", "--quiet", preMerge);
    stop("Merge conflict. Run SHIP DAY; it merges production into the week branch first.");
  }

  // 4. Date: only the release's own published fields
  const changes = planDates(manifest, (p) => readFileSync(p, "utf8"), today);
  for (const c of changes) if (c.text !== undefined) writeFileSync(c.file, c.text);
  const dated = [...new Set(changes.map((c) => c.file))];
  for (const c of changes.filter((c) => c.label))
    say(`  ${c.file}: ${c.label} ${c.from} -> ${c.to}`);

  // 5. Verify
  for (const check of config.checks) {
    process.stdout.write(`  ${check.name} ... `);
    const r = spawnSync(check.command, {
      shell: true,
      encoding: "utf8",
      env: { ...process.env, ...check.env },
      maxBuffer: 64 * 1024 * 1024,
    });
    if (r.status !== 0) {
      say("FAILED");
      say(((r.stdout ?? "") + (r.stderr ?? "")).trim().split("\n").slice(-25).join("\n"));
      rollback(`Check failed: ${check.name}.`);
    }
    say("ok");
  }

  // 6. Publish
  if (git("status", "--porcelain", "--untracked-files=no")) {
    git("add", "--", ...dated);
    git("commit", "--quiet", "-m", `Set publish date for week ${nn}: ${today}`);
  }
  say(`\nReady to publish week ${nn}: ${title}`);
  say(`  Date: ${today} (${config.timeZone})`);
  say(git("log", "--oneline", `${preMerge}..HEAD`));
  for (const u of manifest.urls ?? []) say(`  ${config.siteOrigin}${u}`);
  let answer = "y";
  if (yes) say("Push to production? yes (--yes: every gate in the gate record passes)");
  else {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    answer = (await rl.question("Push to production? (y/N) ")).trim().toLowerCase();
    rl.close();
  }
  if (answer !== "y" && answer !== "yes") {
    git("reset", "--hard", "--quiet", preMerge);
    say(`Not pushed. ${prod} is back at ${preMerge.slice(0, 7)}.`);
    return;
  }
  const tagMessage = `Published week ${nn}: ${title} on ${today}`;
  if (!gitOk("push", "--quiet", remote, prod))
    stop(
      `Push failed. The merge and date commits are on local ${prod}; nothing reached ${remote}.\n` +
        `Fix the connection or login, then run:\n  git push ${remote} ${prod}\n` +
        `  git tag -a ${tagFor(nn)} -m "${tagMessage}"\n  git push ${remote} ${tagFor(nn)}`,
    );
  git("tag", "-a", tagFor(nn), "-m", tagMessage);
  if (!gitOk("push", "--quiet", remote, tagFor(nn)))
    stop(`Production was pushed, but the tag push failed. Run: git push ${remote} ${tagFor(nn)}`);

  // 7. Next steps
  say(`\nPublished week ${nn} and tagged ${tagFor(nn)}. New URLs:`);
  for (const u of manifest.urls ?? []) say(`  ${config.siteOrigin}${u}`);
  // The by-hand run checks the live site itself; the workflow (--yes) runs verify-live as its
  // own step.
  if (!yes) {
    say(
      `\nChecking the live site (waits for Vercel, up to ${config.liveWait.timeoutSeconds / 60} minutes) ...`,
    );
    try {
      await verifyLive(nn);
    } catch (error) {
      if (error instanceof Stop)
        stop(`Week ${nn} WAS PUBLISHED, but the live check found a problem:\n${error.message}`);
      throw error;
    }
  }
  say("Next: request indexing for the new URLs in Search Console (by hand).");
}

try {
  const week = /^\d{1,2}$/.test(weekArg ?? "") ? pad(Number(weekArg)) : null;
  if (command === "status") status();
  else if (command === "request" && week) await request(week);
  else if (command === "verify-live" && week) await verifyLive(week);
  else if (/^\d{1,2}$/.test(command ?? "")) await publish(pad(Number(command)));
  else {
    say(
      "Usage: npm run publish:week -- NN [--dry-run] [--force] [--yes]  |  -- status\n" +
        "       npm run publish:week -- request NN [--dry-run]  |  -- verify-live NN [--open-fix]",
    );
    process.exitCode = 1;
  }
} catch (error) {
  if (!(error instanceof Stop)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
