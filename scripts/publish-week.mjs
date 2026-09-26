#!/usr/bin/env node
// Publish one prepared week to production. Plain-language steps for the owner: docs/PUBLISHING.md.
//
//   npm run publish:week -- NN              check, gate, merge, date, verify, ask, push, tag
//   npm run publish:week -- NN --dry-run    show everything, change nothing
//   npm run publish:week -- NN --force      skip only the "previous week is published" check
//   npm run publish:week -- status          each week: planned / in progress / ready / published
//
// Manifest format: docs/releases/README.md. Settings: scripts/publish-week.config.mjs.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { join } from "node:path";
import config from "./publish-week.config.mjs";
import { evaluateSchedule, todayIn } from "./lib/source-freshness.mjs";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const force = args.includes("--force");
const command = args.find((a) => !a.startsWith("--"));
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

async function publish(nn) {
  // 1. Check
  if (git("status", "--porcelain", "--untracked-files=no"))
    stop("Tracked files have uncommitted changes. Commit or stash them first.");
  git("fetch", "--quiet", "--tags", remote);
  const local = git("rev-parse", prod);
  if (local !== git("rev-parse", `${remote}/${prod}`))
    stop(`Local ${prod} and ${remote}/${prod} differ. Production must equal the remote first.`);
  const branches = weekBranches().filter((b) => b.startsWith(`content/week-${nn}-`));
  if (branches.length !== 1)
    stop(`Expected one branch content/week-${nn}-*, found ${branches.length || "none"}.`);
  const branch = branches[0];
  if (tagExists(nn)) stop(`Week ${nn} is already published (${tagFor(nn)}).`);
  if (gitOk("merge-base", "--is-ancestor", branch, prod))
    stop(`${branch} is already merged into ${prod}.`);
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
  if (problems.length) stop(`Run SHIP DAY for week ${nn} first.\n  - ${problems.join("\n  - ")}`);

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
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question("Push to production? (y/N) ")).trim().toLowerCase();
  rl.close();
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
  say(`Now finish the SHIP DAY session: live check, then Request Indexing with your yes.`);
}

try {
  if (command === "status") status();
  else if (/^\d{1,2}$/.test(command ?? "")) await publish(pad(Number(command)));
  else {
    say(
      "Usage: npm run publish:week -- NN [--dry-run] [--force]  |  npm run publish:week -- status",
    );
    process.exitCode = 1;
  }
} catch (error) {
  if (!(error instanceof Stop)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
