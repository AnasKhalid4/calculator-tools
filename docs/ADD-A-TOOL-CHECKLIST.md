# Add-a-tool checklist

Traced from the code on 26 Sep 2026 (`tooling/weekly-publish`). Every tool session follows it
top to bottom and ticks each line in its release notes. If a file below has moved, grep for
`ToolId`, `Record<ToolId`, `"commute"` and `commute-cost` to find where the four tools are wired.
Week 01 also builds the 12-tool layout (`docs/PROJECT_MEMORY.md`, "Plan for 12 tools"); later
weeks only add their tool to it.

## 1. Engine and data (first, with tests)

- [ ] `lib/calculations/<tool>.ts` — pure functions using `D` (Decimal) from
      `lib/calculations/shared.ts`. Reuse or extract shared engines (fuel: `commuteScenario` in
      `lib/calculations/commute.ts`; hourly→monthly pay: rent engine; proration: `proratedRent()`;
      loans: `loan()` in `shared.ts`; kWh cost: electricity engine). Existing golden tests must
      pass with **identical** results; if any live tool's result would change, stop and tell the
      owner (correction log).
- [ ] `tests/calculations.test.ts` (or a new test file) — the 3 brief scenarios, edge cases, and
      every number a page will quote.
- [ ] `data/<snapshot>.json` for any reference data: `source`, `sourceUrl`, `sourcePeriod`,
      `lastUpdated` (release date), `retrievedAt`, units, limitations; plus `nextRelease` for
      weekly/monthly sources. Mirror to `public/reference/` only if the page downloads it.
- [ ] `data/source-schedule.json` — an entry for every time-sensitive source (period field,
      release field, `nextReleaseField` or `nextReleaseByPeriod`, `maxAgeDays`,
      `scheduleSource`). `npm run check:sources` must pass.

## 2. Catalog, inputs, validation, results

- [ ] `lib/catalog.ts` — `tools` entry: `id`, `slug`, `number` (next free number, never reuse),
      `category` kicker ("YOUR …"), `title` (the fixed anchor is `{title} calculator`),
      `question`, `description`, `action`, `unit`, `methodology` slug, and the 12-tool group.
- [ ] `lib/validation/schemas.ts` — schema + exported input type + `schemas` map.
- [ ] `lib/validation/normalize.ts` — tool-specific resets, if any.
- [ ] `lib/validation/messages.ts` — plain field labels; limits stated in messages.
- [ ] `lib/form-specs.ts` (or the tool's own module) — a `FormSpec`: `main` holds the 5 to 9 inputs
      that move the result most, `more` holds the rest (labels, units, min/max, short help).
- [ ] `lib/defaults.ts` — a **tool** default (`tool<Name>Default`) plus the `defaults` map entry.
      Sourced example defaults carry source, period, publication and retrieval dates.
- [ ] `lib/results.ts` — `resultFor(id)`: headline in words first, breakdown, comparison table,
      show-the-math, assumptions and limits.
- [ ] `components/calculator/calculator.tsx` — `qualityGroups` (input-quality meter) and any
      tool-specific field components (`components/calculator/*`).
- [ ] `components/calculator/result-panel.tsx` — decimals and tool-specific blocks.
- [ ] `lib/storage.ts` — the `tool` enum in the saved-scenario schema.
- [ ] `lib/analytics.ts` — both hardcoded tool-id lists.
- [ ] `components/brand.tsx` — `ToolIcon` map (lucide icon).
- [ ] **Code splitting:** the new engine and fields must load only on their own page. Today
      `lib/results.ts` and the calculator import every engine (about 133 KiB unused JS on
      mobile); don't add to that. Verify in the built output which chunks the new page loads.

## 3. Tool page (`app/tools/[slug]/page.tsx`)

Order must match the live tools (`docs/PROJECT_MEMORY.md`, standards).

- [ ] `lib/search-content.ts` — `title` (keyword first, ≤60 chars), `description` (concrete
      number), H1 `heading` ("… calculator"), `intro`, steps, FAQs with engine-computed numeric
      answers (pinned in `tests/tool-page-faq.test.tsx`).
- [ ] `lib/content.ts` `toolContent` — `guideTitle`/`guide` ("The context behind the cost"),
      `formula`, `assumptions`, `sources` (keys from `lib/sources.ts`), `related` + `relatedCopy`
      ("The next useful question").
- [ ] `components/cost-examples.tsx` — cost examples and worked example from the same engine.
- [ ] Tool-specific blocks in `app/tools/[slug]/page.tsx` (it branches on `t.id` for car, rent,
      commute asides) and the "Methodology reviewed …" line, which is hardcoded by tool id
      today — move it to data rather than adding another branch.
- [ ] `lib/guides.ts` `primaryGuide` — the tool's first "Before you decide" guide; its other guides are
      listed automatically.
- [ ] Reverse link: set `related` on at least one existing tool, and add "Before you decide"
      contextual links from related tools.

## 4. Methodology, sources, registry

- [ ] `app/methodology/[slug]/page.tsx` — built from `toolContent`; version/reviewed line is
      hardcoded by tool id (same fix as above). "Methodology version 1.0 · Reviewed <real date>".
- [ ] `/methodology` hub (`app/methodology/page.tsx`) lists `tools` automatically — check it.
- [ ] `lib/sources.ts` `toolSources` — add each new source under its own key: org, title, url, used,
      period, why (supports / limits), checked (real date). A test fails if one is unused.

## 5. Site-wide surfaces

- [ ] Homepage `app/page.tsx` — the tool's card appears automatically (`ToolCards` in
      `components/tool-directory.tsx`, from `lib/catalog.ts`); check its `question` and
      `description` fit the card, and the count-free section copy and JSON-LD description.
