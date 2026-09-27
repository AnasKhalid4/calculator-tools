# Handover

**Week 02 ready** — 27 Sep 2026 (U.S. date). Built on `content/week-02-salary-to-hourly`,
branched from `content/week-01-trip-gas-cost` (week 01 isn't published yet). **Next: week 03,
rent split**, on `content/week-03-<slug>` created from `content/week-02-salary-to-hourly` (the
newest chain branch not in production), or from production if weeks 01 and 02 are both live by
then; merge production in if it has commits the new branch lacks.

Read this, then `docs/ROADMAP.md`, `docs/PROJECT_MEMORY.md` (rules, conventions from weeks 01 and
02, 12-tool plan, open items) and `docs/ADD-A-TOOL-CHECKLIST.md`. The owner's session prompt
(`docs/SESSION-PROMPT.md`, sections 1–11) is the process. Week 02's research, brief, page plan and
checks: `docs/releases/week-02-salary-to-hourly.md` (week 01's: `week-01-trip-gas-cost.md`).

## State

- Production (`main`, `origin/main`) is `87dfa51`. `tooling/weekly-publish`,
  `content/week-01-trip-gas-cost` and `content/week-02-salary-to-hourly` are local and not
  pushed. No `published/week-NN` tag exists.
- **Week 01 must be published first** (the script checks the tag). Then week 02. Owner commands
  and the gas-price steps are in `docs/PUBLISHING.md` ("Week 02 and later").
- Week 02 contents: `/tools/salary-to-hourly` (number 06, Work & pay),
  `/methodology/salary-to-hourly`, four guides (`how-many-work-hours-in-a-year`,
  `20-an-hour-is-how-much-a-year`, `60000-a-year-is-how-much-an-hour`, `hourly-vs-salary`) with
  owner-made images, the shared `annualFromHourly()` (rent results unchanged), fourteen DOL/OPM/BLS/IRS
  registry sources (indexes 44–57), links from the commute and rent tools and two live guides.
  The gate record `docs/releases/week-02-gate.json` is the branch's last commit.

## Deadlines the owner must know

- **EIA weekly gasoline (week 01's data, carried by week 02):** snapshot week of 21 Sep 2026;
  EIA's next release is **Tue 29 Sep 2026**, so the last day to publish week 01 as built is
  **Mon 28 Sep 2026** (New York date). After that, refresh it (`npm run update:gas`, `npm test`,
  commit) on the branch being published. Every later week goes stale on EIA's next Tuesday
  release (Wednesday 14 Oct 2026 after Columbus Day).
- **EIA electricity:** snapshot July 2026; next release **23 Oct 2026**. From that date every
  publish stops at source freshness until `data/eia-residential-electricity-rates.json` is
  refreshed (a session; there's no API key).
- **Week 02's own data:** none time-sensitive. The DOL salary level ($684/week) and OPM's 2027
  holiday schedule change only by rulemaking or law; re-read them on ship day. The work-hours
  guide's calendar (2026–2028, federal holidays on 2027 weekdays) should move forward a year in
  late 2027. Its BLS average workweek (34.4 hours, August 2026, preliminary) is dated on the page;
  BLS revises it monthly, which doesn't block publishing. The IRS overtime deduction quoted in the
  $20 and hourly-vs-salary guides covers tax years 2025–2028; revisit before 2029.
- **BTS airfares** (week 01 drive-or-fly guide): Q2 2026; next release on or around 8 Jan 2027.
- **IRS mileage rates** (gas money guide, commute pages): July–Dec 2026; 2027 rates expected late
  in the year (week 06 plans for it).

## Ship-day checks for week 02

1. After week 01 is live: on the week-02 branch `git merge --no-edit main` (clean: week 02's
   sitemap rows sit at the top of `data/public-pages.json`).
2. `npm run publish:week -- 02 --dry-run`: gas price fresh? If stale, `npm run update:gas`,
   `npm test`, commit. Electricity fresh until 23 Oct 2026.
3. Re-read https://www.dol.gov/agencies/whd/overtime/salary-levels ($684 a week) and the OPM
   2027 holiday page; if either changed, the guides and registry need a session.
4. Images: 16 files listed in `docs/releases/week-02.json` (all present).
5. After publishing: Request Indexing (owner, by hand) for `/tools/salary-to-hourly`,
   `/methodology/salary-to-hourly` and the four guides; `/tools` and `/guides` if quota allows.

## Next: week 03 — rent split

- ROADMAP: pairs with the backlog guide "average utility bill for a 1–2 bedroom apartment"
  (EIA/RECS primary data; RECS 2020 is the latest consumption year).
- Follow the week-01/02 pattern: own schema file, engine, `lib/<tool>-tool.ts`, a client wrapper
  passing a `CalculatorModule`; catalog number 07 in `housing-rent`; append registry entries
  after index 57; new `data/public-pages.json` rows at the top.
- Candidate reuse: the rent engine's housing costs; keep the rent tool's pinned results unchanged.

## Open issues

- "Your result" jump on a real phone: still unverified (open item 6).
- Validation shows cross-field messages (paid weeks off, 168-hour total) only after other field
  errors are fixed (Zod refines run after the base checks). Acceptable.
- Request Indexing batch 2 (owner, 26 Sep): not re-checked this session.
- Publishing workflow's first real run: still unproven on GitHub (open item 7).

## Lessons from week 02

- Browser numbering flipped: "Browser 2" was the kalsoom profile (Keyword Surfer) and "Browser 1"
  Search Console. Identify by content.
- The extension blocks tool output that contains `=`, `&` or URLs; strip them before returning.
- The permission classifier failed transiently several times on browser calls; retrying later
  worked.
- Shell one-liners with apostrophes or `$` in copy break; use the file editor for prose edits.
- WebFetch summarizes; confirm quoted wording in the browser before quoting it on a page.
- A fresh-eyes subagent review again found real problems over four rounds; budget for them. The
  two that mattered: a holiday observed in the prior year (New Year's Day 2028 falls on Friday,
  31 Dec 2027, on OPM's 2028 schedule), and a 2025–2028 tax rule (the IRS overtime deduction) that
  changed a "no difference" answer. Check the next year's schedule and recent tax law before
  stating a count or a tax answer.
