// End-to-end test for scripts/publish-week.mjs in a throwaway repository with a local bare
// remote. Never touches this repository's remote. Run: npm run test:publish
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import http from "node:http";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { todayIn } from "../scripts/lib/source-freshness.mjs";

const project = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = mkdtempSync(join(tmpdir(), "publish-week-e2e-"));
const bare = join(base, "remote.git");
const work = join(base, "work");
const today = todayIn("America/New_York");

// Stands in for the live site in verify-live tests: path -> status, 404 otherwise.
const live = new Map();
const server = http.createServer((req, res) => {
  res.writeHead(live.get(new URL(req.url, "http://x").pathname) ?? 404).end();
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const liveOrigin = `http://127.0.0.1:${server.address().port}`;

const run = (cwd, cmd, args) =>
  execFileSync(cmd, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const git = (...a) => run(work, "git", a);
const write = (p, text) => {
  mkdirSync(dirname(join(work, p)), { recursive: true });
  writeFileSync(join(work, p), text);
};
const read = (p) => readFileSync(join(work, p), "utf8");
const commitAll = (msg) => {
  git("add", "-A");
  git("commit", "-q", "-m", msg);
};
const publish = (args, input = "") => {
  const r = spawnSync("node", ["scripts/publish-week.mjs", ...args], {
    cwd: work,
    encoding: "utf8",
    input,
  });
  return { code: r.status, out: (r.stdout ?? "") + (r.stderr ?? "") };
};
// verify-live needs the test process free to answer the stand-in live site.
const publishAsync = (args, input = "") =>
  new Promise((resolve) => {
    const child = spawn("node", ["scripts/publish-week.mjs", ...args], { cwd: work });
    child.stdin.end(input);
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (code) => resolve({ code, out }));
  });
// Everything that must stay identical when a command claims to change nothing.
const state = () => ({
  refs: git("for-each-ref", "--format=%(refname) %(objectname)"),
  remote: run(bare, "git", ["for-each-ref", "--format=%(refname) %(objectname)"]),
  status: git("status", "--porcelain"),
  head: git("rev-parse", "--abbrev-ref", "HEAD"),
});
const manifest = (nn, slug, tool, extra) =>
  JSON.stringify(
    {
      week: nn,
      branch: `content/week-${nn}-${slug}`,
      tool,
      urls: [`/tools/${slug}`, `/guides/${slug}-guide`],
      dates: {
        publishedFields: [`lib/${slug}-guide.ts`],
        publicPages: [`/tools/${slug}`, `/guides/${slug}-guide`],
      },
      ...extra,
    },
    null,
    2,
  );
// New weeks add their entries at the top of the array (docs/ADD-A-TOOL-CHECKLIST.md), so dating
// the previous week's entries on production never touches lines next to this week's edit.
const pages = (extra) =>
  JSON.stringify(
    [...extra, { path: "/", modified: "2026-01-01" }, { path: "/about", modified: "2026-01-02" }],
    null,
    2,
  ) + "\n";

test.after(() => {
  server.close();
  rmSync(base, { recursive: true, force: true });
});

test("setup: repository, bare remote and two dummy weeks", () => {
  run(base, "git", ["init", "-q", "--bare", "-b", "main", bare]);
  run(base, "git", ["clone", "-q", bare, work]);
  git("config", "user.name", "E2E Test");
  git("config", "user.email", "e2e@example.invalid");
  git("config", "core.autocrlf", "false");
  git("switch", "-q", "-c", "main");
  mkdirSync(join(work, "scripts", "lib"), { recursive: true });
  copyFileSync(join(project, "scripts/publish-week.mjs"), join(work, "scripts/publish-week.mjs"));
  copyFileSync(
    join(project, "scripts/lib/source-freshness.mjs"),
    join(work, "scripts/lib/source-freshness.mjs"),
  );
  write(
    "scripts/publish-week.config.mjs",
    `export default { timeZone: "America/New_York", production: "main", remote: "origin",
  siteOrigin: "${liveOrigin}",
  checks: [{ name: "Build", command: "node build.mjs" }],
  requiredGates: ["checks-and-build", "fresh-eyes-review"],
  requestTagPrefix: "publish-request/week-",
  liveWait: { timeoutSeconds: 2, intervalSeconds: 1 },
  liveCheck: { name: "Live crawl", command: "node live-check.mjs" } };\n`,
  );
  // The "build" fails whenever any lib file contains BREAK_BUILD.
  write(
    "build.mjs",
    `import { readdirSync, readFileSync } from "node:fs";
const bad = readdirSync("lib").filter((f) => readFileSync("lib/" + f, "utf8").includes("BREAK_BUILD"));
if (bad.length) { console.error("build failed in " + bad.join(", ")); process.exit(1); }\n`,
  );
  // The "live crawl" fails while an untracked LIVE_FAIL file exists.
  write(
    "live-check.mjs",
    `import { existsSync } from "node:fs";
if (existsSync("LIVE_FAIL")) { console.error("canonical missing on /tools/gamma"); process.exit(1); }\n`,
  );
  write("lib/home.ts", 'export const home = { published: "2026-01-01" };\n');
  write("data/public-pages.json", pages([]));
  write(
    "data/source-schedule.json",
    JSON.stringify({
      timeZone: "America/New_York",
      sources: [
        {
          id: "fake-weekly",
          name: "Fake weekly price",
          file: "data/fake.json",
          periodField: "period",
          releasedField: "released",
          nextReleaseField: "nextRelease",
          maxAgeDays: 30,
          scheduleSource: "the fake publisher",
        },
      ],
    }),
  );
  write(
    "data/fake.json",
    JSON.stringify({ period: "2026-01", released: "2026-01-05", nextRelease: "2026-01-12" }),
  );
  write(
    "docs/ROADMAP.md",
    "| Week | Tool |\n|---|---|\n| 01 | Alpha tool |\n| 02 | Beta tool |\n| 03 | Gamma tool |\n",
  );
  write("README.md", "line one\n");
  commitAll("Initial production");
  git("push", "-q", "-u", "origin", "main");
  git("fetch", "-q", "origin"); // creates origin/HEAD now, so later snapshots compare like with like

  // Week 1: uses the time-sensitive source, which is stale, and ships an image.
  git("switch", "-q", "-c", "content/week-01-alpha");
  write("lib/alpha-guide.ts", 'export const alpha = { published: "2000-01-01" };\n');
  write("public/images/alpha.webp", "not really an image");
  write(
    "data/public-pages.json",
    pages([
      { path: "/tools/alpha", modified: "2000-01-01" },
      { path: "/guides/alpha-guide", modified: "2000-01-01" },
    ]),
  );
  write(
    "docs/releases/week-01.json",
    manifest("01", "alpha", "Alpha tool", {
      timeSensitiveSources: [{ id: "fake-weekly", cadence: "weekly" }],
      images: ["public/images/alpha.webp"],
    }),
  );
  commitAll("Week 1");

  // Week 2 branches from week 1 and breaks the build.
  git("switch", "-q", "-c", "content/week-02-beta");
  write("lib/beta-guide.ts", 'export const beta = { published: "2000-01-01" }; // BREAK_BUILD\n');
  write(
    "data/public-pages.json",
    pages([
      { path: "/tools/beta", modified: "2000-01-01" },
      { path: "/guides/beta-guide", modified: "2000-01-01" },
      { path: "/tools/alpha", modified: "2000-01-01" },
      { path: "/guides/alpha-guide", modified: "2000-01-01" },
    ]),
  );
  write("docs/releases/week-02.json", manifest("02", "beta", "Beta tool", {}));
  commitAll("Week 2");
  git("switch", "-q", "main");
});

test("status lists ready and planned weeks", () => {
  const { code, out } = publish(["status"]);
  assert.equal(code, 0);
  assert.match(out, /01\s+ready\s+Alpha tool/);
  assert.match(out, /02\s+ready\s+Beta tool/);
  assert.match(out, /03\s+planned\s+Gamma tool/);
});

test("refuses a week whose previous week is unpublished, changing nothing", () => {
  const before = state();
  const { code, out } = publish(["2"]);
  assert.equal(code, 1);
  assert.match(out, /Week 01 is not published yet/);
  assert.deepEqual(state(), before);
});

test("stale-data gate stops before merging", () => {
  const before = state();
  const { code, out } = publish(["1"]);
  assert.equal(code, 1);
  assert.match(out, /Run SHIP DAY for week 01 first/);
  assert.match(out, /Fake weekly price/);
  assert.deepEqual(state(), before);
});

test("missing image fails the gate", () => {
  git("switch", "-q", "content/week-01-alpha");
  write(
    "data/fake.json",
    JSON.stringify({ period: "2026-09", released: today, nextRelease: "2099-01-01" }),
  );
  git("rm", "-q", "public/images/alpha.webp");
  commitAll("Refresh source; drop image");
  git("switch", "-q", "main");
  const { code, out } = publish(["1"]);
  assert.equal(code, 1);
  assert.match(out, /Missing image: public\/images\/alpha\.webp/);
  git("switch", "-q", "content/week-01-alpha");
  write("public/images/alpha.webp", "not really an image");
  commitAll("Restore image");
  git("switch", "-q", "content/week-02-beta");
  git("merge", "-q", "--no-edit", "content/week-01-alpha");
  git("switch", "-q", "main");
});

test("dry run shows the plan and changes nothing", () => {
  const before = state();
  const { code, out } = publish(["1", "--dry-run"]);
  assert.equal(code, 0, out);
  assert.match(out, /DRY RUN/);
  assert.match(out, /merges cleanly/);
  assert.match(out, new RegExp(`lib/alpha-guide.ts: published 2000-01-01 -> ${today}`));
  assert.match(out, new RegExp(`modified /tools/alpha 2000-01-01 -> ${today}`));
  assert.deepEqual(state(), before);
});

test("declining the push leaves production untouched", () => {
  const before = state();
  const { code, out } = publish(["1"], "n\n");
  assert.equal(code, 0, out);
  assert.match(out, /Not pushed/);
  assert.deepEqual(state(), before);
});

test("publishes week 1: --no-ff merge, own dates only, push, tag and live check", async () => {
  live.set("/tools/alpha", 200).set("/guides/alpha-guide", 200).set("/images/alpha.webp", 200);
  const { code, out } = await publishAsync(["1"], "y\n");
  assert.equal(code, 0, out);
  assert.match(out, /Published week 01/);
  assert.match(out, /Week 01 is live and checks out/);
  const merge = git("log", "--format=%s|%P", "--grep=^Publish week 01", "-1", "main");
  assert.equal(merge.split("|")[0], "Publish week 01: Alpha tool");
  assert.equal(merge.split("|")[1].split(" ").length, 2, "merge commit has two parents");
  assert.match(read("lib/alpha-guide.ts"), new RegExp(`published: "${today}"`));
  const p = JSON.parse(read("data/public-pages.json"));
  assert.equal(p.find((x) => x.path === "/tools/alpha").modified, today);
  assert.equal(p.find((x) => x.path === "/guides/alpha-guide").modified, today);
  assert.equal(p.find((x) => x.path === "/").modified, "2026-01-01", "other pages untouched");
  assert.match(read("lib/home.ts"), /published: "2026-01-01"/);
  assert.equal(git("rev-parse", "main"), run(bare, "git", ["rev-parse", "main"]));
  assert.ok(run(bare, "git", ["tag", "-l", "published/week-01"]));
});

test("a failing check rolls production back and pushes nothing", () => {
  git("switch", "-q", "content/week-02-beta");
  git("merge", "-q", "--no-edit", "main"); // SHIP DAY merges production into the week branch
  git("switch", "-q", "main");
  const before = state();
  const { code, out } = publish(["2"], "y\n");
  assert.equal(code, 1);
  assert.match(out, /Check failed: Build/);
  assert.match(out, /Nothing was pushed/);
  assert.deepEqual(state(), before);
});

test("publishes week 2 once the build passes; a failed live check says it was published", async () => {
  git("switch", "-q", "content/week-02-beta");
  write("lib/beta-guide.ts", 'export const beta = { published: "2000-01-01" };\n');
  commitAll("Fix build");
  git("switch", "-q", "main");
  const { code, out } = await publishAsync(["2"], "y\n"); // week 2's URLs never go live
  assert.equal(code, 1, out);
  assert.match(out, /Week 02 WAS PUBLISHED, but the live check found a problem/);
  assert.match(out, /Not live after/);
  assert.match(read("lib/beta-guide.ts"), new RegExp(`published: "${today}"`));
  assert.ok(run(bare, "git", ["tag", "-l", "published/week-02"]));
  const s = publish(["status"]).out;
  assert.match(s, new RegExp(`01\\s+published\\s+Alpha tool \\(${today}`));
  assert.match(s, /02\s+published/);
});

test("a merge conflict aborts and points to SHIP DAY", () => {
  git("switch", "-q", "-c", "content/week-03-gamma");
  write("README.md", "line one from week 3\n");
  write("lib/gamma-guide.ts", 'export const gamma = { published: "2000-01-01" };\n');
  write(
    "data/public-pages.json",
    read("data/public-pages.json").replace(
      "[\n",
      '[\n  {\n    "path": "/tools/gamma",\n    "modified": "2000-01-01"\n  },\n  {\n    "path": "/guides/gamma-guide",\n    "modified": "2000-01-01"\n  },\n',
    ),
  );
  write("docs/releases/week-03.json", manifest("03", "gamma", "Gamma tool", {}));
  commitAll("Week 3");
  git("switch", "-q", "main");
  write("README.md", "line one hotfixed in production\n");
  commitAll("Hotfix");
  git("push", "-q", "origin", "main");
  const before = state();
  const { code, out } = publish(["3"], "y\n");
  assert.equal(code, 1);
  assert.match(out, /Run SHIP DAY; it merges production into the week branch first/);
  assert.deepEqual(state(), before);
});

test("refuses to run with uncommitted tracked changes", () => {
  write("README.md", "dirty\n");
  const { code, out } = publish(["3"]);
  assert.equal(code, 1);
  assert.match(out, /Tracked files have uncommitted changes/);
  git("checkout", "--", "README.md");
});

// --- Automation: gate record, publish request, --yes and verify-live -------------------------

const gateRecord = (checkedCommit, overrides = {}) =>
  JSON.stringify(
    {
      week: "03",
      checkedCommit,
      gates: [
        { id: "checks-and-build", status: "pass", evidence: "all checks green" },
        { id: "fresh-eyes-review", status: "pass", evidence: "subagent review, 2 fixed" },
      ],
      freshEyesReview: { openFindings: 0 },
      ...overrides,
    },
    null,
    2,
  ) + "\n";
const remoteTagCommit = (tag) => run(bare, "git", ["rev-parse", `${tag}^{commit}`]);

test("SHIP DAY for week 3: merge production in", () => {
  git("switch", "-q", "content/week-03-gamma");
  spawnSync("git", ["merge", "-q", "--no-edit", "main"], { cwd: work });
  write("README.md", "line one hotfixed in production\n");
  git("add", "README.md");
  git("commit", "-q", "--no-edit");
  git("switch", "-q", "main");
});

test("--yes refuses a week without a gate record, changing nothing", () => {
  const before = state();
  const { code, out } = publish(["3", "--yes"]);
  assert.equal(code, 1);
  assert.match(out, /No gate record docs\/releases\/week-03-gate\.json/);
  assert.deepEqual(state(), before);
});

test("request refuses a failing gate or open findings, pushing nothing", () => {
  git("switch", "-q", "content/week-03-gamma");
  const checked = git("rev-parse", "HEAD");
  write(
    "docs/releases/week-03-gate.json",
    gateRecord(checked, {
      gates: [
        { id: "checks-and-build", status: "pass", evidence: "all checks green" },
        { id: "fresh-eyes-review", status: "fail", evidence: "EIA page unreachable" },
      ],
      freshEyesReview: { openFindings: 1 },
    }),
  );
  commitAll("Gate record: failing");
  git("switch", "-q", "main");
  const before = state();
  const { code, out } = publish(["request", "3"]);
  assert.equal(code, 1);
  assert.match(out, /Gate "fresh-eyes-review" is fail: EIA page unreachable/);
  assert.match(out, /1 open findings/);
  assert.deepEqual(state(), before);
});

test("a change after the gate was checked blocks publishing", () => {
  git("switch", "-q", "content/week-03-gamma");
  write("docs/releases/week-03-gate.json", gateRecord(git("rev-parse", "HEAD")));
  commitAll("Gate record: passing");
  write("lib/gamma-guide.ts", 'export const gamma = { published: "2000-01-01" }; // edited\n');
  commitAll("Late edit");
  git("switch", "-q", "main");
  const before = state();
  const { code, out } = publish(["3", "--yes"]);
  assert.equal(code, 1);
  assert.match(out, /Changed after the gate was checked at \w+: lib\/gamma-guide\.ts/);
  assert.deepEqual(state(), before);
});

test("request pushes a publish-request tag at the week tip, numbering repeats", () => {
  git("switch", "-q", "content/week-03-gamma");
  write("docs/releases/week-03-gate.json", gateRecord(git("rev-parse", "HEAD")));
  commitAll("Gate record after re-check");
  git("switch", "-q", "main");
  const tip = git("rev-parse", "content/week-03-gamma");
  const dry = publish(["request", "3", "--dry-run"]);
  assert.equal(dry.code, 0, dry.out);
  assert.match(dry.out, /would tag content\/week-03-gamma as publish-request\/week-03 /);
  const first = publish(["request", "3"]);
  assert.equal(first.code, 0, first.out);
  assert.equal(remoteTagCommit("publish-request/week-03"), tip);
  const second = publish(["request", "3"]);
  assert.equal(second.code, 0, second.out);
  assert.equal(remoteTagCommit("publish-request/week-03-2"), tip);
  assert.notEqual(git("rev-parse", "main"), tip, "a request never touches production");
});

test("--yes publishes a week whose gate record passes, with no prompt", () => {
  const { code, out } = publish(["3", "--yes"]);
  assert.equal(code, 0, out);
  assert.match(out, /Push to production\? yes/);
  assert.match(read("lib/gamma-guide.ts"), new RegExp(`published: "${today}"`));
  assert.equal(git("rev-parse", "main"), run(bare, "git", ["rev-parse", "main"]));
  assert.ok(run(bare, "git", ["tag", "-l", "published/week-03"]));
});

test("verify-live passes when the new URLs are live and the crawl passes", async () => {
  live.set("/tools/gamma", 200).set("/guides/gamma-guide", 200);
  const { code, out } = await publishAsync(["verify-live", "3", "--open-fix"]);
  assert.equal(code, 0, out);
  assert.match(out, /Week 03 is live and checks out/);
});

test("verify-live opens a fix branch when the live crawl fails, pushing nothing else", async () => {
  write("LIVE_FAIL", "");
  const mainBefore = run(bare, "git", ["rev-parse", "main"]);
  const { code, out } = await publishAsync(["verify-live", "3", "--open-fix"]);
  rmSync(join(work, "LIVE_FAIL"));
  assert.equal(code, 1);
  assert.match(out, /canonical missing on \/tools\/gamma/);
  assert.match(out, /Opened fix\/week-03-live/);
  assert.equal(run(bare, "git", ["rev-parse", "fix/week-03-live"]), mainBefore);
  assert.equal(run(bare, "git", ["rev-parse", "main"]), mainBefore);
});

test("verify-live stops without a fix branch when the pages never go live", async () => {
  live.set("/tools/gamma", 404);
  const { code, out } = await publishAsync(["verify-live", "3", "--open-fix"]);
  assert.equal(code, 1);
  assert.match(out, /Not live after/);
  assert.match(out, /No fix branch was opened/);
  assert.equal(run(bare, "git", ["branch", "--list", "fix/week-03-live-2"]), "");
});
