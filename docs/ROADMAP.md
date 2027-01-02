# Plan for new tools and guides

Updated 29 December 2026 (Pakistan). **This replaces every older publishing plan.**

## The rule: nothing new until Google trusts the site again

Google dropped most of our pages in late October 2026. It read them and chose not to keep them. More
pages now would make that worse.

- **No new guide or calculator goes live** until the number of indexed pages in Search Console has gone up
  **four weeks in a row**. A second way was added on 28 December: **four weeks without a fall, once at
  least half of our pages are in Google.** Without it, a good number that stops growing would block new
  pages for ever.
- After that, **one new page a week at most**.
- If the number falls two weeks in a row, new pages stop and the rule starts again.
- Improving an existing page is always allowed, and always comes before a new one.

GitHub keeps to this rule by itself (`docs/PUBLISHING.md`). The weekly numbers are in
`data/index-history.json`. The first one, for 28 December, is 5: the report said 9, but four of those were
already out when checked one by one. The earliest possible date for the first new page is 25 January 2027.

## Two times: before and after 17 January 2027

Anas's AI plan ends about 17 January 2027 (his message of 28 December: 20 days left). So:

- **Until 16 January** AI builds everything that needs AI: the pages below, checked and waiting.
- **After that** GitHub refreshes the prices, asks him for the Monday number, publishes the waiting pages
  one a week and reminds him of yearly changes. Nothing in that needs AI.

## Build calendar

Dates are Pakistan dates. If a day is missed, everything after it moves by a day; 16 January is spare.

| Day | Work | Done |
|---|---|---|
| Tue 29 Dec | Complete the 12 indexing requests with Anas (`docs/HANDOVER.md`). The assistant finished all five guide pictures. | |
| Wed 30 Dec | Check the first automatic gas refresh. List 20 places that could link to the state electricity table, with a personal message for each | Done — the new scheduled refresh is still due later today; the live site was independently checked against the Dec. 28 EIA release, and 20 verified outreach drafts were prepared and saved privately. |
| Thu 31 Dec | Guide 3: charging an EV at home, in every state | Done — 51 places, waiting behind the EV calculator. |
| Fri 1 Jan | Calculator 4: rent split | Done on 2 Jan after the missed day. Waiting fourth. |
| Sat 2 Jan | Guide 5: average utility bill for a 1- or 2-bedroom apartment | |
| Sun 3 Jan | Guide 6: what an air conditioner costs to run, in every state | |
| Mon 4 Jan | See that the first Monday email and his reply work. The ten AI questions (`docs/AI-SEARCH.md`). Calculator 7: prorated rent | |
| Tue 5 to Thu 7 Jan | Guide 8: security deposit limits, 17 laws a day | |
| Fri 8 Jan | Calculator 9: 3x rent income check. New airline fares, if they are out | |
| Sat 9 Jan | Calculator 10: car affordability | |
| Sun 10 Jan | Guide 11: heat pump or gas furnace, by state | |
| Mon 11 Jan | Second Monday email. Look at Search Console with him: which pages came back and which didn't; improve the weakest | |
| Tue 12 and Wed 13 Jan | Read every waiting page again with fresh eyes: facts, sources, phone view | |
| Thu 14 Jan | Rehearse all jobs on GitHub. Put the yearly figures into one file that is easy to change | |
| Fri 15 Jan | Go through `docs/PUBLISHING.md` with Anas and answer his last questions | |
| Sat 16 Jan | Spare day | |

The 2027 rates are in `data/irs-mileage-rates.json`. Check the IRS once per session for any revision.
Keep the calculator on the waiting list until the publishing rule is met.

## What goes live, in order

One a week once the rule is met. The order is the order in `data/waiting-pages.json`.

| Order | Page | State | Why it is here |
|---|---|---|---|
| 1 | Calculator: mileage reimbursement | Finished with 2027 rates, waiting | Tax season, and the new IRS rate |
| 2 | Calculator: EV charging cost | Finished | Uses electricity prices we already keep for every state |
| 3 | Guide: what it costs to charge an EV at home, in every state | Finished, waiting | A 51-row table others can link to |
| 4 | Calculator: rent split | Finished 2 Jan, waiting | Roommates plan summer moves in spring |
| 5 | Guide: average utility bill for a 1- or 2-bedroom apartment | 2 Jan | Goes with rent split |
| 6 | Guide: what an air conditioner costs to run, in every state | 3 Jan | People look for it from March on |
| 7 | Calculator: prorated rent | 4 Jan | Simple, exact question; the math is already built |
| 8 | Guide: security deposit limits in every state | 5 to 7 Jan | The most useful page we could make, and the slowest |
| 9 | Calculator: 3x rent income check | 8 Jan | Goes with the 40x and hourly-wage guides |
| 10 | Calculator: car affordability | 9 Jan | Banks and car sites own this search; do it last |
| 11 | Guide: heat pump or gas furnace, which costs less in your state | 10 Jan | We hold both prices for every state |

