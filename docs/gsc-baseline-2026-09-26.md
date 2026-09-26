# Search Console baseline — 26 September 2026

Read in Browser B (the Chrome profile that owns `sc-domain:realcosttools.online`), read-only,
on 26 Sep 2026 (U.S. date; 27 Sep in Pakistan). Nothing was requested, submitted or changed.
Search type: Web. Aggregated summary only; no raw exports are stored in Git.

**Limits.** The site is about three weeks old, so every number here is tiny and noisy. The
3-month and 28-day totals are identical (all data falls inside 28 days). With a country filter,
Search Console does not break every impression down by page: the U.S. page table below sums to
62 impressions against 344 on the U.S. scorecard, and the 7-day U.S. page table shows "No data"
against 15 impressions. Use the all-country page table to see *which pages* are in the
consideration set, and the U.S. numbers for totals and queries.

## Indexing

Page indexing report, last updated **21 Sep 2026** (before the 23 Sep release): 27 indexed,
8 not indexed.

| Status | URLs |
|---|---|
| Indexed (21 Sep report) | `/`, `/about`, `/contact`, `/tools`, all four tools, `/guides`, `/methodology`, `/sources`, all seven policy pages, `/guides/`: apartment-move-in-costs, seattle, boston, space-heater, appliance-repair-vs-replace, commuter-benefit, five-day-rto, electricity-rates-by-state-2026, salary-increase-vs-longer-commute, repair-car-or-replace |
| Indexed (URL Inspection, 26 Sep) | transmission-replacement-cost, engine-replacement-cost, gas-vs-electric-dryer-cost, clothes-dryer-electricity-cost, rent-affordability-hourly-wage, nyc-rent-affordability-40x, energyguide-appliance-cost, `/methodology/commute` |
| Discovered – currently not indexed (21 Sep) | `/methodology/car-repair-vs-replace`, `/methodology/rent-affordability`, `/methodology/appliance-electricity` (all in Request Indexing batch 2) |
| Page with redirect (expected) | `http://realcosttools.online/`, `https://www.realcosttools.online/`, `http://www.realcosttools.online/` — host variants. Do not re-validate. |

So **35 of 38** sitemap URLs are indexed as of 26 Sep. The six guides published 23 Sep were all
indexed within three days of their 23 Sep Request Indexing.

**Canonical finding.** URL Inspection of `/guides/transmission-replacement-cost` shows
"User-declared canonical: **None**" and Google-selected canonical "Inspected URL". The page does
serve a canonical tag, but in `<body>`, where Google ignores it. This matches the metadata-in-body
bug fixed on `fix/metadata-in-head` (not yet in production). Re-inspect one guide after that fix
is live; "User-declared canonical" should then show the page URL.

Sitemaps: `/sitemap.xml`, submitted 6 Sep 2026, last read **25 Sep 2026**, status Success,
**38** discovered pages.

## Performance, United States (3 months = 28 days)

2 clicks · **344 impressions** · CTR 0.6% · average position 18.0. Last 7 days: 0 clicks,
15 impressions, average position 5.2.

All countries, same period: 5 clicks · 408 impressions · CTR 1.2% · average position 17.9.

### U.S. queries (all rows shown, 0 clicks each)

| Query | Impr. | Pos. |
|---|---:|---:|
| commute cost calculator | 24 | 47.0 |
| (an India-specific commute question; anonymised location text omitted) | 10 | 52.8 |
| commuter cost calculator | 4 | 50.0 |
| cost to replace | 4 | 81.8 |
| repair or replace car calculator | 3 | 69.0 |
| commute calculator cost | 2 | 45.0 |
| how much to replace | 2 | 70.0 |
| is it worth fixing my car calculator | 2 | 71.0 |
| how much will cost to replace | 2 | 78.5 |
| "rent engine" | 1 | 7.0 |
| commuting calculator | 1 | 40.0 |
| how much does my commute cost | 1 | 49.0 |
| cost of commuting per mile | 1 | 50.0 |
| commute cost | 1 | 51.0 |
| cost to change / change cost / how much does it cost to change | 1 each | 53–67 |
| what is commuting cost | 1 | 71.0 |
| average cost of appliances per month | 1 | 73.0 |
| how much to replace a / replace cost / what is the cost to replace / how much will this cost to fix | 1 each | 74–84 |
| monthly rent calculator | 1 | 76.0 |
| calculating commute time / commute time calculator / commuting time calculator / estimate commute time | 1 each | 80–93 |
| cost tool requirements | 1 | 88.0 |
| move in cost | 1 | 88.0 |
| "electricity cost" | 1 | 110.0 |

Reading: the commute tool is in the consideration set for its own head term but on pages 5–6.
"Commute time calculator" variants appear, which the tool partly serves (it takes minutes, not a
route). "Repair or replace car calculator" and "is it worth fixing my car calculator" match the
car tool's decision intent, consistent with the 23 Sep audit.

### Pages with impressions

U.S. page table (partial, see Limits): `/tools/commute-cost` 42 (pos. 51.9),
`/tools/car-repair-vs-replace` 14 (76.8), `/guides/repair-car-or-replace` 2 (63.5), and 1 each for
the electricity tool, rent tool, `/guides/apartment-move-in-costs` and `/methodology`.

All countries (use this to pick pages that link to new ones):

| Page | Clicks | Impr. | Pos. |
|---|---:|---:|---:|
| `/` | 5 | 18 | 1.8 |
| `/about` | 1 | 14 | 7.8 |
| `/tools/commute-cost` | 0 | 208 | 19.8 |
| `/guides/electricity-rates-by-state-2026` | 0 | 50 | 4.7 |
| `/guides/salary-increase-vs-longer-commute` | 0 | 36 | 7.2 |
| `/tools/car-repair-vs-replace` | 0 | 30 | 62.8 |
| `/tools/rent-affordability-move-in` | 0 | 28 | 10.6 |
| `/guides/commuter-benefit-pretax-savings` | 0 | 18 | 6.9 |
| `/guides` | 0 | 17 | 10.5 |
| `/tools` | 0 | 16 | 6.3 |
| `/guides/seattle-apartment-move-in-costs` | 0 | 15 | 7.1 |
| `/methodology` | 0 | 12 | 12.9 |
| `/contact` | 0 | 10 | 6.0 |
| `/guides/repair-car-or-replace` | 0 | 10 | 19.4 |
| `/terms` | 0 | 9 | 5.4 |
| `/sources`, `/accessibility`, `/guides/apartment-move-in-costs` | 0 | 8 each | 4.2–15.4 |
| `/privacy`, `/corrections-policy` | 0 | 7 each | 7.0–8.1 |
| `/guides/five-day-rto-commute-cost`, `/guides/space-heater-electricity-cost`, `/disclaimer` | 0 | 6 each | 6.8–8.0 |
| `/editorial-policy`, `/guides/appliance-repair-vs-replace`, `/tools/appliance-electricity-cost` | 0 | 5 each | 6.4–18.0 |

**Best linking sources for new pages today:** `/tools/commute-cost` (by far the most
impressions), `/guides/electricity-rates-by-state-2026`, `/guides/salary-increase-vs-longer-commute`,
the rent tool, and the car tool. For the week 01 trip gas tool, the commute tool and the salary
and five-day RTO guides are the natural contextual links.

## Re-check

Re-read at the day-60 review (mid-November 2026) with the same filters, and re-inspect one guide
after the head-metadata fix is live.
