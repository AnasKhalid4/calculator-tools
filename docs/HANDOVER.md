# Handover

**Session 0 complete** — 26 Sep 2026 (U.S. date; 27 Sep in Pakistan). Publishing workflow set up
27 Sep 2026. **Next: week 01, trip gas cost calculator.**

Read this, then `docs/ROADMAP.md`, `docs/PROJECT_MEMORY.md` (rules, search rules, 12-tool plan,
open items) and `docs/ADD-A-TOOL-CHECKLIST.md`. The owner's session prompt (sections 1–11) is the
process; these docs are the memory. The old local notes (`NEXT-SESSION-PROMPT.md`,
`realcosttools-session-pack.md`, `RESEARCH-EXPANSION-PROMPT.md`) are superseded; their still-true
content is below or in PROJECT_MEMORY.

## State

- At the owner's request, Session 0 was pushed to production on 26 Sep 2026: both fixes
  (metadata in `<head>`, EIA July 2026) and `tooling/weekly-publish`. Run `git log -1 origin/main`
  for the commit. The live check after the push is recorded in the next section.
- Production is `87dfa51`. `tooling/weekly-publish` is ahead of it and not pushed. It holds the
  handover docs, `docs/SESSION-PROMPT.md` and the 27 Sep publishing workflow (scripts, tests and
  `.github/workflows/publish-week.yml`). **Week 01 branches from `tooling/weekly-publish`**
  (the newest chain branch not in production); the owner's week-01 publish carries it along.
- The owner publishes week branches with `npm run publish:week -- request NN`; the GitHub
  "Publish week" workflow does the rest (see `docs/PUBLISHING.md`). Claude never pushes a week
  branch.
- Search Console baseline: `docs/gsc-baseline-2026-09-26.md` (35 of 38 URLs indexed; the three
  unindexed methodology pages are in Request Indexing batch 2).

## Live verification

The pushing session checked the live site right after the Session 0 deploy and reported it to the
owner (local report `reports/qa-live-session0.json`, ignored by Git). Week 01 starts by
re-running that check on production:
`node scripts/qa-http.mjs https://realcosttools.online --canonical-origin=https://realcosttools.online
--expect-indexable --report=reports/qa-live-<date>.json` (metadata must be in `<head>` on all
pages), and `/tools/appliance-electricity-cost` must open on 18.31¢ for July 2026.

## Publishing setup (done 27 Sep 2026, U.S. date)

**Latest owner decision (27 Sep 2026):** the owner's Claude subscription ends in about 4 days, so
publishing is **one plain command**: `npm run publish:week -- NN`. It checks, merges, verifies,
asks y/N, pushes, and then checks the live site itself. There is no EIA API key. The GitHub
workflow and gate record below remain optional. Whoever builds the next week must leave it
fully "ready" (images present, data fresh), because the owner may publish it with no session
available. Remind the owner that from **23 Oct 2026** the electricity snapshot is stale and
blocks every publish until refreshed.

The earlier design, still in the repo:

The owner asked for automatic weekly publishing, then chose **owner-triggered, no schedule**.
Their words: "make it manual run … the workflow validate everything and push the code to prod"
and "publish when I run commands". They follow results in GitHub Actions. There is no scheduled
task, no hold window and no desktop notification. They said "not now" to the weekly Search
Console report workflow.

What exists now (details: `docs/PUBLISHING.md`, `docs/PROJECT_MEMORY.md` → Publishing):
- **The gate record** `docs/releases/week-NN-gate.json` (format: `docs/releases/README.md`).
  Every build or SHIP DAY session writes it as its own last commit (session prompt 7H step 5,
  checklist section 8).
- **`npm run publish:week -- request NN`** (the owner): a strict local check, then it pushes the
  tag `publish-request/week-NN`.
- **`.github/workflows/publish-week.yml`**: runs the week's own script with `--yes`. It merges,
  dates, runs every check plus the build and the local crawl, pushes `main`, tags, then runs
  `verify-live NN --open-fix`. On a live failure it opens `fix/week-NN-live` and fails the run
  (GitHub emails the owner).
- Request Indexing stays manual (the owner).
- `npm run test:publish` covers all of it (21 tests). The workflow's tag-parsing step was
  rehearsed in a scratch repo. **The workflow itself has never run on GitHub**; week 01 is its
  first run (open item 7 in PROJECT_MEMORY).

## Waiting for the owner

- **Request Indexing batch 2** — the owner is doing it by hand (26 Sep 2026):
  `/tools/car-repair-vs-replace`, `/tools/appliance-electricity-cost`,
  `/guides/apartment-move-in-costs`, `/methodology/car-repair-vs-replace`,
  `/methodology/rent-affordability`, `/methodology/appliance-electricity`, `/sources`. Next
  session: check in Browser B which ones now show "URL is on Google" and update
  `docs/gsc-baseline-*.md` notes if useful.

## Next: week 01 — trip gas cost calculator

The owner starts this session with
`claude "Read docs/SESSION-PROMPT.md and follow section 2 in this repository."`.

Branch `content/week-01-trip-gas-cost` from `tooling/weekly-publish`. Set the ROADMAP row to "in progress" and
commit first. Research notes go in `docs/releases/week-01-trip-gas-cost.md` as you go.