### Rent split evidence, 2 January 2027

- [AUTOCOMPLETE] Google (US, English) suggested “how to split rent by income” and “how to split rent
  by square footage calculator”. [SEARCH] [Roommates ask about unequal bedrooms](https://www.reddit.com/r/roommates/comments/1y8zknd/).
  These are questions, not volume estimates or rankings.
- [Splitwise](https://www.splitwise.com/calculators/rent/) considers amenities.
  [Splitwiser](https://www.joinsplitwiser.com/rent-split-calculator) offers the three methods.
  Our comparison holds shared utilities and personal charges fixed, shows the change for each
  person and illustrates how choosing individual minimums would underpay the bill.
  The existing rent calculator answers a different question about affordability and upfront cash.
- [VERIFIED] [Winthrop’s template](https://www.winthrop.edu/uploadedFiles/off-campus-transition/roommate-agreement-template.pdf)
  separates rent and utilities. Our examples use hypothetical inputs and tested arithmetic.
  No price feed or release dependency. Review by year-end if still waiting.

### Calendar adjustment, 2 January

Keep the planned dates above as the record. Build apartment utilities on Jan 3, AC on Jan 4,
proration on Jan 5, and finish the deposit guide on Jan 8 after checking the 51 laws Jan 5–7.
Then build the income test Jan 9, car affordability Jan 10 and heating Jan 11. One page per day
at most. Keep Jan 4 and 11 Monday work, Jan 4 AI checks, Jan 8 fares and Jan 12–16 milestones
on their original dates.

### EV guide evidence, 31 December 2026

- [AUTOCOMPLETE] Google suggestions (en, US) for “how much does it cost to charge an EV at home”
  included per month, overnight, California and versus a station. [SEARCH] [Drivers ask about
  public charging](https://www.reddit.com/r/electricvehicles/comments/1tk19au/).
  No search volume or Google position inferred.
- [Solar.com](https://www.solar.com/learn/cost-to-charge-an-electric-car/) covers state costs.
  [Wattsworthit](https://wattsworthit.com/ev-vs-gas-cost/) also shows all-home break-even rates.
  Our question is how much a driver can pay at home if half the energy comes from a station.
  Keep personal inputs in the EV calculator and general appliance costs in the electricity guide.
- [VERIFIED] EIA prices and geography, EPA charging losses, Massachusetts bill, DOE, Electrify
  America and RECS sources are linked in the guide. FuelEconomy.gov returned 503, so we use
  illustrative vehicles and EPA directly. Recheck before the June 21 survey review if still waiting.

## Six months of possible topics

Anas confirmed daily source checks and weekly publishing on 29 December. The 11 pages above are the build
plan. [The 2027 research list](RESEARCH-2027.md) holds 15 more questions to investigate. None of them
is a completed page or an instruction to change the calendar. Keep the existing recovery rule, review
days and January deadline. A week can pass without a new page.

## The calculators

Each keeps its number for good. 01 to 06 are live.

| No. | Tool | Address | What it answers that others don't | Data | Watch out for |
|---|---|---|---|---|---|
| 07 | Mileage reimbursement | `/tools/mileage-reimbursement` | Does your employer's rate cover what the drive really costs you? Shows the payment, the gas and the wear side by side | IRS mileage rate (yearly), EIA gas, AAA upkeep | Use the rate for the date driven. Keep the IRS tax figure separate from the driver's costs. |
| 08 | EV charging cost | `/tools/ev-charging-cost` | Cost per charge, per month and per 1,000 miles at your state's price, next to a gas car | EIA electricity (monthly), EIA gas, EPA kWh per 100 miles | Public fast charging has no official average price, so people type theirs |
| 09 | Rent split | `/tools/rent-split` | Fair shares by room size, income or equally, with utilities, so roommates can agree on one | none needed | Show the methods side by side; don't call one "fairest" |
| 10 | Prorated rent | `/tools/prorated-rent` | Both common methods for the same date, and which one your lease means | none | Reuse `proratedRent()` so it always matches the rent calculator |
| 11 | 3x rent income check | `/tools/rent-income-requirement` | The rent you'd pass at and the rent you can live with | HUD burden definitions, New York HCR rule | Income tests are landlord policy, not law. No guarantor rules without an official source |
| 12 | Car affordability | `/tools/car-affordability` | The whole monthly cost, not only the loan payment | AAA costs, a dated official loan rate | Needs its own loan tests |

## The guides

A guide is worth writing only if all five are true:

1. People in the U.S. really search for it (Search Console, People also ask, autocomplete).
2. We have a table, a number or a calculation that the pages on page one don't.
3. It doesn't repeat one of our 15 guides or belong inside one of them.
4. Every fact has an official source we have opened ourselves.
5. It has a picture.

| Guide | What only we would have | Sources to open | Picture |
|---|---|---|---|
| Cost to charge an EV at home, in every state | Cost per 1,000 miles in 51 places, next to a gas car at that region's price | EIA Table 5.6.A, EIA gasoline, FuelEconomy.gov, EIA household survey (2,363 kWh a year at home) | An electric car plugged into a wall charger in a home garage, evening light |
| Average utility bill, 1- or 2-bedroom apartment | EIA's survey use for apartments, priced at today's rates in every state | EIA household survey (the 2024 results are due in spring 2027: use them if they're out), EIA prices | A small apartment kitchen, a bill and a phone on the counter, nothing readable |
| Air conditioner running cost, in every state | Window, portable and central units, priced for 51 places | ENERGY STAR model lists, EIA prices, EIA household survey | A window unit in a bright room, curtains moving |
| Security deposit limits in every state | One table: the limit, the deadline to return it, the law and the day we read it | 51 state laws, each opened on the state's own site | Keys and a deposit receipt beside a lease on a table |
| Heat pump or gas furnace, by state | Cost of the same heat from each, in 51 places | EIA electricity and gas prices, DOE test procedures | A heat pump outside a house in light snow |

**Not planning:** a page on yearly commute cost (the longer-commute guide covers it), separate pages for
electric blankets and hot tubs (add them to the appliance guide), more city move-in guides until Boston
and Seattle bring visitors, and more "$X an hour" pages (the pay guide has them all).

## How each new page is made

1. Read page one of Google for the question and write down what's missing there.
2. Collect the data and open every source. Save the date.
3. Build the table or calculation first, with tests that check it by hand arithmetic.
4. Write the page: the answer in the first two sentences, the table next, then how to use it. Follow the
   ten rules in `docs/AI-SEARCH.md`.
5. Use facts that hold for months. A page may wait until April 2027, so write its last safe day into
   `publishBy`, and let gas and electricity sentences follow the price files.
6. The picture: realistic, 16:9, a U.S. setting, warm light, wood, cream and deep green. No text,
   numbers, logos or readable screens, and nobody recognizable. 1672 × 941 WebP under 160 KB, plus
   480, 800 and 1200 pixel copies. The assistant creates it with the image tool using
   `docs/picture-prompts.md`. Inspect it closely and regenerate if any text or odd details appear.
   Use the checked files when ready. Caption each as an illustration.
7. Put it on the waiting list and run the checks (`docs/PUBLISHING.md`, "Adding a finished page").
8. Link to it from two or three existing pages where a reader would want it. The links stay hidden until
   it is live.

## Keeping the numbers current

GitHub checks gasoline, electricity, annual natural gas and IRS mileage data every day. It updates
gasoline and electricity automatically. See `docs/PUBLISHING.md` for the review rules.
GitHub sends reminders on the dates in `data/reminders.json`.

| What changes | When | Who |
|---|---|---|
| IRS mileage rate for 2027 | [IRS Notice 2027-2](https://www.irs.gov/pub/irs-drop/n-27-02.pdf), effective 1 January 2027 | Added and checked on 28 December 2026 (U.S.) |
| Airline fares (BTS), third quarter 2026 | about 8 Jan 2027 | AI |
| Seattle's new rental fee law, EIA household survey 2024 | reminder on 21 June 2027 | Anas with any AI assistant |
| The domain name: it runs out on 6 September 2027 | reminder on 2 August 2027 | Anas, at Namecheap |
| Commuter benefit, Social Security and tax figures for 2028, AAA, GSA, BTS, BLS | reminder on 15 November 2027 | One month of an AI plan is the easy way |
| IRS mileage rate for 2028 | reminder on 20 December 2027 | Anas with any AI assistant |

## Being recommended by ChatGPT, Claude and other AI assistants

Anas's goal (28 December 2026): when someone asks an AI assistant for this kind of calculation, it should
recommend us. How each one picks its sources, the writing rules every page follows, and the monthly check
are in `docs/AI-SEARCH.md`. Three things to remember:

- Google's AI answers use Google's own index, so getting pages indexed again comes first there too.
- ChatGPT, Claude, Copilot and Perplexity have their own ways in. They can already read the site.
- Nobody can promise the top place. OpenAI says so itself.

## Also planned

A list of 20 places that could link to the state electricity table, with a short personal message for each
(30 December). Anas sends them himself, one at a time. No paid links and no mass email.
