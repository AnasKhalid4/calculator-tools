# Handover

Updated 29 December 2026 (Pakistan). The October handover is in `docs/archive/handover-2026-10-04.md`.

## Do this first: 12 pages to submit to Google (from 29 December 2026)

Anas asked for this on 28 December. Search Console accepted 11 pages that day and then hit its daily
limit. **At 6:45 p.m. Pakistan time on 29 December, the one-time ChatGPT task “RealCostTools Google
indexing” will ask him, “Twelve pages still have to be submitted to Google. Shall I do it now?”**
Wait for his yes. No other AI has a reminder set. Leave this to that task and its follow-up if needed.

1. Open Google Search Console in his Chrome, property `realcosttools.online` (`sc-domain:realcosttools.online`).
2. Paste one address from the list into the box at the top ("Inspect any URL") and press Enter.
3. Wait for the result, click **Request indexing**, and wait until it says the request was added.
4. Go on in this order. Stop when Google says the quota is exceeded, and finish the next day.
5. Change nothing else in Search Console. Tick only confirmed requests, run the checks, commit and tell
   him which requests were accepted. A request can be accepted before the page is indexed.

If his signed-in browser is unavailable, give him these steps and the remaining addresses in order.
Wait for him to confirm which requests Google accepted before ticking those boxes.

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
no errors).

The assistant made and checked the five guide pictures on 29 December. The WebP files are in
`public/images/guides/`. See `docs/picture-prompts.md` for the filenames and alt text.

## Decisions of 28 December 2026

- **Bing Webmaster Tools is set up.** Anas did it. Don't list it or ask about it again.
- **His photo, a story about why he built the site, and links from LinkedIn, GitHub or his portfolio are
  not part of the plan.** He asked to take them out. Never list them or ask for them again.
- **His AI plan ends about 17 January 2027.** Everything that needs AI is finished by 16 January. From then
  on GitHub does the regular work (`docs/PUBLISHING.md`).

## What runs by itself since 28 December

GitHub checks the price sources daily. A Monday email asks Anas for one number. At most one finished page
a week can go live once the rule is met. The whole thing is explained in `docs/PUBLISHING.md`, which is written for him too.

Tested for real on 28 December: GitHub fetched both EIA prices and passed every check with them (rehearsal),
sent the Monday message (issue #1, closed since), read his `pause` and `resume` within a minute, pushed both
to `main` under his name, and Vercel put them live.

**Look at these first runs and fix what doesn't work:**

- [x] Gas refresh checked 31 December. The original job predated the release. Commit 965dc65
      applied the Dec 28 price separately. [Scheduled run 52855831995](https://github.com/AnasKhalid4/calculator-tools/actions/runs/52855831995)
      on c754c62 verified all four sources with no change. Live trip prices matched EIA.
      The first automatic publication of a new price still needs a new release (next due Jan 5).
- [ ] Mon 4 January, 04:43 UTC: the first Monday email, and what happens after he replies.
- [ ] Mon 25 January, about 17:17 UTC: the first automatic electricity refresh (November 2026). No AI is
      there any more, so rehearse it on 14 January.

The repository's Actions page shows them. For another rehearsal, push to the branch `rehearsal/jobs` again.

Finished branches still on GitHub, because the session wasn't allowed to delete branches: `automation-test/*`,
`rehearsal/jobs`, `content/week-03-*`, `content/week-04-*` and `fix/*`. Everything in them is in `main`.

## Where things stand

Google dropped most pages in late October 2026: its report showed 9 of 53 known addresses indexed on
28 December, and four of those nine were already out when checked one by one. There was no penalty and
no technical fault. The pages were read and not kept. Three releases on 28 December are the answer to that:

1. **Recovery** (`ba02cb6`): 25 guides became 15, rewritten in plain words, each with a table of its own;
   ten old addresses redirect (`lib/merged-guides.mjs`). Current prices and 2027 figures. His name on every
   guide. Calculators that show the result right after a few inputs on a phone. Pages that survive a failed
   script (`lib/page-guard.ts`).
2. **Clear answers** (`75d13a4`): examples and answers first, nothing hidden behind a click, plain headings,
   Bing told about changes (`docs/AI-SEARCH.md`).
3. **Runs without AI:** sentences and tests follow the prices, finished pages wait hidden in the main code,
   and GitHub does the regular work.

40 pages are live. Three calculators and one guide are waiting (`npm run waiting` shows the list).
Mileage reimbursement includes the 2027 rates from IRS Notice 2027-2. Both it and EV charging cost
remain subject to the publishing rule and fresh prices.

On Jan 2 the [scheduled check](https://github.com/AnasKhalid4/calculator-tools/actions/runs/53211295789)
verified unchanged EIA prices. [Warning #2](https://github.com/AnasKhalid4/calculator-tools/issues/2)
is valid. Notice 2027-2 still matches all saved rates, but the IRS history table still ends in
2026. Keep the mileage source check in place and let GitHub retry.

## Next

The ChatGPT task “RealCostTools daily work” runs at 6:45 p.m. Pakistan time from 30 December through
16 January 2027. Follow the **build calendar** in `docs/ROADMAP.md`, at most one new page a day.
If indexing awaits Anas or Google's quota, leave it open and continue the independent work due that day.
Tick only completed work, check it before pushing and report in at most five short lines.

## Not re-checked on 28 December (older check dates kept on the pages)

These pages refused or failed to load that day: dol.gov (overtime, exemption and vacation pages, last
read 4 October), malegislature.gov (17 September), fhwa.dot.gov (4 October), fueleconomy.gov
(27 September). Re-read them when they load, and only then move the dates.
