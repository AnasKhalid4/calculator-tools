# Changelog

Public-facing changes, newest first. Dates are U.S. (America/New_York) calendar dates.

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
