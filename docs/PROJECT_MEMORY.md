# RealCostTools project memory

Last updated: **28 December 2026** (U.S. date), with the recovery release.
This file holds decisions, conventions and open items. What to do next is in `docs/HANDOVER.md`; the
plan for tools and guides is in `docs/ROADMAP.md`. The full dated log up to 24 Sep 2026
is in `docs/archive/project-memory-log-2026-09.md`.

## Decisions of 28 December 2026 (they win over anything older below)

- **Hold on new pages.** Nothing new goes live until indexed pages rise four weeks in a row; then one
  page a week at most (`docs/ROADMAP.md`). The "one tool a week" chain and any daily plan are over.
- **15 guides.** Ten were merged; `lib/merged-guides.mjs` holds the redirects. Never reuse those
  addresses, never remove a redirect, and never point one at another redirect (a test checks this).
- **Guides compute their numbers.** Gas and electricity figures in guides come from the same snapshot
  files as the calculators (`lib/trip-guide-data.ts`, `lib/energy-guide-data.ts`), so one refresh
  updates every page. No guide quotes a frozen week any more.
- **Tests guard the words.** `tests/guides.test.ts` recomputes every table by hand arithmetic from the
  raw data. Tests named "wording" fail when a refresh makes a sentence untrue: rewrite the sentence.
- **Two refresh commands, no key:** `npm run update:gas` and `npm run update:electricity`. The second
  rewrites the calculator snapshot, its public copy, `data/state-energy-prices.json` and the next
  release date. The old API-key script is gone.
- **Sources live where they're used.** Calculators: `lib/sources.ts` (keyed, no array positions).
  Guides: each guide's own `sources`. `/sources` shows both, so nothing is typed twice.
- **Forms have two parts** (`lib/form-specs.ts`: `main` and `more`). Keep `main` to 5 to 9 inputs that
  move the result most. On a phone the result comes right after them.
- **The list of input errors waits for a Calculate tap.** Showing it when a field lost focus moved the
  button away from under the visitor's finger.
- **Byline:** every guide names Anas Khalid and links to `/about`. `/about` uses only facts from his own
  public pages, claims no expertise and says how AI is used. Don't add facts he hasn't published or sent.
- **Pictures carry no year, price or highlighted state,** so they can't go out of date.
- **Voice:** plain U.S. English. Answer first, short sentences, no jargon, no filler.
- **Written to be quoted** (`docs/AI-SEARCH.md`): answers stay open on the page, never behind a click;
  headings say what follows; each answer makes sense on its own. No llms.txt and no pages made for AI:
  Google says neither helps, and extra pages for every wording of a question break its spam rules.
- **Bing hears about changes by itself:** `.github/workflows/indexnow.yml` sends the addresses whose date
  changed in `data/public-pages.json`. The key in `public/` only lets someone submit our own addresses.
- The page address `/guides/electricity-rates-by-state-2026` keeps its year for now because it is the
  address people already link to. Moving it to one without a year needs a redirect and the owner's yes.

## Where things were in October 2026

- **Production:** `main` on Vercel (Nitro preset `vercel`; a push to `main` deploys). On 26 Sep
  2026, at the owner's request, Claude pushed Session 0 to production: `fix/metadata-in-head`,
  `fix/eia-electricity-2026-07` and `tooling/weekly-publish` (fast-forward of `main`). The exact
  commit and live verification are in `docs/HANDOVER.md`.
- **Chain (4 Oct 2026):** week 01 published (tag `published/week-01`, `main` `c649e07`) and week 02
  published right after it at the owner's request; before that, production was `87dfa51`; `tooling/weekly-publish` holds the Saturday-automation
  handover, `docs/SESSION-PROMPT.md` and (27 Sep) the owner-triggered publishing workflow, so `content/week-01-trip-gas-cost` is
  created from `tooling/weekly-publish`; later weeks from the newest unpublished week. Tags
  `published/week-NN` mark published weeks. **The owner publishes week branches** (via
  `npm run publish:week -- request NN`, which the GitHub workflow carries out); Claude pushes
  `main` only when the owner explicitly asks.
- Site: https://realcosttools.online — live: 4 tools, 17 guides, 4 methodology pages, policies,
  38 sitemap URLs. Week 01 adds 1 tool, 1 methodology page and 4 guides (44 URLs); week 02 the same again (50 URLs).

