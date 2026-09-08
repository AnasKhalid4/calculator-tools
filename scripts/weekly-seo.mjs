import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import publicPages from "../data/public-pages.json" with { type: "json" };
import { collectReport, googleApi } from "./seo/collect.mjs";
import {
  applyDecision,
  fingerprint,
  pacificDate,
  planChanges,
  renderReport,
  validatePolicy,
  validateProperty,
} from "./seo/core.mjs";

const root = new URL("../", import.meta.url);
const load = async (path) => JSON.parse(await readFile(new URL(path, root), "utf8"));
const save = async (path, value) =>
  writeFile(new URL(path, root), JSON.stringify(value, null, 2) + "\n");
const policy = await load("data/seo-automation-policy.json");
validatePolicy(policy);
const state = await load("data/seo-automation-state.json"),
  overrides = await load("data/seo-overrides.json");
const command = process.argv[2] || "report";
const reportPath = "reports/seo/report.json";
const inputsHash = fingerprint({ policy, state, overrides, publicPages });
await mkdir(new URL("reports/seo/", root), { recursive: true });

if (command === "report") {
  const report = await collectReport({
    policy,
    state,
    overrides,
    root,
    token: process.env.GSC_ACCESS_TOKEN,
    property: process.env.GSC_PROPERTY || policy.defaultProperty,
  });
  report.inputsHash = inputsHash;
  report.decisions = planChanges(report, policy, state, overrides);
  await save(reportPath, report);
  const markdown = renderReport(report);
  await writeFile(new URL("reports/seo/report.md", root), markdown);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, markdown);
  console.log(
    `Report saved: ${fileURLToPath(new URL(reportPath, root))}. Collection ${report.complete ? "complete" : "incomplete"}; live crawl ${report.technical.ok ? "passed" : "failed"}.`,
  );
  if (!report.complete || !report.technical.ok || !report.sources.ok) process.exitCode = 1;
} else if (["apply", "submit-sitemap"].includes(command)) {
  const report = await load(reportPath);
  if (
    !Number.isFinite(Date.parse(report.generatedAt)) ||
    report.inputsHash !== inputsHash ||
    Date.now() - Date.parse(report.generatedAt) > 3600000 ||
    Date.parse(report.generatedAt) > Date.now() ||
    report.runDate !== pacificDate() ||
    (process.env.GITHUB_SHA && report.sourceCommit !== process.env.GITHUB_SHA)
  )
    throw new Error(
      "Report is stale or does not match this checkout. Collect a fresh report before any changes.",
    );
  if (command === "submit-sitemap") {
    if (!report.complete || !report.technical.ok || !process.env.GSC_ACCESS_TOKEN)
      throw new Error(
        "A complete report, passing live crawl, and Google authentication are required.",
      );
    const property = validateProperty(
      process.env.GSC_PROPERTY || policy.defaultProperty,
      policy.origin,
    );
    const api = googleApi(process.env.GSC_ACCESS_TOKEN);
    const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/sitemaps/${encodeURIComponent(policy.origin + "/sitemap.xml")}`;
    // PUT can return an empty 200 as well as 204. No Indexing API is used for calculators.
    try {
      await api(url, "PUT");
    } catch (error) {
      await save("reports/seo/sitemap-submission.json", {
        status: "failed",
        message: error.message,
      });
      throw error;
    }
    await save("reports/seo/sitemap-submission.json", {
      status: "submitted",
      submittedAt: new Date().toISOString(),
      sitemap: policy.origin + "/sitemap.xml",
      indexingGuaranteed: false,
    });
    if (process.env.GITHUB_STEP_SUMMARY)
      await appendFile(
        process.env.GITHUB_STEP_SUMMARY,
        "\nSitemap submitted after report collection; indexing is not guaranteed.\n",
      );
  } else {
    const decisions = planChanges(report, policy, state, overrides);
    if (fingerprint(decisions) !== fingerprint(report.decisions))
      throw new Error("Plan no longer matches the report.");
    const decision = decisions.find((d) => d.selected);
    const next = applyDecision(decision, policy, state, overrides, report.runDate);
    const changed = fingerprint(next) !== fingerprint({ state, overrides });
    await save("reports/seo/change-result.json", {
      status: changed ? "prepared-for-QA" : "no-change",
      decision: decision || null,
    });
    if (changed) {
      await save("data/seo-overrides.json", next.overrides);
      await save("data/seo-automation-state.json", next.state);
    }
    if (process.env.GITHUB_OUTPUT)
      await appendFile(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
    if (process.env.GITHUB_STEP_SUMMARY)
      await appendFile(
        process.env.GITHUB_STEP_SUMMARY,
        `\nChange preparation: ${changed ? "one reviewed metadata/experiment-state change; awaiting QA before publication" : "no eligible change"}.\n`,
      );
    console.log(
      changed
        ? "Prepared one policy-approved change for QA."
        : "No eligible change. Existing content retained.",
    );
  }
} else throw new Error("Use report, submit-sitemap, or apply.");
