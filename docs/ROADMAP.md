# Plan for new tools and guides

Written 28 December 2026. **This replaces every older publishing plan**, including "one tool a week"
and "one guide a day" in older notes and in `docs/SESSION-PROMPT.md`.

## The rule: nothing new until Google trusts the site again

Google dropped most of our pages in late October 2026. It read them and chose not to keep them. More
pages now would make that worse.

- **No new guide or calculator goes live** until the number of indexed pages in Search Console has
  gone up **four weeks in a row**.
- After that, **one new page a week at most**.
- If the number falls two weeks in a row, stop and fix the existing pages first.
- Improving an existing page is always allowed, and always comes before a new one.

Write the number down every Monday (Search Console → Indexing → Pages):

| Date | Indexed | Not indexed | Note |
|---|---:|---:|---|
| 28 Dec 2026 | 9 | 44 | Before this release. The report runs behind: checked one by one, four of the nine (About and three guides) were already out, so the real start is 5 or fewer |
| 4 Jan 2027 | | | |
| 11 Jan 2027 | | | |
| 18 Jan 2027 | | | |
| 25 Jan 2027 | | | |
| 1 Feb 2027 | | | Earliest possible date for the first new page |

## What gets published, in order

The dates are the best case. If the rule above isn't met, everything moves back; the order stays.

| Order | Page | Best case | Why it is here |
|---|---|---|---|
| 1 | Calculator: mileage reimbursement | 1 Feb 2027 | Tax season, and the new IRS rate for 2027 |
| 2 | Calculator: EV charging cost | 8 Feb | Uses electricity prices we already keep for every state |
| 3 | Guide: what it costs to charge an EV at home, in every state | 15 Feb | A 51-row table others can link to |
| 4 | Calculator: rent split | 22 Feb | Roommates plan summer moves in spring |
| 5 | Guide: average utility bill for a 1- or 2-bedroom apartment | 1 Mar | Goes with rent split |
| 6 | Guide: what an air conditioner costs to run, in every state | 15 Mar to 15 Apr | People look for it as it gets warm |
| 7 | Calculator: prorated rent | after 6 | Simple, exact question; the math is already built |
| 8 | Guide: security deposit limits in every state | when all 51 laws are read | The most useful page we could make, and the slowest |
| 9 | Calculator: 3x rent income check | after 8 | Goes with the 40x and hourly-wage guides |
| 10 | Calculator: car affordability | after 9 | Banks and car sites own this search; do it last |
| 11 | Guide: heat pump or gas furnace, which costs less in your state | September 2027 | We hold both prices for every state; ready before winter |

Calculators can be built on a branch while we wait. They don't go live early. The first two are built and
waiting; the steps to publish them are in `docs/HANDOVER.md`.

## The calculators

The first two columns are read by `npm run publish:week -- status`; keep the format. Numbers follow
launch order, so 07 to 12 changed with the new order.

| Week | Tool | Address | What it answers that others don't | Data | Watch out for |
|---|---|---|---|---|---|
| 01 | Trip gas cost | `/tools/trip-gas-cost` | live since 4 Oct 2026 | EIA gasoline, weekly | |
| 02 | Salary ↔ hourly | `/tools/salary-to-hourly` | live since 4 Oct 2026 | none that changes often | |
| 03 | Mileage reimbursement (number 07) | `/tools/mileage-reimbursement` | Does your employer's rate cover what the drive really costs you? Shows the payment, the gas and the wear side by side | IRS mileage rate (yearly), EIA gas, AAA upkeep | **Built 28 Dec 2026, not live:** branch `content/week-03-mileage-reimbursement`. Add the IRS rate for 2027 before publishing; on 28 Dec the IRS hadn't published it. The IRS rate is a tax figure, not your cost; the page says so |
| 04 | EV charging cost (08) | `/tools/ev-charging-cost` | Cost per charge, per month and per 1,000 miles at your state's price, next to a gas car | EIA electricity (monthly), EIA gas, FuelEconomy.gov kWh per 100 miles | **Built 28 Dec 2026, not live:** branch `content/week-04-ev-charging-cost`, on top of week 03. Public fast charging has no official average price, so people type theirs |
| 05 | Rent split (09) | `/tools/rent-split` | Fair shares by room size, income or equally, with utilities, so roommates can agree on one | none needed | Show the methods side by side; don't call one "fairest" |
| 06 | Prorated rent (10) | `/tools/prorated-rent` | Both common methods for the same date, and which one your lease means | none | Reuse `proratedRent()` so it always matches the rent calculator |
| 07 | 3x rent income check (11) | `/tools/rent-income-requirement` | The rent you'd pass at and the rent you can live with | HUD burden definitions, New York HCR rule | Income tests are landlord policy, not law. No guarantor rules without an official source |
| 08 | Car affordability (12) | `/tools/car-affordability` | The whole monthly cost, not only the loan payment | AAA costs, a dated official loan rate | Needs its own loan tests |