## The owner's standing rules

- Usefulness first, then SEO; quality over quantity. YMYL money content: no hallucination, no
  assumptions, no false claims. "I could not verify this" is a correct answer. A sentence about
  how people or markets behave needs a source or is cut.
- Research tags: `[VERIFIED]` + URL + date, `[SEARCH]`, `[AUTOCOMPLETE]`, `[ESTIMATE — tool,
  date]`, `[UNKNOWN]`. Keyword volumes, CPC and difficulty never appear in published copy.
- Every number on a page comes from the engine (pinned by a test) or a dated primary source on
  that page. Never change a formula to make an example work. Competitor tools are never evidence.
- "Checked", "Sources checked", "Reviewed" dates move only after a real check. **Date checks by
  the U.S. calendar date** (America/New_York); the owner works in UTC+5, and the crawl rejects a
  sitemap `lastmod` later than today in UTC.
- Claude never commits to, merges into or pushes `main`, never deploys, never force-pushes or
  deletes branches. Branches stay local unless the owner asks. Only the owner starts a publish
  (`request NN` or the by-hand flow); the GitHub workflow's `--yes` runs only on the owner's
  request tag.
- Request Indexing, outreach, form submissions, account/extension setting changes: only with the
  owner's explicit yes for that action in that session.
- Keep Vercel/Nitro hosting. Keep private analytics exports and credentials out of Git
  (`reports/` is ignored). Never `git add .`; never run `oxfmt` over a whole folder (it
  reformatted 60 `components/ui` files once).
- Deferred by the owner: GA4 (owner supplies the ID later) and a domain email (keep
  `anaskhalid40400@gmail.com`). Public identity: **Anas Khalid**, no claimed credentials.
- Car tool keyword: page 1 for "car repair cost calculator" is repair-price estimators; keep the
  title, watch Search Console, never add repair prices.

## Architecture, build and checks

- Vinext (Vite + React, Next-style `app/` routes) with Nitro preset `vercel`. Don't assume
  standard Next.js behaviour. `next.config.ts` sets `htmlLimitedBots: /.*/` (on the fix branch)
  so metadata is rendered in `<head>` for every user agent.
- Build: `NITRO_PRESET=vercel NEXT_PUBLIC_SITE_URL=https://realcosttools.online
  NEXT_PUBLIC_ALLOW_INDEXING=true node node_modules/vinext/dist/cli.js build`. `EBUSY` on
  `.vercel/output` is a transient Windows lock: retry once.
- Local preview: `node reports/preview-vercel-build.mjs` (ignored file) on port 3001 with the same
  two `NEXT_PUBLIC_*` variables; kill any port-3001 listener first. The built-in browser pane can
  reach it via `navigate`.
- Crawl: `node scripts/qa-http.mjs http://127.0.0.1:3001 --canonical-origin=https://realcosttools.online
  --expect-indexable --report=reports/<name>.json`. Always pass `--report=` (the default
  overwrites `docs/qa-http-report.json`). Since Session 0 the crawl reads metadata from `<head>`
  only and fails if it appears in `<body>`.
- Checks before any hand-off: `npx tsc --noEmit -p .`, `npx oxlint lib app scripts tests data
  components`, `npx vitest run`, `npm run test:seo-automation`, `npm run check:sources`, build,
  crawl (`node scripts/crawl-build.mjs` serves `.vercel/output` on port 3011 and crawls it,
  report in `reports/qa-build-crawl.json`); `npm run test:publish` when the publish script
  changes.
- `gh` is not installed; verify deployments by fetching live pages.
- Tools open on `defaults.*` (`toolElectricityDefault`, `toolCommuteDefault`). Some guides start from
  the plain fixtures and override what they show. A test pins the opening values.

## Publishing (built in Session 0)

- `npm run publish:week -- NN` / `-- NN --dry-run` / `-- status`. Owner steps:
  `docs/PUBLISHING.md`. Manifest format: `docs/releases/README.md`. Settings:
  `scripts/publish-week.config.mjs` (time zone America/New_York).