Week 01 also builds the **12-tool layout** decided in `docs/PROJECT_MEMORY.md` ("Plan for 12
tools"): catalog groups and permanent numbers, grouped homepage/`/tools`/guides/methodology,
count-free copy, About and 404 wording.

End the session per section 7H, **including the gate record as the last commit**. Then tell the
owner: "Run `npm run publish:week -- request 01` from `content/week-01-trip-gas-cost` and watch
GitHub → Actions → Publish week" (or run SHIP DAY first if the EIA weekly price will have
refreshed by then). Week 01 carries `tooling/weekly-publish` into production, including the
workflow file itself, which is why the workflow can run on its tag.

Known facts (re-check everything dated):

- `[VERIFIED — https://www.eia.gov/petroleum/gasdiesel/, 23 Sep 2026]` U.S. regular gasoline
  retail $4.478/gal for the week of 21 Sep 2026 (14 Sep 4.319; 7 Sep 4.157); released 22 Sep,
  next release 29 Sep; "prices include all taxes". PADD rows exist (East Coast 4.285, New England
  4.382, Central Atlantic 4.438, Lower Atlantic 4.163, Midwest 4.386, Gulf Coast 3.972, Rocky
  Mountain 4.510, West Coast 5.600, West Coast less California 5.106). History:
  `/petroleum/gasdiesel/xls/pswrgvwall.xls` (linked from that page). **Stale by the time you read
  this — re-read it.** The default price is the dated EIA figure with week and release date on the
  page, or there is no default. Bundle it as `data/eia-gasoline-weekly.json` with `nextRelease`
  and add a `data/source-schedule.json` entry (`nextReleaseField: "nextRelease"`); list it in the
  week manifest's `timeSensitiveSources`.
- Demand `[ESTIMATE — Keyword Surfer / Ubersuggest, 23 Sep 2026]`: "gas calculator for trip"
  22,200, "gas calculator" 33.1K, "gas calculator travel" 18.1K, "gasoline calculator trip" 3.6K,
  "gas calculator distance" 2.4K, "gas calculator uhaul" 720. Page 1 then: AAA,
  calculator.net, fueleconomy.gov, GasBuddy, tripcostcalc.com, trip-tellers.com. Take competitor
  URLs from the results, never guess them.
- Engine: `miles ÷ mpg × price` is **inline** in `commuteScenario` (`lib/calculations/commute.ts`,
  Decimal via `D`). Extract one shared function both tools call; commute golden values must not
  move.
- There is no maps/route API: the user types the miles, and the page says so.
- Candidate inputs: one-way miles, round trip, MPG, gas price, people. Outputs: total fuel cost,
  per person, gallons, cost per mile. Confirm against real user evidence before designing.
- Linking sources with impressions: `/tools/commute-cost`, `/guides/salary-increase-vs-longer-commute`,
  `/guides/five-day-rto-commute-cost`. Backlog guide `commute-cost-per-year` (commute hub) could
  take a slot if it fits the cluster.

## Ship-day checks for week 01

- EIA weekly gasoline price (weekly, Mondays; next-release date from the EIA page).
- EIA electricity snapshot is July 2026, next release **23 Oct 2026** — `npm run check:sources`
  fails from that date until refreshed.

## How to work (practical)

- **Browsers:** `list_connected_browsers`, then identify by content (Search Console access =
  Browser B; the `kalsoom` profile with SEO extensions = Browser A). Force U.S. results:
  `https://www.google.com/search?q=…&gl=us&hl=en&pws=0`; avoid `&` inside the query (triggers AI
  mode); Google Trends → United States; GSC → Country = United States. Pace Google searches.
- **Keyword Surfer** volume/CPC from a loaded SERP:
  `[...document.querySelectorAll('.gap-2xs.flex.items-center .text-gray-base')].map(e=>e.textContent.trim())`
  — first value volume, second CPC. Wait 9–10 s per SERP; `[]` means not loaded (retake it, don't
  record zero). A `0` means below threshold for that exact string — test the head phrasing too.
- **Keywords Everywhere / SEOquake** put a Moz line (`MOZ DA:` … `Ref Dom:`) on each result;
  referring domains to the ranking page matter more than domain DA. Keywords Everywhere volumes
  are masked; Ubersuggest's country defaults to Pakistan — set U.S.; no account creation.
- The Chrome extension truncates tool output at about 600 characters and blocks output that looks
  like URL query strings or `key=value` — read in slices, format as plain text.
- **Autocomplete** for phrasing discovery (not ranking):
  `https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=…`; filter the
  ~8% non-U.S. returns.
- **Doesn't work:** plain HTTP fetch of google.com/search; Bing/DuckDuckGo/Mojeek scraping; the
  WebSearch tool for `site:` or quoted queries; eCFR/federalregister.gov (CAPTCHA — use Browser A
  or report it).
- **Search Console:** URL Inspection via the top search bar only (deep links are opaque); re-find
  the input after each lookup and confirm the panel shows the right URL before reading it.
- The auto-mode permission classifier may refuse edits to shared files; tell the owner exactly
  what was blocked.

## Lessons from Session 0

- A check that reads metadata with `doc.title`/`querySelector` passes tags in `<body>`; read
  `doc.head`.
- Date checks by the U.S. date: at 22:00 UTC on 26 Sep it was already 27 Sep locally.
- New `data/public-pages.json` entries go at the **top** of the array.
- Search Console's country-filtered page table doesn't add up to the country totals; use the
  all-country page table to choose linking pages.
- A September 2026 spam update started 24 Sep; don't attribute late-September ranking moves to
  our changes.