## The guides

A guide is worth writing only if all five are true:

1. People in the U.S. really search for it (Search Console, People also ask, autocomplete).
2. We have a table, a number or a calculation that the pages on page one don't.
3. It doesn't repeat one of our 15 guides or belong inside one of them.
4. Every fact has an official source we have opened ourselves.
5. It has a finished picture.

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
5. Make the picture: realistic, 16:9, a U.S. setting, warm light, wood, cream and deep green. No text,
   numbers, logos or readable screens, and nobody recognizable. 1672 × 941 WebP under 160 KB, plus
   480, 800 and 1200 pixel copies. Caption it as an illustration.
6. Run every check, read it once on a phone, publish it, then request indexing for that one address.
7. Link to it from two or three existing guides where a reader would want it.

## Keeping the numbers current

Do this once a month, right after EIA's electricity release, and before any other publish:

```bash
npm run update:gas
npm run update:electricity
npm test
```

Neither needs a key. The guides and calculators read those files, so no page needs editing. If a test
named "wording" fails, a sentence is no longer true at the new price: rewrite the sentence, not the test.

| What changes | Next date | Where it's used |
|---|---|---|
| IRS mileage rate for 2027 | any day; not announced on 28 Dec 2026 | gas money guide, commute and trip calculators |
| EIA gas price | every Tuesday (next: 29 Dec 2026) | trip calculator, driving guides, commute guide |
| Airline fares (BTS), third quarter 2026 | about 8 Jan 2027 | drive-or-fly guide |
| EIA electricity prices | 25 Jan 2027, then monthly | electricity calculator, all four energy guides |
| BLS earnings, fourth quarter 2026 | January 2027 (check the BLS calendar) | pay guide |
| EIA household survey, 2024 results | spring 2027 | dryer and appliance guides |
| Seattle's new rental fee law | 1 July 2027 | Seattle guide |
| Federal hotel rate (GSA) and AAA driving costs | autumn 2027 | drive-or-fly, commute, gas money, car guides |
| Commuter benefit limit for 2028 | October to November 2027 | commuter benefit guide |
| Overtime tax deduction ends | after tax year 2028 | pay guide |

## Being recommended by ChatGPT, Claude and other AI assistants

Anas's goal (28 December 2026): when someone asks an AI assistant for this kind of calculation, it should
recommend us. How each one picks its sources, the writing rules every page follows, and the monthly check
are in `docs/AI-SEARCH.md`. Three things to remember:

- Google's AI answers use Google's own index, so getting pages indexed again comes first there too.
- ChatGPT, Claude, Copilot and Perplexity have their own ways in. They can already read the site.
- Nobody can promise the top place. OpenAI says so itself.

## Also next (week 4 of the recovery plan)

- A real photo of Anas and two or three sentences in his own words for the About page.
- Links to the site from his portfolio, GitHub profile and LinkedIn.
- A list of 20 places that could link to the state electricity table, with a short personal message for
  each. He sends them himself, one at a time. No paid links and no mass email.
- Bing Webmaster Tools (`docs/AI-SEARCH.md`).
