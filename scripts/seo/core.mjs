import { createHash } from "node:crypto";
import publicPages from "../../data/public-pages.json" with { type: "json" };
import waiting from "../../data/waiting-pages.json" with { type: "json" };

// Live pages and finished ones that aren't live yet (data/waiting-pages.json).
const finishedPages = new Set([
  ...publicPages.map((entry) => entry.path),
  ...waiting.pages.flatMap((entry) => entry.paths),
]);

export const fingerprint = (value) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");
export const shiftDate = (date, days) =>
  new Date(Date.parse(date + "T12:00:00Z") + days * 86400000).toISOString().slice(0, 10);
export const pacificDate = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
export const daysBetween = (a, b) => (Date.parse(b) - Date.parse(a)) / 86400000;
export function windowsEnding(endDate) {
  return {
    week: { startDate: shiftDate(endDate, -6), endDate },
    previousWeek: { startDate: shiftDate(endDate, -13), endDate: shiftDate(endDate, -7) },
    month: { startDate: shiftDate(endDate, -27), endDate },
    previousMonth: { startDate: shiftDate(endDate, -55), endDate: shiftDate(endDate, -28) },
  };
}
export function analyticsBody(window, dimensions = [], usa = true, startRow = 0) {
  return {
    ...window,
    type: "web",
    dataState: "final",
    dimensions,
    rowLimit: 25000,
    startRow,
    aggregationType: dimensions.includes("page") ? "auto" : "byProperty",
    ...(usa
      ? {
          dimensionFilterGroups: [
            {
              groupType: "and",
              filters: [{ dimension: "country", operator: "equals", expression: "usa" }],
            },
          ],
        }
      : {}),
  };
}
export function validateProperty(property, origin) {
  if (!["sc-domain:" + new URL(origin).hostname, origin + "/"].includes(property))
    throw new Error(
      "GSC_PROPERTY must be this website's exact domain or HTTPS URL-prefix property.",
    );
  return property;
}
export function validatePolicy(policy) {
  if (
    policy.version !== 1 ||
    policy.origin !== "https://realcosttools.online" ||
    !Array.isArray(policy.pages) ||
    policy.pages.length === 0
  )
    throw new Error("Unexpected SEO policy version, origin, or page inventory.");
  const seen = new Set();
  for (const page of policy.pages) {
    if (
      seen.has(page.path) ||
      !finishedPages.has(page.path) ||
      !page.path.startsWith("/") ||
      /[?#\\]/.test(page.path) ||
      new URL(page.path, policy.origin).origin !== policy.origin
    )
      throw new Error("Invalid or duplicate policy path.");
    seen.add(page.path);
    if (!page.variantId) continue;
    new RegExp(page.queryPattern, "i");
    for (const text of [page.before, page.after]) {
      if (
        !text ||
        text.title.length < 15 ||
        text.title.length > 65 ||
        text.description.length < 70 ||
        text.description.length > 180 ||
        /[<>\n\r]/.test(text.title + text.description)
      )
        throw new Error("Invalid metadata variant.");
    }
  }
}
export function validateOverrides(policy, overrides) {
  for (const [path, value] of Object.entries(overrides)) {
    const page = policy.pages.find((p) => p.path === path && p.variantId);
    if (!page || fingerprint(value) !== fingerprint(page.after))
      throw new Error("Metadata override is outside the reviewed policy.");
  }
}
const validMetrics = (row) =>
  row &&
  [row.clicks, row.impressions, row.ctr, row.position].every(Number.isFinite) &&
  row.impressions >= 0 &&
  row.clicks >= 0 &&
  row.ctr >= 0 &&
  row.ctr <= 1;
const pageMetrics = (period, url) => period?.pages?.find((row) => row.keys?.[0] === url);
export function planChanges(report, policy, state, overrides) {
  validatePolicy(policy);
  validateOverrides(policy, overrides);
  const decisions = [];
  if (
    !report.complete ||
    !report.technical?.ok ||
    !report.sources?.ok ||
    !report.analytics?.fresh ||
    report.analytics.truncated
  )
    return [
      {
        action: "hold",
        reason:
          "A complete, fresh report and passing live/source checks are required before edits.",
      },
    ];
  for (const page of policy.pages.filter((p) => p.variantId)) {
    const url = policy.origin + page.path;
    const current = pageMetrics(report.analytics.periods.month, url);
    const previous = pageMetrics(report.analytics.periods.previousMonth, url);
    const record = state.pages[page.path];
    const live = report.technical.pages.find((p) => p.url === url);
    const inspection = report.inspections.find((p) => p.url === url);
    const expected = overrides[page.path] || page.before;
    if (!live || live.title !== expected.title || live.description !== expected.description) {
      decisions.push({
        path: page.path,
        action: "hold",
        reason:
          "Live metadata differs from the reviewed source. Reconcile deployment or manual changes first.",
      });
      continue;
    }
    if (
      inspection?.indexStatusResult?.verdict !== "PASS" ||
      inspection.indexStatusResult.googleCanonical !== url
    ) {
      decisions.push({
        path: page.path,
        action: "hold",
        reason: "Resolve indexing or Google-selected canonical before a metadata experiment.",
      });
      continue;
    }
    if (record) {
      if (record.status !== "active") {
        decisions.push({
          path: page.path,
          action: "hold",
          reason:
            "This reviewed variant has already been evaluated; a new variant needs editorial work.",
        });
        continue;
      }
      if (
        daysBetween(record.startedOn, report.analytics.windows.month.startDate) < 7 ||
        daysBetween(record.startedOn, report.runDate) < policy.evaluationDays
      ) {
        decisions.push({
          path: page.path,
          action: "hold",
          reason: "Allow 56 days and a fully post-change reporting window before evaluation.",
        });
        continue;
      }
      if (
        !validMetrics(current) ||
        !validMetrics(record.baseline) ||
        current.impressions < policy.minimumImpressions ||
        Math.abs(current.position - record.baseline.position) > policy.maximumPositionChange
      ) {
        decisions.push({
          path: page.path,
          action: "hold",
          reason:
            "Insufficient impressions or changed ranking makes the before/after comparison inconclusive.",
        });
        continue;
      }
      const rollback = current.ctr < record.baseline.ctr * policy.rollbackCtrRatio;
      if (rollback) {
        const pooled =
          (record.baseline.clicks + current.clicks) /
          (record.baseline.impressions + current.impressions);
        const standardError = Math.sqrt(
          pooled * (1 - pooled) * (1 / record.baseline.impressions + 1 / current.impressions),
        );
        if (!standardError || (record.baseline.ctr - current.ctr) / standardError < 1.96) {
          decisions.push({
            path: page.path,
            action: "hold",
            reason:
              "CTR declined, but the two-proportion comparison is inconclusive; collect more evidence before rollback.",
          });
          continue;
        }
      }
      decisions.push({
        path: page.path,
        action: rollback ? "rollback" : "retain",
        variantId: page.variantId,
        reason: rollback
          ? "CTR fell over 30% with enough impressions and broadly stable position; restore the previous metadata."
          : "No material CTR decline detected; retain the variant. This is an observational comparison, not causal proof.",
        baseline: record.baseline,
        observed: current,
      });
      continue;
    }
    if (overrides[page.path]) {
      decisions.push({
        path: page.path,
        action: "hold",
        reason: "An override has no experiment record; reconcile it manually.",
      });
      continue;
    }
    if (
      !validMetrics(current) ||
      !validMetrics(previous) ||
      current.impressions < policy.minimumImpressions ||
      previous.impressions < policy.minimumImpressions ||
      current.clicks < policy.minimumClicks ||
      previous.clicks < policy.minimumClicks
    ) {
      decisions.push({
        path: page.path,
        action: "hold",
        reason: "Need at least 500 U.S. impressions and 20 clicks in each of two 28-day windows.",
      });
      continue;
    }
    if (
      current.ctr >= policy.maximumCtr ||
      previous.ctr >= policy.maximumCtr ||
      current.position < policy.minimumPosition ||
      current.position > policy.maximumPosition ||
      Math.abs(current.position - previous.position) > policy.maximumPositionChange
    ) {
      decisions.push({
        path: page.path,
        action: "hold",
        reason: "CTR/ranking conditions do not justify this metadata experiment.",
      });
      continue;
    }
    const matching = report.analytics.queries.filter(
      (row) =>
        row.keys?.[0] === url &&
        new RegExp(page.queryPattern, "i").test(row.keys?.[1] || "") &&
        validMetrics(row),
    );
    const impressions = matching.reduce((total, row) => total + row.impressions, 0);
    if (
      impressions < policy.minimumQueryImpressions ||
      impressions / current.impressions < policy.minimumQueryShare
    ) {
      decisions.push({
        path: page.path,
        action: "hold",
        reason: "The observed queries do not provide enough support for the reviewed wording.",
      });
      continue;
    }
    decisions.push({
      path: page.path,
      action: "experiment",
      variantId: page.variantId,
      reason:
        "Two low-CTR periods, stable position, and relevant U.S. queries support testing this reviewed metadata variant.",
      baseline: current,
      matchingQueryImpressions: impressions,
      before: page.before,
      after: page.after,
    });
  }
  // Evaluate/restore existing experiments before starting another. At most one page per week.
  const priority = { rollback: 0, retain: 1, experiment: 2, hold: 3 };
  decisions.sort((a, b) => priority[a.action] - priority[b.action]);
  const selected = decisions.find((d) => d.action !== "hold");
  return decisions.map((d) => ({ ...d, selected: d === selected }));
}
export function applyDecision(decision, policy, state, overrides, date) {
  const nextState = structuredClone(state),
    nextOverrides = structuredClone(overrides);
  if (!decision) return { state: nextState, overrides: nextOverrides };
  const page = policy.pages.find(
    (p) => p.path === decision.path && p.variantId === decision.variantId,
  );
  if (!page || !["experiment", "rollback", "retain"].includes(decision.action))
    throw new Error("Invalid planned change.");
  if (decision.action === "experiment") {
    nextOverrides[page.path] = page.after;
    nextState.pages[page.path] = {
      status: "active",
      variantId: page.variantId,
      startedOn: date,
      baseline: structuredClone(decision.baseline),
    };
  } else {
    if (!nextState.pages[page.path]) throw new Error("Experiment record missing.");
    if (decision.action === "rollback") delete nextOverrides[page.path];
    Object.assign(nextState.pages[page.path], {
      status: decision.action === "rollback" ? "rolled-back" : "retained",
      evaluatedOn: date,
      observed: structuredClone(decision.observed),
    });
  }
  validateOverrides(policy, nextOverrides);
  return { state: nextState, overrides: nextOverrides };
}
export const markdownText = (value) =>
  String(value ?? "Unavailable")
    .replace(/[<>|`[\]\\]/g, " ")
    .replace(/[\r\n]+/g, " ")
    .replace(/@/g, "＠");
export function renderReport(report) {
  const lines = [
    "# RealCostTools weekly SEO report",
    "",
    `Run: ${report.generatedAt} · U.S. web search · dates in Pacific Time`,
    "",
    `Collection: **${report.complete ? "complete" : "incomplete — changes blocked"}**`,
    "",
    "## Findings",
    "",
  ];
  for (const issue of report.issues) lines.push(`- ${markdownText(issue)}`);
  if (!report.issues.length) lines.push("- No collection or technical blockers detected.");
  lines.push(
    "",
    "## U.S. search performance",
    "",
    "| Period | Dates | Clicks | Impressions | CTR | Average position |",
    "|---|---|---:|---:|---:|---:|",
  );
  for (const [key, period] of Object.entries(report.analytics?.periods || {})) {
    const m = period.total,
      w = report.analytics.windows[key];
    lines.push(
      `| ${key} | ${w.startDate} to ${w.endDate} | ${m?.clicks ?? "No data"} | ${m?.impressions ?? "No data"} | ${m ? (m.ctr * 100).toFixed(2) + "%" : "—"} | ${m ? m.position.toFixed(2) : "—"} |`,
    );
  }
  lines.push(
    "",
    "Site totals are fetched separately; query rows are partial and anonymized queries are omitted by Google. Empty data does not establish zero demand.",
    "",
    "### Pages (latest 28 finalized days)",
    "",
    "| Page | Clicks | Impressions | CTR | Position |",
    "|---|---:|---:|---:|---:|",
  );
  for (const row of report.analytics?.periods?.month?.pages || [])
    lines.push(
      `| ${markdownText(row.keys[0])} | ${row.clicks} | ${row.impressions} | ${(row.ctr * 100).toFixed(2)}% | ${row.position.toFixed(2)} |`,
    );
  lines.push(
    "",
    "### Observed queries (top 25 by impressions; complete retrieved sample in JSON)",
    "",
    "| Query | Page | Clicks | Impressions | Position |",
    "|---|---|---:|---:|---:|",
  );
  for (const row of [...(report.analytics?.queries || [])]
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 25))
    lines.push(
      `| ${markdownText(row.keys[1])} | ${markdownText(row.keys[0])} | ${row.clicks} | ${row.impressions} | ${row.position.toFixed(2)} |`,
    );
  lines.push(
    "",
    "### Devices (28 days)",
    "",
    "| Device | Clicks | Impressions | CTR |",
    "|---|---:|---:|---:|",
  );
  for (const row of report.analytics?.devices || [])
    lines.push(
      `| ${markdownText(row.keys[0])} | ${row.clicks} | ${row.impressions} | ${(row.ctr * 100).toFixed(2)}% |`,
    );
  lines.push(
    "",
    "## Live crawl and Google index",
    "",
    "| Page | Live checks | Indexed-copy verdict | Coverage | Last crawl | Google canonical |",
    "|---|---|---|---|---|---|",
  );
  for (const page of report.technical?.pages || []) {
    const idx = report.inspections.find((p) => p.url === page.url)?.indexStatusResult;
    lines.push(
      `| ${markdownText(page.url)} | ${page.errors.length ? markdownText(page.errors.join("; ")) : "Pass"} | ${markdownText(idx?.verdict)} | ${markdownText(idx?.coverageState)} | ${markdownText(idx?.lastCrawlTime)} | ${markdownText(idx?.googleCanonical)} |`,
    );
  }
  lines.push(
    "",
    `Sitemap: ${markdownText(report.sitemap?.submission || "Not submitted")}. Submission supports discovery; it does not request or guarantee individual page indexing.`,
    "",
    `Source data: ${markdownText(report.sources?.message)}`,
    "",
    "## Planned changes (report saved before applying)",
    "",
  );
  for (const decision of report.decisions)
    lines.push(
      `- **${decision.selected ? "Selected: " : ""}${decision.action}** ${markdownText(decision.path || "site")}: ${markdownText(decision.reason)}${decision.after ? ` New title: “${markdownText(decision.after.title)}”. New description: “${markdownText(decision.after.description)}”.` : ""}`,
    );
  lines.push(
    "",
    "## Editorial follow-up",
    "",
    "Review indexing exclusions, large click declines, and relevant high-impression queries before adding content. Investigate intent and competitors manually; this job does not invent search volume, backlinks, fresh review dates, or financial facts. It never edits calculator formulas or creates pages automatically.",
    "",
    "HTTP timing is a one-run server response measurement, not field Core Web Vitals. Search Console's API does not expose its full Core Web Vitals report; review that report in Search Console. Metadata experiments are observational and cannot prove causation or guarantee rankings.",
    "",
    "## References",
    "",
    "- [Search Analytics](https://developers.google.com/webmaster-tools/v1/searchanalytics/query)",
    "- [URL Inspection](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect)",
    "- [Sitemap submission](https://developers.google.com/webmaster-tools/v1/sitemaps/submit)",
    "- [Recrawl guidance](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)",
    "",
  );
  return lines.join("\n");
}
