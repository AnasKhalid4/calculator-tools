# Handover

**Week 01 ready** — 27 Sep 2026 (U.S. date). Built on `content/week-01-trip-gas-cost`, branched
from `tooling/weekly-publish`. **Next: week 02, salary ↔ hourly**, on `content/week-02-<slug>`
created from `content/week-01-trip-gas-cost` (the newest chain branch not in production).

Read this, then `docs/ROADMAP.md`, `docs/PROJECT_MEMORY.md` (rules, conventions from week 01,
12-tool plan, open items) and `docs/ADD-A-TOOL-CHECKLIST.md`. The owner's session prompt
(`docs/SESSION-PROMPT.md`, sections 1–11) is the process. Week 01's research, brief, page plan and
checks: `docs/releases/week-01-trip-gas-cost.md`.

## State

- Production (`main`, `origin/main`) is `87dfa51`. `tooling/weekly-publish` (publishing workflow,
  docs) and `content/week-01-trip-gas-cost` are local and not pushed.
- **Week 01 is ready to publish** with one command (owner, from the week branch):
  `git switch content/week-01-trip-gas-cost`, then `npm run publish:week -- 01`. It carries
  `tooling/weekly-publish` into production too. The gate record
  `docs/releases/week-01-gate.json` is the branch's last commit.
- Week 01 contents: `/tools/trip-gas-cost` (number 05, Car & driving), `/methodology/trip-gas-cost`,
  four guides (`how-much-gas-money-to-give`, `cost-to-drive-across-the-country`,
  `drive-or-fly-cost`, `does-driving-slower-save-gas`) with owner-made images, the shared
  `fuelCost()` (commute and car results unchanged), the EIA weekly gasoline snapshot with
  `npm run update:gas`, the grouped 12-tool layout, and the methodology checked-date correction.

## Deadlines the owner must know

- **EIA weekly gasoline:** the snapshot is the week of 21 Sep 2026 (released 22 Sep). EIA's next
  release is **Tue 29 Sep 2026** (about 10:00 a.m. ET), so the **last safe day to publish week 01
  as built is Mon 28 Sep 2026** (New York date). After that, publishing stops with "Run SHIP DAY
  for week 01 first". Fix: a SHIP DAY session, or the owner's plain steps in
  `docs/PUBLISHING.md` ("If the gas price has gone stale"): `npm run update:gas`, `npm test`,
  commit. Following weeks: releases on Tuesdays; 14 Oct 2026 is a Wednesday (Columbus Day).
- **EIA electricity:** snapshot July 2026, next release **23 Oct 2026**; from that date every
  publish stops at source freshness until `data/eia-residential-electricity-rates.json` is
  refreshed (no API key; a session does it).
- **BTS airfares** quoted in the drive-or-fly guide are Q2 2026; the next BTS release is on or
  around **8 Jan 2027**. Dated on the page, so not a publish blocker; refresh when a session runs.
- **IRS mileage rates** (gas money guide, commute pages): July–Dec 2026; the 2027 rates usually
  come out late in the year (week 06 plans for it).

## Ship-day checks for week 01

1. `npm run update:gas` (if EIA has released a newer week); rebuild; `npm test`; the tool opens on
   the new week, FAQs and cost examples follow the snapshot automatically; guides keep their dated
   21 Sep figures.
2. `npm run check:sources` (electricity snapshot until 23 Oct 2026).
3. Images: 16 files listed in `docs/releases/week-01.json` (all present).
4. Rewrite the gate record after any change (the plain publish command shows but doesn't require
   it).
5. After publishing: Request Indexing (owner, by hand) for `/tools/trip-gas-cost`,
   `/methodology/trip-gas-cost` and the four guides; `/tools` and `/guides` if quota allows.

## Next: week 02 — salary ↔ hourly

- Reuse the rent engine's hourly → monthly conversion (pay × hours × weeks ÷ 12); link both ways
  with `/guides/rent-affordability-hourly-wage` and don't compete with it.
- Follow the week-01 pattern for a new tool (PROJECT_MEMORY, "Conventions from week 01"): own
  schema file, engine, `lib/<tool>-tool.ts`, a client wrapper passing a `CalculatorModule`; add
  it to the catalog as number 06 in the `work-pay` group; append registry entries after index 44.
- The 12-tool layout already exists; only add the tool.

## Open issues

- "Your result" jump on a real phone: still unverified (open item 6). The built-in pane and a
  background Chrome tab don't scroll, so it can't be tested there.
- Validation shows the "passengers only needs 2 people" message only after other field errors are
  fixed (a Zod refine runs after the base checks). Acceptable; improve if a later tool needs
  cross-field checks.
- Request Indexing batch 2 (owner, 26 Sep): not re-checked in Search Console this session.
- Publishing workflow's first real run: still unproven on GitHub (open item 7).

## Lessons from week 01

- Reddit is blocked by the Chrome extension; MetaFilter and SERP snippets worked for real-people
  evidence. GasBuddy shows a Cloudflare check (not bypassed).
- Keyword Surfer's number sits in the search box; wait ~9 s before reading it.
- Keep weekly prices out of titles and meta descriptions: the SEO policy test pins them.
- A fresh-eyes subagent found real problems (a lead that contradicted its own table, a rounding
  inconsistency, an unsourced IRS claim). Budget time for a fix pass and a verification pass.
- Never run `oxfmt` on a glob of existing files; format only the files you changed.
- `EBUSY` on `.vercel/output` during the build is transient; retry once.