- Release-aware freshness: `data/source-schedule.json` records each time-sensitive source's next
  scheduled release (read from the publisher's page). `npm run check:sources` fails once that
  date arrives, when no next release is recorded for the snapshot's period, or past the age
  limit. The publish gate uses the same module.
- **Primary path (owner, later on 27 Sep 2026): one plain command, no Claude.** The owner's
  Claude subscription ends about 1 Oct 2026, so publishing must not depend on a session:
  `npm run publish:week -- NN` checks, merges, dates, verifies (including the build crawl), asks
  y/N, pushes, tags, then checks the live site itself (`verifyLive`). The owner chose **no EIA
  API key**, so stale data blocks publishing until a session refreshes it. The electricity
  snapshot goes stale on **23 Oct 2026**, and from then every publish stops at source
  freshness. Weeks can't be built without a session; only weeks already "ready" can be
  published.
- **Optional path: owner-triggered GitHub workflow (decided earlier on 27 Sep 2026).** The owner declined a schedule: "make it
  manual run … the workflow validate everything and push the code to prod", "publish when I run
  commands", and they follow results in GitHub Actions. So there is **no scheduled task, no hold
  window, no desktop notification**. The loop:
  1. The owner starts a build session (`claude "Read docs/SESSION-PROMPT.md and follow section 2
     in this repository."`). It ends with the **gate record** `docs/releases/week-NN-gate.json`
     as its own last commit (format: `docs/releases/README.md`; required gate ids:
     `requiredGates` in `scripts/publish-week.config.mjs`).
  2. The owner runs `npm run publish:week -- request NN`. It checks everything locally against
     `origin/main`, including a strict gate record, then pushes the tag
     `publish-request/week-NN` (`-2`, `-3` … on retries; never delete tags).
  3. `.github/workflows/publish-week.yml` (tag trigger) runs the week commit's own copy of the
     publish script with `--yes`. It re-checks everything, merges, dates, runs all checks, the
     build and the local crawl, pushes `main` and tags `published/week-NN`. Its commits are
     authored as the tagger, so Vercel treats them as the owner's.
  4. Then `verify-live NN --open-fix` waits up to 15 minutes for the new URLs, checks the images
     and crawls production. On failure it pushes `fix/week-NN-live` from production and fails
     the run; GitHub emails the owner. It never pushes production again. If the pages never go
     live, it opens no fix branch and points to Vercel.
  5. Request Indexing stays manual (the owner).
- The gate record refuses:
  - any gate that isn't "pass" or has no evidence;
  - open review findings other than 0;
  - any change after `checkedCommit`.

  So SHIP DAY must re-run the gate and rewrite the record after any change. The by-hand
  `npm run publish:week -- NN` still works and shows, but does not require, the record.
- The workflow is unproven on GitHub until week 01. Watch the first run for: Actions permission
  to push `main`, branch protection, and whether Vercel deploys a push made by the Actions token.
- **Convention:** new `data/public-pages.json` entries go at the **top** of the array. The publish
  script re-dates the previous week's entries on production; top insertion keeps SHIP DAY merges
  conflict-free (proven by `tests/publish-week.e2e.mjs`).

## Conventions from week 01 (27 Sep 2026)

- **New tools bring their own module.** `components/calculator/calculator.tsx` takes an optional
  `module` (`lib/calculator-module.ts`: defaults, schema, result, normalize, labels, quality
  groups, fields). A tool added from week 01 on has its own schema file, engine, `lib/<tool>-tool.ts`
  and a small client wrapper (`components/calculator/trip-calculator.tsx`), and is **not** added to
  `lib/results.ts`, `lib/defaults.ts` or `lib/validation/schemas.ts` (those serve the four original
  tools, `CoreToolId`). The tool page branches on `t.id` to render the wrapper and build the
  worked example. Saved scenarios for new tools are validated by their own calculator.
- **One fuel formula:** `fuelCost()` in `lib/calculations/fuel.ts`; commute, car and trip call it.
- **Weekly data with a refresh script:** `npm run update:gas` parses EIA's public gasoline page
  (`scripts/lib/eia-gasoline.mjs`, tested on a saved copy in `tests/fixtures/`) and fails loudly
  on any change to the table. The tool opens on the snapshot; guides quote a frozen, dated week
  (`lib/trip-guide-data.ts`). Tool-page FAQs are computed from the snapshot and tested against
  independent arithmetic, so a refresh needs no copy edits. Keep weekly prices out of titles and
  meta descriptions (the SEO policy pins them).
- **Catalog carries the 12-tool layout:** `group`, permanent `number`, `methodologyVersion`,
  `methodologyReviewed` (the tool and methodology pages read them; no hardcoded review dates).
  Methodology pages show each registry source's own `checked` date.
- **Images:** the owner makes guide images (1672×941 WebP, no text or numbers in the artwork) from
  a brief; `reports/week01/make-guide-variants.mjs` (ignored) makes 480/800/1200 variants
  (week 02: `reports/week02/make-guide-variants.mjs` copies from Downloads and checks the size).
  Declare an image's real size on the page if it differs (week 02's hourly-vs-salary is 1671 wide).
