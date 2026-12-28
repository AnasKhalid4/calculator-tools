// Tells Bing and the other IndexNow search engines which pages changed. Google doesn't take part.
//   node scripts/indexnow.mjs --since=<commit>  pages added, re-dated or removed since that commit
//   node scripts/indexnow.mjs --all             every page
//   add --dry-run to print the list and send nothing
// GitHub runs it after each release (.github/workflows/indexnow.yml, scripts/lib/release.mjs). It
// needs open internet. Exit code 3 means the release never went live; 1, that IndexNow refused.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import {
  changedPaths,
  endpoint,
  key,
  keyFile,
  meaning,
  origin,
  payload,
  sitemapMatches,
} from "./lib/indexnow.mjs";

const args = process.argv.slice(2);
const since = args.find((a) => a.startsWith("--since="))?.slice(8);
const pages = JSON.parse(readFileSync("data/public-pages.json", "utf8"));
const at = (commit, file) => {
  try {
    return execFileSync("git", ["show", `${commit}:${file}`], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return null;
  }
};

let paths;
if (args.includes("--all")) paths = pages.map((p) => p.path);
else if (since && /^[0-9a-f]{7,40}$/.test(since)) {
  const before = at(since, "data/public-pages.json");
  // A new key, or no earlier list to compare with: introduce the whole site.
  paths =
    before === null || at(since, keyFile) === null
      ? pages.map((p) => p.path)
      : changedPaths(JSON.parse(before), pages);
} else {
  console.error("Say which pages: --all, or --since=<commit>.");
  process.exit(1);
}
if (paths.length === 0) {
  console.log("No page was added, re-dated or removed. Nothing to send.");
  process.exit(0);
}
console.log(`${paths.length} page(s):\n${paths.map((p) => "  " + p).join("\n")}`);
if (args.includes("--dry-run")) process.exit(0);

// Send only once the release is live, so the search engines read the new pages.
const read = async (url) => {
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20000) });
    return response.ok ? await response.text() : null;
  } catch {
    return null;
  }
};
const deadline = Date.now() + 12 * 60 * 1000;
for (;;) {
  const [liveKey, sitemap] = await Promise.all([
    read(`${origin}/${key}.txt`),
    read(`${origin}/sitemap.xml`),
  ]);
  if (liveKey?.trim() === key && sitemap && sitemapMatches(sitemap, pages)) break;
  if (Date.now() > deadline) {
    console.error("The live site doesn't show this release after 12 minutes. Nothing was sent.");
    process.exit(3);
  }
  await new Promise((resolve) => setTimeout(resolve, 20000));
}
const response = await fetch(endpoint, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload(paths)),
  signal: AbortSignal.timeout(30000),
});
console.log(`IndexNow answered ${response.status}: ${meaning[response.status] ?? "unexpected"}.`);
if (![200, 202].includes(response.status)) process.exit(1);