- [ ] `/tools` `app/tools/page.tsx` — the tool's row and its group's chip count appear
      automatically (`ToolDirectory`); check the metadata description.
- [ ] `/guides` `app/guides/page.tsx` — the tool's guides appear (grouped from week 01).
- [ ] Navigation/footer `app/layout.tsx` — only if the 12-tool plan says so.
- [ ] `components/local-data.tsx` recent calculations — works from `tools`; check the label.
- [ ] Social cards: guides share their own picture; other pages share the homepage picture
      (`pageMetadata` in `lib/seo.tsx`).

## 6. Sitemap, SEO automation, QA

- [ ] `data/public-pages.json` — add the tool, methodology and guide paths **at the top of the
      array**, never at the end. The publish script re-dates the previous week's entries on
      production; top insertion keeps those edits from touching adjacent lines, so SHIP DAY
      merges stay clean (proven in `tests/publish-week.e2e.mjs`).
- [ ] Image sitemap: `app/sitemap.ts` adds guide images automatically from `lib/guides.ts`.
- [ ] `scripts/qa-http.mjs` `expectedHeadings` — the new H1 (the crawl also requires cost
      examples, at least five answers shown openly, and no slogan headings).
- [ ] `docs/AI-SEARCH.md` — the ten writing rules; `tests/clarity.test.ts` checks most of them.
- [ ] `data/seo-automation-policy.json` — a per-tool entry; `tests/tool-page-faq.test.tsx` pins its
      `before` to the live copy.
- [ ] `scripts/qa-security.mjs` — only if the new page needs a security-header probe.
- [ ] Tool counts in copy: grep for `four`, `Four`, `4 tools`.

## 7. Guides (one at a time; see the five tests in `docs/ROADMAP.md`)

- [ ] `lib/<slug>-guide.ts` + registration in `lib/guides.ts` (`published` = placeholder; the
      publish script sets it; `reviewed` = real source-check date).
- [ ] Hero image: exact original + 480/800/1200 WebP (q82), 1672×941, alt text, honest caption
      (pipeline: `reports/optimize-guide-images-2026-09-23.mjs`, local). If not made in-session,
      a precise brief in the release notes; final alt text and caption on the page now.
- [ ] Every table recomputed in `tests/guides.test.ts` from raw data with plain arithmetic, plus a
      "wording" test for each sentence a price change could make untrue.
- [ ] The byline, AI line, sources and dates come from the page template. Fill in `sources` with the
      date each one was opened.
- [ ] Links: tool ↔ guides ↔ siblings; 2–4 contextual links from live pages with impressions
      (`docs/gsc-baseline-*.md`); never link to a later week.

## 8. Release

- [ ] `docs/releases/week-NN.json` manifest (format: `docs/releases/README.md`).
- [ ] `docs/keyword-map.csv` rows; `docs/ROADMAP.md` status; `CHANGELOG.md`; `docs/HANDOVER.md`.
- [ ] All checks: `npx tsc --noEmit -p .`, `npx oxlint lib app scripts tests data components`,
      `npx vitest run`, `npm run test:seo-automation`, `npm run check:sources`, build, crawl with
      `--report=reports/<name>.json`, `npm run test:publish` if the script changed.
- [ ] **Gate record, last:** after the section 7G quality gate (including the fresh-eyes
      subagent review with **0** open findings), commit everything else, then write
      `docs/releases/week-NN-gate.json` with `checkedCommit` = that commit and commit it **alone**
      (format: `docs/releases/README.md`). Mark a gate `pass` only with evidence; anything
      failed, skipped or uncertain is `fail` with the reason. Any later change to the branch
      (SHIP DAY refresh, merging production in) means re-running the gate and rewriting the
      record — the publish workflow refuses a record older than the branch.
