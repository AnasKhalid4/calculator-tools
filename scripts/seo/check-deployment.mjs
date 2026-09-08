import { execFileSync } from "node:child_process";
import { appendFile, readFile, writeFile } from "node:fs/promises";
import { crawlSite } from "./collect.mjs";
const repository = process.env.GITHUB_REPOSITORY;
if (repository !== "AnasKhalid4/calculator-tools" || !process.env.GH_TOKEN)
  throw new Error("Repository deployment verification needs its GitHub token.");
const sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const api = async (path) => {
  const response = await fetch(`https://api.github.com/repos/${repository}/${path}`, {
    headers: {
      Authorization: `Bearer ${process.env.GH_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`GitHub deployment status HTTP ${response.status}`);
  return response.json();
};
let latest;
// Poll only in GitHub Actions. Eight minutes fits inside the weekly job timeout.
for (let attempt = 0; attempt < 24; attempt++) {
  const result = await api(`commits/${sha}/status`);
  latest = result.statuses?.find((status) => status.context?.toLowerCase() === "vercel");
  if (latest && ["success", "failure", "error"].includes(latest.state)) break;
  await new Promise((resolve) => setTimeout(resolve, 20000));
}
const outcome = {
  sha,
  state: latest?.state || "not-observed",
  description: latest?.description || "No Vercel status arrived within eight minutes.",
  url: latest?.target_url || null,
};
await writeFile("reports/seo/deployment.json", JSON.stringify(outcome, null, 2) + "\n");
if (process.env.GITHUB_STEP_SUMMARY)
  await appendFile(
    process.env.GITHUB_STEP_SUMMARY,
    `\nVercel deployment for ${sha}: **${outcome.state}**.\n`,
  );
if (outcome.state !== "success")
  throw new Error(
    "Code was pushed, but Vercel deployment was not confirmed. Review the recorded status and Vercel Git author access. Do not impersonate another author.",
  );
const policy = JSON.parse(await readFile("data/seo-automation-policy.json", "utf8"));
const overrides = JSON.parse(await readFile("data/seo-overrides.json", "utf8"));
const live = await crawlSite(policy);
const metadataErrors = policy.pages
  .filter((page) => page.variantId)
  .filter((page) => {
    const actual = live.pages.find((p) => p.url === policy.origin + page.path);
    const expected = overrides[page.path] || page.before;
    return actual?.title !== expected.title || actual?.description !== expected.description;
  })
  .map((page) => page.path);
await writeFile(
  "reports/seo/production-verification.json",
  JSON.stringify({ live, metadataErrors }, null, 2) + "\n",
);
if (!live.ok || metadataErrors.length)
  throw new Error(
    "Vercel reported success, but production crawl or expected metadata failed verification. Review the production-verification artifact.",
  );
if (process.env.GITHUB_STEP_SUMMARY)
  await appendFile(
    process.env.GITHUB_STEP_SUMMARY,
    "\nProduction domain serves the expected metadata and passes the live crawl.\n",
  );
console.log("Vercel deployment and production metadata confirmed for the automated commit.");
