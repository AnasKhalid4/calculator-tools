# Handover

Written 28 December 2026 (U.S. date). The October handover is in `docs/archive/handover-2026-10-04.md`.

## Do this first: 12 pages to submit to Google (from 29 December 2026)

Anas asked for this on 28 December. Search Console accepted 11 pages that day and then hit its daily
limit. **If any box below is empty, ask him: "Twelve pages still have to be submitted to Google. Shall I
do it now?" When he says yes, do it.**

1. Open Google Search Console in his Chrome, property `realcosttools.online` (`sc-domain:realcosttools.online`).
2. Paste one address from the list into the box at the top ("Inspect any URL") and press Enter.
3. Wait for the result, click **Request indexing**, and wait until it says the request was added.
4. Go on in this order. Stop when Google says the quota is exceeded, and finish the next day.
5. Change nothing else in Search Console. Tick the boxes here, commit, and tell him which were accepted.

If you can't use his Chrome, give him these steps and the list; it takes him about 15 minutes.

- [ ] https://realcosttools.online/tools/appliance-electricity-cost
- [ ] https://realcosttools.online/tools/trip-gas-cost
- [ ] https://realcosttools.online/tools/salary-to-hourly
- [ ] https://realcosttools.online/tools/rent-affordability-move-in
- [ ] https://realcosttools.online/tools/car-repair-vs-replace
- [ ] https://realcosttools.online/tools/commute-cost
- [ ] https://realcosttools.online/guides/apartment-move-in-costs
- [ ] https://realcosttools.online/guides/rent-affordability-hourly-wage
- [ ] https://realcosttools.online/guides/nyc-rent-affordability-40x
- [ ] https://realcosttools.online/guides/how-much-gas-money-to-give
- [ ] https://realcosttools.online/guides/seattle-apartment-move-in-costs
- [ ] https://realcosttools.online/guides/boston-apartment-move-in-costs

Already accepted on 28 December, so don't send them again: the guides on state electricity, pay, drive or
fly, longer commute, commuter benefits, space heaters, car repair, dryers and appliances; the About page;
the homepage. Asking twice for the same page doesn't help. The sitemap is healthy (last read 21 December,
no errors). A Claude reminder for the same job is set for 29 December, 18:45 Pakistan time.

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

A second release the same day made the pages easier for people and AI assistants to quote
(`docs/AI-SEARCH.md`): calculator pages show examples and answers first, every answer is open on the page,
vague headings and titles are gone, and Bing is told about changed pages automatically.

## Next

Read `docs/ROADMAP.md`. In short: **no new guide or calculator until indexed pages have risen four weeks
in a row.** Until then:

1. Every Monday, write the indexed count in the roadmap's table.
2. Around 8 January, update the airline fares in the drive-or-fly guide.
3. When the IRS announces the 2027 mileage rate, update the gas money guide and `lib/sources.ts`.
4. On 25 January, run the monthly price refresh (`docs/PUBLISHING.md`).
5. On the first Monday of each month, run the AI check in `docs/AI-SEARCH.md` with him.
6. When the rule in the roadmap is met, publish the two calculators below, one a week.
7. Week 4 of the recovery plan: his photo and words, links from his own profiles, the outreach list.

## Two calculators are built and waiting (not live)

| Branch | Page | Before it goes live |
|---|---|---|
| `content/week-03-mileage-reimbursement` | `/tools/mileage-reimbursement` | Add the IRS rate for 2027 |
| `content/week-04-ev-charging-cost` | `/tools/ev-charging-cost` (contains week 03) | At least a week after mileage |

To publish one, once indexed pages have risen four weeks in a row and Anas says yes:

1. Switch to the branch and merge `main` into it.
2. Refresh the prices: `npm run update:gas`, and `npm run update:electricity` if a new month is out.
3. Mileage only: put the 2027 rate first in `data/irs-mileage-rates.json` and change `sourcePeriod`,
   `retrievedAt`, `validThrough` and `newRateFrom`. The tests then name the texts that still say 2026
   (`tests/mileage.test.ts`, `data/seo-automation-policy.json`, `irsMileage` in `lib/sources.ts`).
   `npm run check:sources` fails from 1 January until this is done, on purpose.
4. Set the day's date for the pages listed in `docs/releases/week-03.json` or `week-04.json` in
   `data/public-pages.json`.
5. Run every check, look at the page on a phone, then merge into `main` and push.
6. Request indexing for the one new address.

## Waiting for the owner

- A plain, natural photo and two or three sentences about why he built the site. The portrait on his
  portfolio is heavily stylized, so it wasn't used.
- Links to the site from his portfolio, GitHub profile and LinkedIn.
- Bing Webmaster Tools: he signs in and imports the site from Search Console (steps in
  `docs/AI-SEARCH.md`). It shows which pages Copilot quotes.

## Not re-checked on 28 December (older check dates kept on the pages)

These pages refused or failed to load that day: dol.gov (overtime, exemption and vacation pages, last
read 4 October), malegislature.gov (17 September), fhwa.dot.gov (4 October), fueleconomy.gov
(27 September). Re-read them when they load, and only then move the dates.
