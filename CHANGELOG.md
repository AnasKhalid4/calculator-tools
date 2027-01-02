# Changelog

Public-facing changes, newest first. Dates are U.S. (America/New_York) calendar dates.

## Rent split calculator — 2 January 2027

- Waiting fourth. Compares monthly totals for roommates by equal rent, bedroom area and take-home
  pay. Shared bills split evenly and individual charges stay with the person who owes them.

## Home EV charging guide — 31 December 2026

- Waiting behind the EV calculator. Compares 1,000 miles at home with gasoline across all
  50 states and D.C., including how the break-even home rate changes with public charging.

## IRS mileage rates — 28 December 2026

- The gas money guide explains why the 2027 IRS business rate includes more than fuel.
- The waiting mileage calculator uses [Notice 2027-2](https://www.irs.gov/pub/irs-drop/n-27-02.pdf)
  for 2027 trips and keeps the earlier rates for earlier trips.

## Runs without AI — 28 December 2026

- **Gas and electricity prices refresh by themselves** on weekdays. The pages that show them get a new date.
- Sentences that depend on a price now follow it: how far driving beats flying, the cost of a dryer load, how
  many states got cheaper electricity.
- **Calculators:** a message under a field now waits until a tap or click has ended, so it can't push the
  Calculate button away from under it.
- Finished pages can wait hidden and go live one a week by themselves, after all checks (`docs/PUBLISHING.md`).
- Internal: the weekly publish command and its workflow are gone.

## Finished, not live yet (dated when published)

- **EV charging cost calculator** (`/tools/ev-charging-cost`, number 08, Home energy): what home charging costs
  per month, per full charge and per mile at each state's electricity price, next to the same miles in a gas
  car. Public charging takes the visitor's own price. Catches MPGe, miles per kWh and dollars typed as cents.
- **Mileage reimbursement calculator** (`/tools/mileage-reimbursement`, number 07, Car & driving): work miles at
  the IRS rate for the dates driven, or at an employer's own rate, next to the gas and upkeep for those miles.
  Handles the 2027 rate, both 2026 rates, parking and tolls, and shows what counts as wages above the IRS rate.

## Clear answers — 28 December 2026

- **Calculator pages:** cost examples and common questions now come first, and every answer is open on the
  page instead of behind a click. Each answer starts with the answer. Instructions, formulas and sources
  follow.
- **Plain headings and titles** on the homepage, methodology, contact, corrections, privacy, disclaimer and
  accessibility pages.
- **Move-in guide:** opens with the amounts a landlord may collect on $2,500 rent in three cities.
- **For search engines:** the question lists, calculators and the state electricity table are described in
  structured data. Bing is told about changed pages after each release.
- Internal: `tests/clarity.test.ts`, stricter page crawl, `docs/AI-SEARCH.md`.

## Recovery release — 28 December 2026

- **25 guides are now 15.** Ten short or overlapping guides were merged into stronger ones; their old
  addresses redirect. Every guide was rewritten in plain language around a table or calculation.
- **New state data:** the electricity guide shows what a heater, a dryer and a refrigerator cost to run in
  all 50 states and D.C., with a download.
- **Fresh numbers:** October 2026 electricity prices, gas for the week of 21 December, 2027 commuter
  limits ($350) and Social Security wage base, AAA 2026 driving costs, third-quarter 2026 earnings.
- **Calculators on phones:** the main inputs come first and the result right after them. The Calculate
  button no longer moves away when a field has a mistake.
- **Who runs the site:** a new About page, and the author's name on every guide.
- **Correction:** the clothes dryer guide said gas dryers pull down EIA's 680 kWh average. That average
  covers electric dryers only.
- **Sturdier pages:** a blocked or failed script no longer blanks the page.
- Two illustrations no longer show an old year, old limits or June's fastest-rising states.
- Internal: one source list for calculators, guides keep their own; keyless monthly price refresh;
  `tests/guides.test.ts` recomputes every guide table from raw data.

## Week 02 — salary to hourly (built 27 Sep 2026; dated when published)

- **New tool: salary to hourly calculator** (`/tools/salary-to-hourly`, number 06, Work & pay).
  Pay per hour, week, two weeks, twice a month, month or year in; every other unit out, before
  tax. Weekly hours and paid weeks a year; optional federal overtime (time and a half over 40
  hours) for hourly pay; optional paid weeks off and unpaid hours for the pay per hour actually
  worked; the same pay at other weekly hours. Methodology at `/methodology/salary-to-hourly`.
- **Four guides:** how many work hours are in a year, $20 an hour a year, $60,000 a year per
  hour, and whether hourly or salary pays better (the break-even wage).
- **One pay formula everywhere:** the rent calculator's hourly income now comes from the shared
  `annualFromHourly()`; its results are byte-for-byte unchanged (1,440 input combinations
  compared), and both tools give the same monthly pay for the same wage, hours and weeks.
- **Sources:** fourteen U.S. primary sources added to `/sources` (DOL overtime, salary levels, Fact
  Sheet #17A, minimum wage, full-time employment, vacation leave; OPM 2,087-hour divisor and
  2027–2028 federal holidays; BLS average weekly hours; IRS Tax Withholding Estimator, ACA
  full-time definition, Publication 15 and two pages on the 2025–2028 overtime deduction).
- Links to the new tool and the $20 guide from the commute and rent tools, the hourly-wage rent
  guide and the salary-vs-commute guide; homepage and `/tools` copy mention pay.
- Internal: the SEO automation policy's trip and salary query patterns now hold regex word
  boundaries (they held a JSON backspace and could never match).

## Week 01 — trip gas cost (built 27 Sep 2026; dated when published)

- **New tool: trip gas cost calculator** (`/tools/trip-gas-cost`, number 05). Miles typed by the
  visitor (no route finding), round trip or one way, MPG, a dated EIA weekly gas price (U.S., 9
  regions, 9 states, 10 cities, or your own), people in the car, and whether the driver pays a
  share; tolls and parking split the same way. Methodology at `/methodology/trip-gas-cost`.
- **Four guides:** how much gas money to give, what it costs to drive across the country, whether
  it's cheaper to drive or fly, and whether driving slower saves gas.
- **One fuel formula everywhere:** the commute and car calculators now call the same
  `fuelCost()`; their results are byte-for-byte unchanged (416 input combinations compared).
- **Tools grouped by four parts of life** (Car & driving, Housing & rent, Home energy, Work & pay)
  on the homepage, `/tools`, `/guides` and `/methodology`; count-free copy on the homepage, About,
  404 and `/tools`.
- **Correction:** methodology pages printed "Checked September 5, 2026" beside every source. They
  now show each source's real checked date (for example September 26 for EIA electricity) and
  the review date from the catalog; the car methodology still reads version 1.1, reviewed
  September 8.
- Internal: `npm run update:gas` refreshes the EIA gasoline snapshot from EIA's public page; the
  freshness check and publish gate fail on EIA's next release date.

## 26 Sep 2026 — Session 0 (fixes + publishing tooling)

Pushed to production at the owner's request, merging `fix/metadata-in-head`,
`fix/eia-electricity-2026-07` and `tooling/weekly-publish`.

- **Metadata in `<head>`.** Every page now serves its title, description, canonical, robots and
  Open Graph tags in `<head>` for every visitor, including Googlebot. On 34 of 38 pages they had
  been streamed into the end of `<body>`, where Google ignores a canonical (Search Console showed
  "User-declared canonical: None"). The HTTP crawl now fails if metadata appears outside `<head>`.
- **Electricity data → July 2026.** EIA Electric Power Monthly Table 5.6.A, July 2026, released
  24 Sep 2026. The electricity calculator opens on the U.S. average of **18.31¢/kWh** (was 18.34¢,
  June 2026), so its opening example moves from $41.27 to $41.20 a month. Guides keep their own
  dated June 2026 figures.
- Internal: release-aware source freshness check, `npm run publish:week`, project docs. No other
  visible change.

## 23 Sep 2026 — `bfcf9c0`
Six guides with illustrations (transmission, engine, hourly-wage rent, gas vs electric dryer, dryer
electricity, NYC 40x); plain validation messages; compact cookie notice on phones; Calculate
button above optional sections and a "Your result" jump link; engine-computed FAQs; electricity
tool opens on the EIA U.S. rate, commute tool on no time value; unverified HUD claim removed.

## 19 Sep 2026 — `20fb15c`, `095c896`
Appliance guides separated and city move-in guides linked; car tool retargeted at "car repair
cost calculator".

## 13 Sep 2026 — `38ba573`
Three guides, responsive illustrations, branding, cookie settings and security headers.

## 8–9 Sep 2026 — `7efd8a4`, `8af9a87`, `906dd05`
Car comparison correctness, real contact details, prepared (disabled) GA4, visible card buttons,
SEO release and the first four guides.
