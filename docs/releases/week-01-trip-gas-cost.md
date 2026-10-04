# Week 01 — Trip gas cost calculator: release notes and research

Branch `content/week-01-trip-gas-cost` (from `tooling/weekly-publish` at `a507d24`). Session
started 27 Sep 2026 (U.S. date). Research is saved here as it happens.

## Tool Design Brief

**The decision.** Before a drive that isn't routine — a weekend trip, a holiday drive home, a
move, a ride with a friend — people want one number: *what will the gas cost, and what is each
person's share?* The second half is where the friction is. Real situations:

- Two friends back from a weekend trip; the driver knows only the miles, not the gallons, and
  asks what "half the costs of transportation" should be — gas only, or the IRS rate
  (`[VERIFIED — https://ask.metafilter.com/380383/Gas-money-in-2024, read 27 Sep 2026]`:
  "I have no idea how much gas was used for the trip. I only know the number of miles driven";
  answers split between "half the cost of fuel", passengers paying all the gas, and the IRS rate).
- A passenger deciding what to hand the driver for a 2-, 4- or 6-hour drive
  (`[AUTOCOMPLETE — 27 Sep 2026]` "how much gas money to drive 4 hours / for a 6 hour drive / to
  drive 2 hours / for 3 hour drive / is an hour drive"; `[SEARCH]` page 1 for "how much gas money
  should i give" is Reddit r/NoStupidQuestions, Quora, Facebook, a forum and MetaFilter).
- A family planning a long drive (holiday, cross-country, "drive or fly")
  (`[SEARCH]` PAA: "How much will gas cost for a 3,000 mile trip", "Is it cheaper to fly or drive
  12 hours", "At what point should you fly instead of drive").

**Inputs people have / don't have.**
- Have: miles (from a map app), number of people, roughly their car. **We don't use a maps API —
  the user types the miles, and the page says so.**
- Often don't have: MPG → help text points to the EPA rating on fueleconomy.gov ("Find a Car",
  combined or highway MPG) or the car's trip computer; gas price → the tool opens on EIA's dated
  weekly U.S. average and offers EIA's regional, state and city averages for the same week
  (every value labeled with its week and release date), editable.
- Round trip or one way (a toggle; AAA has it, calculator.net doesn't).
- Who pays: split among everyone including the driver, or among passengers only (the MetaFilter
  thread shows both norms; no competitor tested offers this).
- Optional tolls/parking for the trip, split the same way.

**The answer.** Headline in words: "Your 932-mile round trip: $139.12 in gas" then "$46.37 each
for 3 people". Supporting: gallons, cost per mile, miles per $20 of gas (PAA "How far will $20 of
gas get me"). A table that settles the split: cost per person for 1–5 people, with and without
the driver paying a share. "Show the math", assumptions and limits.

**Our angle (what competitors miss, evidence-backed).**
1. The split: driver included vs. passengers only — the real disagreement in the gas-money thread.
2. A dated, sourced price with regional choice. AAA prices the whole round trip at the
   starting city's price (tested 27 Sep: Chicago→Nashville round trip priced at Chicago's $4.7892
   while Nashville showed $4.0468). calculator.net and pennyforward give no source or date.
3. Gas cost vs. the IRS rate, stated plainly: the IRS rate is a tax figure that covers far more
   than fuel (same position as the commute tool).
4. No account, no map, phone-first.

**What we won't do.** No route finding or maps; no live pump prices (EIA weekly averages,
dated); no MPG adjustments for speed, cargo or weather in the tool (the "driving slower" guide
covers speed with DOE/ORNL data); no wear, depreciation or insurance in the headline gas cost; no
EV charging (week 08); no claim about what "most people" pay as gas money.

**Shared engines.** `fuelCost(miles, mpg, price)` in `lib/calculations/fuel.ts` = miles ÷ MPG ×
price (Decimal). `commuteScenario` and the car engine call it; their golden values must not move.
The trip engine adds round trip, splitting and tolls around it.

