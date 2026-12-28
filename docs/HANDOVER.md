# Handover

Written 28 December 2026 (U.S. date). The October handover is in `docs/archive/handover-2026-10-04.md`.

## Where things stand

Google dropped most pages in late October 2026: its report showed 9 of 53 known addresses indexed on
28 December, and four of those nine were already out when checked one by one. There was no penalty and
no technical fault. The pages were read and not kept. This release is the answer to that. It went live
on 28 December 2026 (`ba02cb6`), and the live site was checked: 40 pages, all redirects, all pictures.

- **25 guides became 15.** Ten were merged into stronger ones and redirect permanently
  (`lib/merged-guides.mjs`, used by `next.config.ts`). All 15 were rewritten in plain words, each with a
  table or calculation of its own.
- **Current numbers:** electricity for October 2026, gas for the week of 21 December, 2027 commuter
  limits and Social Security wage base, 2026 AAA costs, 2026 earnings.
- **A person behind the site:** Anas Khalid's name on every guide, a real About page, and matching
  structured data. No photo yet; he needs to send one.
- **Calculators on phones:** 5 to 9 main inputs first, the result right after them, everything else below.
- **Pages survive a failed script** (`lib/page-guard.ts`): before, one blocked file could blank a page.

## Indexing requests

Requested on 28 December 2026 (Google allows about 11 a day): the guides on state electricity, pay,
drive or fly, longer commute, commuter benefits, space heaters, car repair, dryers and appliances; the
About page; the homepage.

Still to request, in this order: the electricity, trip, salary, rent, car and commute calculators, then
the guides on move-in costs, hourly-wage rent, New York, gas money, Seattle and Boston. Asking twice for
the same page doesn't help. The sitemap is healthy (last read 21 December, no errors).

## Next

Read `docs/ROADMAP.md`. In short: **no new guide or calculator until indexed pages have risen four weeks
in a row.** Until then:

1. Every Monday, write the indexed count in the roadmap's table.
2. Around 8 January, update the airline fares in the drive-or-fly guide.
3. When the IRS announces the 2027 mileage rate, update the gas money guide and `lib/sources.ts`.
4. On 25 January, run the monthly price refresh (`docs/PUBLISHING.md`).
5. In the background, build the mileage and EV charging calculators on a branch.
6. Week 4 of the recovery plan: his photo and words, links from his own profiles, the outreach list.

## Waiting for the owner

- A plain, natural photo and two or three sentences about why he built the site. The portrait on his
  portfolio is heavily stylized, so it wasn't used.
- Links to the site from his portfolio, GitHub profile and LinkedIn.

## Not re-checked on 28 December (older check dates kept on the pages)

These pages refused or failed to load that day: dol.gov (overtime, exemption and vacation pages, last
read 4 October), malegislature.gov (17 September), fhwa.dot.gov (4 October), fueleconomy.gov
(27 September). Re-read them when they load, and only then move the dates.