- Reddit is blocked by the Chrome extension; read forum threads elsewhere (MetaFilter worked) and
  SERP snippets. Keyword Surfer's volume sits in the search box: wait ~9 s, then read
  `.gap-2xs.flex.items-center .text-gray-base`.

## Conventions from week 02 (27 Sep 2026)

- **One pay formula:** `annualFromHourly(rate, hours, weeks)` in `lib/calculations/pay.ts`; the
  rent engine (÷ 12) and the salary engine call it. Same wage, hours and weeks → same dollars.
- **Salary tool model:** paid weeks (pay) are kept apart from paid weeks off and unpaid hours
  (they change only "per hour you actually work"). Weekly pay × paid weeks; biweekly × 26,
  semimonthly × 24, monthly × 12. Federal overtime (1.5× over 40 in a workweek) applies to hourly
  pay only; the tool never decides exempt status and never computes salaried non-exempt overtime.
- **No time-sensitive source of its own.** Rules quoted (DOL, OPM, IRS) change by rulemaking or
  law; re-read the DOL salary-level page and the OPM holiday page on ship day. The work-hours
  guide's OPM holiday table (2027, plus 31 Dec 2027 from the 2028 schedule) needs a new year in
  late 2027; its BLS average workweek (September 2026, preliminary; refreshed 4 Oct) is dated and
  may be refreshed.
- **IRS overtime deduction (tax years 2025–2028):** the $20 and hourly-vs-salary guides state it
  (IRS pages, registry 56–57); no calculation uses it. Revisit before 2029.
- **Overtime and paid weeks off:** the premium is earned only in weeks worked; paid weeks off
  count at straight time for the usual hours (an assumption stated on the page).
- **Every later week carries week 01's weekly gas snapshot.** Each week's manifest lists
  `eia-gasoline-weekly` and `eia-electricity-monthly`; the owner merges `main` into the week
  branch after the previous publish, then refreshes gas if stale (`docs/PUBLISHING.md`).