**Data.** EIA *Gasoline and Diesel Fuel Update*, regular retail, all taxes included, weekly
(Monday prices published ~10:00 a.m. ET Tuesday; Wednesday after federal holidays). Snapshot
`data/eia-gasoline-weekly.json` (U.S., 9 regions, 9 states, 10 cities; week, release date,
`nextRelease` read from the EIA page, retrieval date) written by `scripts/update-eia-gasoline.mjs`
from the official page (no API key). `data/source-schedule.json` entry → the freshness check and
the publish gate fail on `nextRelease`. **Ship day:** re-run the script; tool opens on the new
week; guides quote the dated 21 Sep 2026 figure explicitly as dated.

**3 test scenarios (worked by hand, Decimal, 27 Sep 2026):**
1. 466 mi one way, round trip, 30 MPG, $4.478, 3 people sharing incl. driver → 932 mi,
   31.0667 gal, **$139.12** total, **$46.37** each, $0.1493/mi.
2. 40 mi one way, one way only, 25 MPG, $4.478, driver + 1 passenger, passengers only pay →
   1.6 gal, **$7.16**, passenger pays **$7.16**; driver included → **$3.58** each.
3. 2,891.59 mi (I-80 end to end, FHWA), one way, 25 MPG, $4.478, 2 people →
   115.6636 gal, **$517.94**, **$258.97** each.

## Baseline (27 Sep 2026, before any change)

tsc OK; oxlint 0; vitest 13 files / 168 tests; SEO automation 20/20; source freshness OK (52 rows,
electricity next release 2026-10-23); production build OK; build crawl 38 pages, 0 failures.
`origin/main` = `87dfa51`.

## Data: EIA weekly gasoline

`[VERIFIED — https://www.eia.gov/petroleum/gasdiesel/, read 27 Sep 2026]` U.S. regular gasoline
retail **$4.478/gal, week of 21 Sep 2026** (14 Sep 4.319; 7 Sep 4.157). Gasoline release date
22 Sep 2026; **Next Release Date: 29 Sep 2026**. "*prices include all taxes". PADD rows for
21 Sep: East Coast 4.285, New England 4.382, Central Atlantic 4.438, Lower Atlantic 4.163,
Midwest 4.386, Gulf Coast 3.972, Rocky Mountain 4.510, West Coast 5.600, West Coast less
California 5.106.

