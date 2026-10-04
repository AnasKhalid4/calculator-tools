# Roadmap — 8 new tools, one a week

Confirmed order from the owner (session prompt, 26 Sep 2026). Status: **planned → in progress →
ready → published**. Update the row on the week branch as it moves. `npm run publish:week --
status` reads the first two columns of this table.

Week N goes live about N weeks after week 01 — each tool session writes guides that are useful
in the 1–3 months after that.

| Week | Tool | Slug | Branch | Status | Data sources | Known overlaps and rules |
|---|---|---|---|---|---|---|
| 01 | Trip gas cost | `/tools/trip-gas-cost` | `content/week-01-trip-gas-cost` | published 4 Oct 2026 | EIA *Gasoline and Diesel Fuel Update*, U.S. regular retail, **weekly** (Mondays); snapshot + `nextRelease` in `data/source-schedule.json`; re-check on ship day | Extract the fuel formula from `commuteScenario` into a shared function — commute golden values must not move. No route API: the user types miles, and the page says so. Also builds the 12-tool layout. |
| 02 | Salary ↔ hourly | `/tools/salary-to-hourly` | `content/week-02-salary-to-hourly` | published 4 Oct 2026 | none time-sensitive (DOL, OPM, IRS rules; BLS workweek as a dated citation) | Reuse the rent engine's pay × hours × weeks ÷ 12 conversion; link both ways with `/guides/rent-affordability-hourly-wage` and don't compete with it. |
| 03 | Rent split | `/tools/rent-split` (confirm) | `content/week-03-…` | planned | none required; utility figures would be EIA/RECS | Pairs with the backlog guide "average utility bill for a 1–2 bedroom apartment". |
| 04 | Prorated rent | `/tools/prorated-rent` (confirm) | `content/week-04-…` | planned | none | Reuse `proratedRent()` (calendar-day and 30-day) so both tools always agree; the standalone tool must add clear value. Google reads "move in cost calculator" as proration. |
| 05 | 3x rent income check | `/tools/rent-income-requirement` (confirm) | `content/week-05-…` | planned | NYS HCR Mitchell-Lama (40x/36x ceiling) already cited by the NYC guide | Rent tool says it doesn't model landlord income rules; NYC 40x guide exists. Guarantor multiples and fees are unverified — find primary evidence or leave them out. |
| 06 | Mileage reimbursement | `/tools/mileage-reimbursement` (confirm) | `content/week-06-…` | planned | IRS standard mileage rates (irs.gov), **annual**; the 2027 rate is usually announced late in the year — plan the update | Keep consistent with the commute tool: the IRS rate is not your commute cost. |
| 07 | Car affordability | `/tools/car-affordability` (confirm) | `content/week-07-…` | planned | none required; any rate default needs a dated primary source | Connects to car repair vs. replace. `loan()` in `shared.ts`; loan maths needs its own tests. Plain labels, no jargon. |
| 08 | EV charging cost | `/tools/ev-charging-cost` (confirm) | `content/week-08-…` | planned | EIA Electric Power Monthly Table 5.6.A, **monthly** (same snapshot as the electricity tool); re-check on ship day | Pairs with trip gas cost (gas vs. EV) and the electricity tool. Uses the electricity engine. |

## Backlog guides (not tied to a tool)

Use one in a tool session only if it belongs to that tool's cluster; otherwise suggest a
guides-only session.

- `commute-cost-per-year` — the commute hub (guides-plan #1). Fits week 01 or 06.
- Average utility bill for a 1–2 bedroom apartment — EIA/RECS. Fits week 03.
- Heat pump, electric blanket, hot tub running costs — best published **October–February**.
  Fits week 08 or a guides-only session now.
- Security deposit limits by state — read every statute.
- Air conditioner running cost — **not before March**.

## Fixes (not chain weeks)

| Branch | What | Status |
|---|---|---|
| `fix/metadata-in-head` | Serve title/description/canonical/robots/OG in `<head>` for every visitor (Google ignores a body canonical). | published 26 Sep 2026 (with Session 0) |
| `fix/eia-electricity-2026-07` | EIA snapshot → July 2026 (released 24 Sep); electricity tool opens on 18.31¢. | published 26 Sep 2026 (with Session 0) |