- A result can name its breakdown panel (`ResultView.breakdownTitle`, default "See the cost
  breakdown").
- JSON regexes in `data/seo-automation-policy.json` need `\\b` (a single `\b` is a backspace).
- Browser identities change: on 27 Sep (week 02), "Browser 2" was A (kalsoom, Keyword Surfer) and
  "Browser 1" was B (Search Console). Identify by content every session.

## Search rules as of 4 October 2026

Re-check when this section is more than a month old. **4 Oct 2026 additions** (read that day):

- **1 Oct 2026:** Google updated [using generative AI content](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content)
  "to align with the Search Quality Raters guidelines": fact-check and review AI-assisted content
  before publishing, including `<title>`, meta descriptions, structured data and image alt text;
  consider explaining how automation was used; it cites rater sections 4.6.5 (scaled content
  abuse) and 4.6.6 (little effort/originality/added value). [Helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
  was updated the same day; Who/How/Why unchanged in substance (clear bylines; no fake
  headshots, made-up names or false credentials; automation self-evident).
- **Rater guidelines:** Google's PDF is still the **11 Sep 2025** edition. "Generative AI tools
  alone" don't set the rating; Lowest is for copied/paraphrased/mass-produced pages with no added
  value, and it names PAA-question pages answered with paraphrased content as a pattern. SEO blogs
  describing a "June 2026" update ("Synthetic Authority" etc.) are not supported by the PDF.
- **Status dashboard:** the September 2026 spam update (from 24 Sep) was still ongoing on 4 Oct;
  no core update since May 2026.
- Other docs changes 8–24 Sep: regional differences in Search features, Search profile badge,
  local-business queries in aggregator units, VideoObject `creator`, multimodal performance
  report in Search Console. None needs a change here.

Sources read 26 Sep 2026:
[documentation updates](https://developers.google.com/search/updates),
[Search Status Dashboard](https://status.search.google.com/summary),
[spam policies](https://developers.google.com/search/docs/essentials/spam-policies) (updated
28 Aug 2026), [helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
(10 Dec 2025), [AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
(10 Dec 2025), [canonicalization](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
(10 Jul 2026), [robots meta](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag)
(24 Mar 2026).

- **Ranking updates in the last 12 months:** December 2025 core (11 Dec), February 2026 Discover
  (5 Feb), March 2026 spam (24 Mar) and core (27 Mar), May 2026 core (21 May), June 2026 spam
  (24 Jun), August 2026 spam (18 Aug), and a **September 2026 spam update that started 24 Sep
  2026** and was still listed as ongoing on 26 Sep. Don't read ranking moves in late September as
  caused by our changes.
- **Canonical must be in `<head>`**; Google ignores a body canonical. Robots meta is respected in
  the body too. (Found in production on 26 Sep; fixed on `fix/metadata-in-head`.)
- **FAQ rich results are gone** (deprecated 7 May 2026, docs removed 15 Jun 2026). Our pages emit
  no FAQPage/HowTo markup; visible FAQ sections are still useful content. Don't add FAQ schema.
- **Spam policies:** scaled content abuse explicitly covers "using generative AI tools … to
  generate many pages without adding value for users"; manipulating generative AI responses in
  Search is spam (15 May 2026); new "back button hijacking" policy (13 Apr 2026); site reputation
  policy revised 28 Aug 2026. Our reading (inference, not Google's words): one strong tool plus
  up to 4 useful guides a week is consistent with these policies; mass-produced pages are not.
- **Helpful content (Who/How/Why):** authorship self-evident; disclose automation/AI use and why
  it helps — keep the AI-assistance line on every guide; content made primarily to help people.
- **AI Overviews / AI Mode:** no special markup, files or schema needed ("You don't need to create
  new machine readable files, AI text files, or markup"); standard SEO, structured data that
  matches visible content, preview controls work as usual. The changelog records a 15 Jun 2026
  clarification of how Google Search uses llms.txt files; that page itself was not read.
- Other changes to know: preferred sources (Jan–Aug 2026, now in AI Overviews/AI Mode),
  preferred image via schema.org/`og:image` (2 Mar 2026), fake/undisclosed incentivized reviews
  in review snippets (24 Jul 2026), guidance on evaluating third-party SEO tools (5 Jun 2026).

## Plan for 12 tools (decided 26 Sep 2026; week 01 builds it)

- **Groups** (catalog field, in this order): **Car & driving** — car repair vs. replace, trip gas
  cost, mileage reimbursement, car affordability. **Housing & rent** — rent affordability &
  move-in, rent split, prorated rent, 3x rent income check. **Home energy** — appliance
  electricity cost, EV charging cost. **Work & pay** — commute & hybrid work, salary ↔ hourly.
- **Numbering:** each tool keeps a permanent number in launch order: 01 car, 02 rent,
  03 electricity, 04 commute, 05 trip gas, 06 salary ↔ hourly, 07 rent split, 08 prorated rent,
  09 3x rent, 10 mileage, 11 car affordability, 12 EV charging. The kicker stays
  "NN / YOUR <THING>" (e.g. "05 / YOUR TRIP"). Never renumber.
- **Homepage (redesigned 4 Oct 2026 at the owner's request; the per-group 4-column rows left
  most of each row empty and read as unfinished):** keep the hero; then "THE CALCULATORS" with
  the H2 "Pick the cost you’re deciding on" and a "Browse by area" link to /tools; every tool as
  an equal card (`ToolCards` in `components/tool-directory.tsx`) in a 3/2/1-column grid, in group
  order, each card naming its group. Count-free copy. JSON-LD description names the four areas.
- **/tools (same redesign):** area chips linking to the anchors, then an H2 per group with anchor
  ids (`#car-driving`, `#housing-rent`, `#home-energy`, `#work-pay`) and a count, and each tool
  as a full-width row (icon, title, question, description, result unit, action button), so a
  group with one tool still looks complete. Metadata names the four areas.
- **Guide index on home and /tools** (`components/guide-links.tsx`, same redesign): every guide in
  four columns by group, newest first (`guidesByGroup()` in `lib/guide-groups.ts`, also used by
  /guides), with "All N guides" linking to /guides. New tools and guides appear automatically
  from `lib/catalog.ts` and `lib/guides.ts`.
- **Navigation:** unchanged ("The tools", "Guides", "Our methodology", "About"); footer keeps "All
  calculators". No mega-menu.
- **About** (`lib/editorial.ts`): replace "four connected cost decisions" with "connected cost
  decisions in four parts of life: driving, housing, home energy and work". `app/not-found.tsx`:
  "Explore the calculators".
- **Guides index:** group guides under the same four headings (by each guide's `tool` →
  group), newest first within a group.
- **Methodology hub:** same grouping.
- **Tool pages:** "The next useful question" and "Before you decide" stay single links; week
  sessions pick the most related tool/guide, preferring same-group tools.

## Open items

1. **Re-inspect one guide in Search Console** a few days after the 26 Sep push:
   "User-declared canonical" should show the page URL, not "None".
2. **Request Indexing batch 2** — the fixes are live, so this now needs only the owner's yes: the car and
   electricity tools, `/guides/apartment-move-in-costs`, `/methodology/car-repair-vs-replace`,
   `/methodology/rent-affordability`, `/methodology/appliance-electricity`, `/sources`. The three
   methodology pages are the only unindexed canonical URLs (21 Sep report).
3. **Weekly SEO automation and CI are not set up.** `.github/` is untracked; GSC authentication
   (`scripts/setup-gsc-identity.sh` + GitHub variables) isn't configured; the drafts assume 20
   pages. The day-60 review (mid-November) needs Search Console data — reading it manually in
   Browser B works too. The owner said **"not now"** on 27 Sep 2026; don't set up unless they
   ask. (`.github/workflows/publish-week.yml` is the only tracked workflow; `ci.yml` and
   `weekly-seo.yml` stay untracked drafts.)
4. **Product backlog:** rent tool — cash-first entry, available funds and reserve, savings gap,
   pet rent separate from first-month cash; commute tool — separate A/B routes and schedules,
   0–5 office days, break-even; electricity tool — make clear which appliance is compared; car
   tool — retire jargon labels ("Repair advantage", "interest through horizon"; changing them
   touches guide text, scope first); input-quality meter opens at "25/100 Rough estimate" on the
   example inputs; ~133 KiB unused JavaScript (every tool page loads every engine).
5. **Titles without keywords or brand:** methodology and policy pages ("Calculation methodology",
   "Source registry", "Help keep the numbers honest."). Low priority; they get few impressions.
6. **Not yet verified:** the "Your result" jump on a real phone (week 01 could not test scrolling:
   the built-in pane and a background Chrome tab don't scroll); Stanford's commute calculator page
   (fetch failed 23 Sep); the NYC FARE Act local law text (DCWP page verified, law text not
   read); the DOE dryer test procedure (eCFR blocks automation — use Browser A); any guarantor
   income multiple or fee.
7. **Publishing workflow's first real run:** the by-hand path (`npm run publish:week -- 01`)
   worked end to end on 4 Oct 2026 (run by Claude at the owner's explicit request): push, tag,
   Vercel deploy, live crawl. The GitHub "request" workflow path is still unproven. (The Saturday schedule was
   replaced on 27 Sep 2026 by owner-triggered publishing; see "Publishing".)
8. `RESEARCH-EXPANSION-PROMPT.md` was never run; its method notes are folded into
   `docs/HANDOVER.md`.

## Sourcing facts that save time

- EIA Electric Power Monthly: release date and "Next Release Date" on
  `https://www.eia.gov/electricity/monthly/`; the Table 5.6.A workbook
  (`xls/table_5_06_a.xlsx`) is a zip of XML; on 26 Sep it was parsed with `fflate`, which is only a nested dependency of vinext (not in `package.json`), from an ignored script in `reports/eia-2026-07/`. No EIA API key exists here.
- EIA weekly gasoline: `https://www.eia.gov/petroleum/gasdiesel/` (U.S. regular $4.465/gal for the
  week of 28 Sep 2026, released 29 Sep, next 6 Oct — re-check before use).
- BTS re-issues a fare release when carriers re-submit data (Q2 2026: 25 Sep release replaced on
  29 Sep, new URL; old URL redirects). bts.gov returns 403 to fetches: read it in Browser A.
- eCFR and federalregister.gov redirect automation to a CAPTCHA — use Browser A or report it.
- Two HUD URLs 404 (`portal/glossary/glossary_a.html`, `pdredge/pdr-edge-featd-article-081417.html`);
  HUD burden bands are on `huduser.gov/portal/worstcase.html` (30–50% moderate, >50% severe; no
  utilities/gross-rent statement).
- Clothes dryers carry no EnergyGuide label (FTC). ENERGY STAR open data:
  `data.energystar.gov/resource/t9u7-4d2j.json`. RECS 2020 is the latest consumption year (2024
  tables due spring 2027).
- No NY statute states a private-market 40x rule; "40 times the monthly rent" appears as a
  **ceiling** in NYS HCR's Mitchell-Lama rule.
- Search Console deep links (`inspect?…&id=`) are opaque — use the search bar. The inspection
  input goes stale after each lookup; re-find it, and confirm the panel shows the right URL.

## Browsers (Claude in Chrome)

Device ids and names change every session: run `list_connected_browsers`, then identify by
content. **Browser A** = the `kalsoom` profile (Keyword Surfer, Keywords Everywhere, SEOquake,
Ubersuggest login; no Search Console access). **Browser B** = the profile that owns
`sc-domain:realcosttools.online` — read-only except Request Indexing the owner approves by name.
On 26 Sep, "Browser 1" was A and "Browser 2" was B. The extension blocks tool output that looks
like URL query strings or `key=value` pairs; format results without them.

## History (one line per step; details in the archive)

- 6–9 Sep: launch, audit, SEO release, card buttons, car correctness, contact and GA4 prep (disabled).
- 12–13 Sep: cookie notice + security headers, images, three guides (commuter benefit, electricity
  rates, five-day RTO); release `38ba573`.
- 16–18 Sep: space heater, EnergyGuide refrigerator update, appliance repair, Boston and Seattle
  guides; research on the owner's Executive Summary PDF (its volumes were unsupported).
- 19 Sep: car tool retargeted (`095c896`); cluster fixes (`20fb15c`); keyword validation (8-guide plan).
- 19–21 Sep: six guides written (transmission, engine, hourly-wage rent, gas vs electric dryer,
  dryer electricity, NYC 40x).
- 22–23 Sep: impression-drop diagnosis, guide audit, tool audit (validation messages, compact
  cookie notice, answer-first layout, PAA FAQs, HUD claim removed), EIA/time-value defaults;
  release `bfcf9c0` with illustrations; Request Indexing for 10 URLs.
- 26 Sep: Session 0 — metadata-in-head and EIA July fixes on branches, publish tooling,
  release-aware freshness, these docs, Search Console baseline (`docs/gsc-baseline-2026-09-26.md`).
- 27 Sep: week 01 built on `content/week-01-trip-gas-cost`: trip gas cost tool, four guides,
  shared fuel formula, EIA weekly gasoline snapshot + `update:gas`, 12-tool layout, methodology
  checked-date correction.
- 27 Sep: owner-triggered publishing. The owner declined a schedule. Added the gate record,
  `request` / `--yes` / `verify-live`, the local build crawl, the "Publish week" GitHub workflow,
  and e2e tests (21).
- 27 Sep: week 02 built on `content/week-02-salary-to-hourly`: salary to hourly tool (06), four
  guides (work hours, $20 an hour, $60,000, hourly vs salary), shared `annualFromHourly()`, fourteen
  DOL/OPM/BLS/IRS sources, owner-made images, a fresh-eyes fix round.
- 4 Oct: accuracy audit of both weeks against primary sources and Google U.S. page 1: BTS revised
  Q2 2026 fares fixed (week 01), gas refreshed to 28 Sep, BLS September 2026 workweeks (week 02),
  search rules updated, gate records rewritten (`docs/audit-2026-10-04.md`).