`[VERIFIED — https://www.eia.gov/petroleum/gasdiesel/schedule.php, read 27 Sep 2026]` "The prices
are published around 10:00 a.m. Tuesday eastern time, except on government holidays, when the
data are released on Wednesday (but still represent Monday's price)." Holiday list includes
12 Oct 2026 → released 14 Oct 2026.

**Consequence:** the freshness gate fails from 29 Sep 2026 (America/New_York). With the 22 Sep
data, the last safe publish day is **Monday 28 Sep 2026**. After a refresh on 29 Sep (post
10:00 ET), the next release is expected Tue 6 Oct 2026 → last safe day Mon 5 Oct 2026 (confirm
the nextRelease on the EIA page at refresh; never estimate it in the data file).

## Research log (U.S.: gl=us, hl=en, pws=0; Browser A = "Browser 1", kalsoom profile)

Volumes: `[ESTIMATE — Keyword Surfer, US, 27 Sep 2026]`, exact string. `0` = below threshold for
that exact string.

| Query | U.S. vol | CPC | AI Overview | Page 1 (in order) |
|---|---|---|---|---|
| gas calculator for trip | 22,200 | 2.82 | – | fueleconomy.gov/trip, calculator.net fuel-cost, AAA gas cost calculator, GasBuddy trip cost, TollGuru, molinecu.org (DA 21), The Zebra, trip-tellers.com (DA 4, 9 ref domains), fuelconsumptioncalc.com (DA 9), travelmath |
| road trip gas calculator | 8,100 | 2.88 | yes | fueleconomy.gov, AAA, calculator.net, GasBuddy, TollGuru, pennyforward.com road-trip cost + splitter, The Zebra, Reddit r/YouShouldKnow, roadtrippers fuel estimator |
| how much gas will i use on a trip | 0 | – | yes | fueleconomy.gov, GasBuddy, calculator.net, Zebra, AAA, Reddit YSK, TollGuru, drivewyze, omnicalculator. PAA: "How much will gas cost for a 3,000 mile trip", "How far does $20 of gas get you" |
| how much will gas cost for a 3000 mile trip | 0 | – | yes | dollartimes.com/road-trip/3000, calculator.net, Zebra, fueleconomy.gov, AAA, calculateme.com, GasBuddy, omni, TollGuru. PAA: 3,000 / 4,000 / 2,400 miles |
| how to split gas money on a road trip | 20 | 0 | yes | **Reddit r/roadtrip, Quora, a car-dealer blog (acuraofsalem), braid.co, expensessplit.com, Facebook group, Zebra, interpersonal.stackexchange, TripAdvisor forum** — weak page 1. PAA: "How to calculate gas money for a road trip", "How much gas money should I give for a 20 minute drive" |
| gas money calculator | 1,300 | 0 | no | calculator.net, fueleconomy.gov, AAA, GasBuddy, TollGuru, Zebra, molinecu, afdc.energy.gov/calc, drivewyze, travelmath. PAA: "How do I calculate gas money", "How far will $10 in gas get me", "How much will gas cost for a 1000 mile trip" |
| how much gas money to give | 0 | – | yes | **Reddit r/NoStupidQuestions, Zebra, a blog, Quora, welltrainedmind forum, Facebook, MetaFilter "Gas money in 2024", Threads** — weak page 1. PAA: "How much gas money should I give for a 40 minute drive", "Should you give your friends gas money" |
| split gas cost calculator | 0 | – | yes | expensessplit.com, calculator.net, fueleconomy.gov, fuelconsumptioncalc, pennyforward, AAA, GasBuddy, omni carpooling, a dealer tool |
| how much gas money should i give | 140 | 0 | yes | Reddit r/NoStupidQuestions, Zebra, calculator.net, Quora, a blog, AAA, Facebook, omnicalculator, a forum — weak. PAA: "Is $40 enough for gas money", "How much gas money should I give for a 3 hour drive" |
| how much gas money to drive 4 hours | 170 | 0 | yes | Zebra, calculator.net, Reddit, fueleconomy.gov, AAA, omni, Quora, GasBuddy |
| is it cheaper to drive or fly | 720 | 0 | yes | Reddit r/roadtrip, travelmath fly-or-drive, AAA Club Alliance, Forbes (Jun 2026), Facebook, befrugal, Quora, budget.com, a credit union blog |
| fly or drive calculator | 720 | 0 | yes | befrugal, travelmath, kayak, an airport shuttle, Quora, Reddit, a credit union, NerdWallet, thorindustries |
| how to calculate gas cost for a trip | 1,600 | 3.69 | yes | calculators (calculator.net, AAA, fueleconomy.gov, GasBuddy, TollGuru, Zebra): the tool's own intent |
| how much does it cost to drive across the country | 210 | 6.33 | no | AAA, Reddit r/AskAnAmerican, fueleconomy.gov, Wyndham, Zebra, Quora, Investopedia, TollGuru, travelmath |
| does driving slower save gas | 480 | 0 | yes | Reddit ELI5, freeway.com, carparts.com, Quora, an auto-glass blog, Wired, NY DOT eco-driving, cloudtrucks |
| does driving 75 vs 65 save gas | 0 | – | yes | Reddit r/askcarguys, **afdc.energy.gov/data/10312** (DOE), Facebook, mpgforspeed.com, Quora, AAA, Bogleheads, KBB |
| uhaul gas calculator | 1,300 | 4.86 | yes | uhaul.com owns it (its own truck MPG). Not chosen: page 1 is the brand itself, trucks have no EPA rating, and October is off-season for moves. |
| thanksgiving road trip gas cost | 0 | – | yes | AAA, news. Not chosen (no measured demand). |

`[AUTOCOMPLETE — 27 Sep 2026]` "gas calculator for" → trip, road trip, uhaul, car, work commute,
round trip, rv, moving truck. "how much gas money" → to drive 4 hours, for a 6 hour drive, to drive
2 hours, for 3 hour drive, is an hour drive, should i give, to give someone. "is it cheaper to drive
or" → fly, fly to florida / new york / california / disney world, fly calculator, take the train.

`[VERIFIED — Google Trends, U.S., 5 years, read 27 Sep 2026]` "gas calculator" is seasonal: spring
and summer peaks, December lows (21–27 in late December vs 36–67 in March/June); it spiked with
prices in March 2022. The tool goes live in October: steady, then a December dip.

`[GSC — sc-domain:realcosttools.online, 3 months, read 27 Sep 2026]` No gas/trip queries yet;
nearest are commute queries ("commute cost calculator" 24 impressions, "cost of commuting per
mile" 1). Linking pages chosen from `docs/gsc-baseline-2026-09-26.md`: `/tools/commute-cost` (most
impressions) and `/tools/car-repair-vs-replace` link to the new tool; the homepage, `/tools` and
the guide lists link to everything.

**Real people.** Reddit is blocked by the Chrome extension's safety policy, so threads were read
where possible elsewhere. `[VERIFIED — https://ask.metafilter.com/380383/Gas-money-in-2024, read
27 Sep 2026]`: a driver knows only the miles; answers split between half the fuel, passengers
paying all the gas, rounding to $10–$20, and the IRS rate. Reddit and Quora titles in the SERPs
repeat the same questions (how to split, how much for N hours). None of this is quoted or used as
evidence on the pages.

**Competitors used as a visitor (27 Sep 2026).**
- AAA Gas Cost Calculator: about 150 preset cities only (no typed miles), integer MPG dropdown, no
  split. Chicago → Nashville round trip at 30 MPG: 932 mi, 31.07 gal, $148.78, priced entirely at
  the starting city's $4.7892 although Nashville showed $4.0468.
- calculator.net fuel cost: distance, efficiency, price; one-way only; no split; no source or date
  for a price.
- fueleconomy.gov trip calculator: two steps; you must pick a vehicle (year/make/model) before
  anything else; map-based route. Strong on EPA MPG, no split.
- GasBuddy: Cloudflare bot check on load; not tested (we don't bypass verification).
- pennyforward road-trip cost: MPG, distance, price, people; no round-trip toggle, no price source.
- TollGuru: map route with tolls; heavier, app-oriented.

## Page plan (U.S.) and why each page beats the current top 3

| Page | Primary keyword (U.S. vol) | Why it's more useful than the top 3 |
|---|---|---|
| `/tools/trip-gas-cost`, "Gas calculator for trips: cost and each person's share" | gas calculator for trip (22,200) | Top 3: fueleconomy.gov (vehicle first, map), calculator.net (no round trip, no split, undated price), AAA (preset cities, integer MPG, one city's price for the whole trip, no split). Ours: typed miles, round trip, decimal MPG with where-to-find help, a dated EIA price for the U.S. or 28 areas, a per-person split with and without the driver, tolls/parking, miles per $20, show-the-math, phone-first, no account. |
| `/guides/how-much-gas-money-to-give` | how much gas money should i give (140; +170 for "…to drive 4 hours") | Top 3 are a Reddit thread, a calculator page and Quora: opinions without numbers. Ours answers with a worked number, converts hours to miles, shows both splits side by side for 2–5 people, handles tolls, and explains why the IRS rate is a different question (IRS 2026 rates cited). |
| `/guides/cost-to-drive-across-the-country` | how much does it cost to drive across the country (210) | Top 3: AAA's calculator (preset cities), a Reddit thread, fueleconomy.gov's calculator. Ours: official FHWA lengths for I-80/I-40/I-10, a route × MPG gas table, the same week's regional price spread (Gulf $3.972 → West Coast $5.600), I-80 priced state by state from FHWA miles and EIA regional averages ($536.87 vs $517.94 at the U.S. average; California and Ohio at their own EIA averages), both splits, and what gas leaves out. |
| `/guides/drive-or-fly-cost` | is it cheaper to drive or fly (720) | Top 3: Reddit, travelmath's calculator, AAA Club Alliance advice. Ours gives the gas-only verdict first (one BTS average fare buys gas for about 1,840 miles each way in a 30-MPG car; two buy more than I-80 end to end), uses BTS's Q2 2026 fares (revised release dated 29 Sep 2026) against engine-computed gas for 1–5 travelers, and lists what each side leaves out, with a checklist to compare real fares. |
| `/guides/does-driving-slower-save-gas` | does driving slower save gas (480) | Top 3: Reddit ELI5, freeway.com, carparts.com: general tips. Ours puts dollars and minutes on 55/65/75 mph from DOE's model (500 miles: $11.05 more gas to save 61.5 minutes at 75 vs 65), the note that below 55 mph slower stops saving, the cost per hour saved, FuelEconomy.gov's 7–14% range for your own car, and other road-trip gas effects with sources. |

Considered and dropped: U-Haul gas (brand owns page 1; no EPA rating for trucks; off-season),
Thanksgiving gas (no measured demand), "how far will $20 of gas get me" (answered in the tool and
its FAQ instead of a thin page). Backlog `commute-cost-per-year` stays in the commute cluster.

## Numbers traced (all pinned in tests)

- Engine: `tests/trip.test.ts` (fuel formula, 3 brief scenarios, tolls, miles per $20, split
  table, round-trip doubling, 9 invalid inputs) and `tests/trip-pages.test.ts` (every guide table,
  intro/quick-answer figure and worked example; tool FAQs recomputed independently from the
  snapshot price).
- Commute/car unchanged: byte-identical outputs across 416 input combinations
  (`reports/week01/fp-before.json` vs `fp-after.json`, ignored folder) plus the golden tests.
- Sources quoted on the pages: EIA weekly gasoline (week of 21 Sep 2026: U.S. 4.478; West Coast
  5.600; California 6.003; Rocky Mountain 4.510; Midwest 4.386; East Coast 4.285; Gulf Coast
  3.972), FHWA Table 1 (I-80 2,891.59; I-40 2,552.90; I-10 2,457.62 mi; I-80 state miles), EIA's states-by-region map, BTS Q2 2026 fares ($445;
  round trip $549; one-way $312 — revised by BTS on 29 Sep 2026, see "Audit, 4 Oct 2026"), AFDC 10312 / ORNL TEDB #39 Table 4.33 (43/45/38/32 MPG at
  45/55/65/75 mph), FuelEconomy.gov driving habits (15–30%, 7–14%, roof box 10–25% at 65–75 mph,
  rear-mount 1–5% highway, 100 lb ≈ 1%, idling ¼–½ gal/h), IRS 2026 July–Dec rates (76 / 23.5 /
  14 cents). Each is on the page that quotes it and in `/sources` with checked date 27 Sep 2026 (BTS, EIA
  gasoline and FHWA: 4 Oct 2026).
- Examples labeled as examples: 60 mph average for hours → miles; 30 MPG; 120/250/600-mile trips.

## Browser checks (27 Sep 2026, local production build)

- Scenario 1: 466 mi, round trip, 30 MPG, U.S. $4.478, 3 people → "Your 932-mile round trip",
  $139.12, $46.37 each. ✔ Scenario 2: 40 mi one way, 25 MPG, 2 people, passengers only → $7.16;
  the "driver paid a share" insight shows $3.58. ✔ Scenario 3: 2,891.59 mi, 25 MPG, 2 people →
  $517.94, $258.97 each. ✔
- Chicago price option fills $4.879; a typed price is labeled as the visitor's own. Blank miles →
  "Miles, one way: Enter a number." with the error summary focused; 1 person + passengers only →
  the people message. Enter submits from a text field. Labels are bound to every input.
- 375 px: no horizontal overflow. Code splitting: `trip-calculator` chunk loads on the trip page
  and not on `/tools/commute-cost`. Console: only the guide-image 404s, before the images arrived.
- Not verifiable here: the "Your result" jump scrolling on a real phone (the built-in pane and a
  background Chrome tab don't scroll). It's the same link and auto-scroll code as the live tools
  (PROJECT_MEMORY open item 6).

## Unverified / left out

- No statistic on what people typically pay as gas money; no claim about how groups usually
  split. The MetaFilter thread informed the design only.
- The next EIA release date is always read from EIA's page, never estimated.

## Images

Owner-supplied on 27 Sep 2026 (saved as `Downloads/<slug>.webp`, 1672×941), copied unchanged to
`public/images/guides/<slug>.webp` with 480/800/1200 variants (`reports/week01/make-guide-variants.mjs`,
quality 82). Alt text and captions as in the briefs; no text or numbers in the artwork.

## Section 7G quality gate (27 Sep 2026)

- [x] More useful than the top 3 for each query: see "Page plan" above.
- [x] First paragraph answers with an honestly labeled number (examples labeled; dated sources).
- [x] Every number traces to the engine (tests/trip.test.ts, tests/trip-pages.test.ts) or a dated
      primary source on the same page; new sources are in `/sources` with checked dates.
- [x] Primary keywords unique; keyword map updated.
- [x] Built HTML of all six new URLs: title, description, canonical, robots, Open Graph, JSON-LD in
      `<head>`; all in the sitemap; guide images in the image sitemap (build crawl: 44 pages,
      0 failures).
- [x] Links work (reviewer checked 69 internal links, all 200); nothing links to a later week; no
      placeholders.
- [x] Three scenarios match by hand in the browser; edge cases; labels, aria-live status, error
      summary; 375 px without overflow; no console errors apart from image 404s before the images
      arrived.
- [x] All checks and the build pass.
- [x] Fresh-eyes review: a subagent that wrote nothing here reviewed against 7G and the top 3.
      Round 1: 18 findings (4 must-fix: drive-or-fly lead contradicted its table; I-40 called coast
      to coast; differences not matching shown figures; unsourced IRS "covers" claim). Round 2:
      all 18 resolved, 6 small new items. Round 3: all resolved, 1 wording item, fixed in
      `4da1b7d`. **Open findings: 0.** BTS (403 to curl) was verified in a browser this session.

## Audit, 4 Oct 2026 (week not yet published)

An accuracy audit re-read every primary source the week-01 pages quote (owner's request,
4 Oct 2026, U.S. date). Findings and changes:

- **BTS revised its Q2 2026 airfare release.** The 25 Sep release ("Decreased 0.02%", $436.36,
  round trip $535, one-way $307) was replaced by BTS 26-73, dated 29 Sep 2026, "Second Quarter
  2026 Average Air Fare Increased 2.0% from First Quarter 2026", after carriers re-submitted
  data: **$445, round trip $549, one-way $312**; the old URL redirects to the new one
  (`[VERIFIED — https://www.bts.gov/newsroom/second-quarter-2026-average-air-fare-increased-20-first-quarter-2026,
  read in a browser 4 Oct 2026]`). The drive-or-fly guide, its source note and the `/sources`
  entry now use the revised figures; break-even distances move from about 1,790 / 3,580 to
  about **1,840 / 3,680** miles each way (still longer than I-80 for two travelers, so the
  conclusions stand). The guide's "checked" date is 4 Oct 2026 because its three sources (BTS,
  EIA, FHWA) were re-read that day.
- **EIA weekly gasoline refreshed** with `npm run update:gas`: week of 28 Sep 2026, U.S.
  $4.465, released 29 Sep, next release **6 Oct 2026**. The guides keep their dated 21 Sep
  figures (EIA's page still shows 4.478 for that week).
- Re-verified unchanged on 4 Oct 2026: IRS mileage rates (76 / 23.5 / 14 cents, page updated
  28 Jul 2026, no 2027 rate yet), FHWA Table 1 (I-80 2,891.59, I-40 2,552.90, I-10 2,457.62),
  AFDC 10312 (43/45/38/32 MPG, last updated May 2021; the hybrid wording is DOE's own),
  FuelEconomy.gov driving habits (7%–14%, 15%–30% / 10%–40%, 10%–25%, 1%–5%, 1% per 100 lb,
  ¼–½ gallon an hour, cruise control wording), EIA diesel above regular ($6.382 vs $4.465), so the
  tool's "premium or diesel costs more" holds.
- Google U.S. page 1 re-read 4 Oct 2026 (kalsoom profile, `gl=us&hl=en&pws=0`): largely the
  same competitors as on 27 Sep; AI Overviews on all four guide queries, none on "gas calculator
  for trip". People Also Ask now includes "Is $20 a good amount for gas", "Is $40 enough for gas
  money", "Is it cheaper to fly or drive 12 hours"; the suggested additions are in
  `docs/audit-2026-10-04.md` on the week-02 branch (not made: they need the owner's yes).
- **Fresh-eyes review of the audit changes (4 Oct 2026):** an independent subagent re-read BTS (in
  a browser), EIA and FHWA, recomputed every derived figure and checked for stale values on both
  branch tips. 0 must-fix; on week 01 it found 1 should-fix (FHWA's `/sources` date and "used"
  didn't match the drive-or-fly page) and 3 nits (release-notes dates, an EIA note that could be
  read as today's price, a stale-value test that skipped source notes). All fixed. One wording
  nit ("revises the September 25 release") needed no change: the old URL redirects to BTS 26-73.
  **Open findings: 0.**
