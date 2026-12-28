# Week 02 — Salary ↔ hourly calculator: release notes and research

Branch `content/week-02-salary-to-hourly` (from `content/week-01-trip-gas-cost` at `8de0e40`;
week 01 is not published yet — no `published/week-01` tag on 27 Sep 2026). Session started
27 Sep 2026 (U.S. date). Research is saved here as it happens.

## Tool Design Brief

**The decision.** Someone holding a number in one pay unit needs it in another to decide:
*is this offer or schedule worth it, and what does it really pay per hour or per year?*
Real situations:

- A job seeker weighing salaried against hourly IT jobs, warned by family that salaried jobs can
  mean 60-hour weeks with no overtime (`[VERIFIED — https://ask.metafilter.com/306969/The-Pros-and-Cons-of-Hourly-vs-Salary-jobs-Which-one-is-better,
  posted 14 Mar 2017, read 27 Sep 2026]`).
- Someone leaving a salaried job for an hourly one (`[SEARCH]` Reddit "Leaving a 60k salary for an
  18 dollar an hour job" on page 1 for "60000 a year is how much an hour") and salaried people
  working out a daily or hourly rate (`[SEARCH]` Reddit "Figuring out daily or hourly rate for
  salaried role", page 1 for "does 2080 hours include holidays").
- An hourly worker asking what a wage is per year, per paycheck and part time (`[SEARCH]` "20 an
  hour is how much a year" 22,200/mo; people also search "…32 hours a week", "…part time",
  "…bi-weekly").

**Inputs people have / don't have.**
- Have: the pay amount and its unit (hour, week, two weeks, twice a month, month, year) and the
  hours they're scheduled or actually work. Often not thought about: paid weeks a year (52 only
  if paid through holidays and vacation), paid weeks off (they raise the pay per hour actually
  worked), unpaid time the job takes (unpaid overtime, the commute). Help text says where each
  comes from (offer letter, pay stub, schedule).
- No sourced "average" default is needed: the tool opens on a labeled example ($20 an hour,
  40 hours, 52 weeks). So **the tool uses no time-sensitive data source**, and nothing in week 02
  can block a publish. Two dated citations sit in the guides (see "Data").

**The answer.** Headline in words: "$20.00 an hour: $41,600.00 a year before tax" or "$60,000 a
year: $25.64 an hour before tax". Then per year, month, two-week paycheck, week and hour, paid
hours a year, "Show the math", assumptions and limits. The comparison that settles it: a table of
the same pay at other weekly hours, plus "per hour you actually work" when paid time off or
unpaid hours are entered, and what the standard 2,080-hour year would say.

**Our angle (what competitors miss, from the visits below).**
1. Paid weeks vs. worked weeks, kept apart: calculator.net subtracts "paid" vacation days from
   pay; thecalculatorsite divides a salary by worked weeks for its weekly figure; Omni fixes
   52 weeks.
2. Federal overtime (time and a half over 40 hours in a workweek, DOL) as an option for hourly
   pay, stated with its limits (no averaging across weeks; exempt employees; state law).
3. The real per-hour rate of a salary: hours actually worked, paid weeks off and unpaid time
   (for example a commute; links to the commute tool).
4. The same monthly figure as the rent tool, always (shared function), and no tax guesses.

**What we won't do.** No tax, take-home or withholding estimate (links to the IRS Tax Withholding
Estimator instead); no minimum-wage or salary-by-job data; no state overtime rules; no judgment of
exempt status (DOL's duties tests decide that; we quote the salary level only); no overtime for
salaried non-exempt pay (its regular-rate rules differ); no claims about what "most" workers get.

**Shared engines.** `annualFromHourly(rate, hours, weeks)` in `lib/calculations/pay.ts` =
rate × (hours × weeks), Decimal. The rent engine's gross monthly income becomes
`annualFromHourly(…).div(12)` (identical arithmetic, so its golden values can't move). The new
engine adds pay periods, overtime and per-hour-worked around it.

**Data.** No snapshot and no freshness row: nothing blocks publishing. Two dated citations: the
BLS average workweek (Table B-2, September 2026, preliminary, released 2 Oct 2026; refreshed
4 Oct from the 27 Sep build's August figure; BLS revises it monthly; shown as dated) and the IRS overtime deduction (tax years 2025–2028;
revisit before 2029). Rules quoted with dated primary sources: DOL overtime page, DOL
EAP salary levels ($684 a week), DOL Fact Sheet #17A (Revised September 2019), DOL federal
minimum wage ($7.25 since 24 Jul 2009), OPM 2,087-hour divisor, OPM 2027–2028 federal holidays, BLS average weekly hours (dated). Ship
day: re-read the DOL salary-level page and the OPM holiday page (they change only by rulemaking or
law; not a publish gate).

**3 test scenarios (worked by hand, 27 Sep 2026):**
1. $20 an hour, 40 h/week, 52 paid weeks → 2,080 paid hours, **$41,600** a year, **$3,466.67** a
   month, **$1,600.00** every two weeks, $800.00 a week. (Rent tool, same inputs: gross monthly
   $3,466.67.)
2. $60,000 a year, 45 h/week, 52 paid weeks, 3 paid weeks off, 5 unpaid hours a week (commute) →
   **$25.64** per paid hour (60,000 ÷ 2,340 = 25.6410); per hour of work and commute over
   49 worked weeks 60,000 ÷ (50 × 49 = 2,450) = **$24.49** (24.4898); 2,080-hour basis
   **$28.85** (28.8462); **$5,000.00** a month; **$2,307.69** every two weeks (2,307.6923).
3. $18 an hour, 45 h/week, 50 paid weeks, overtime on → week 40 × 18 + 5 × 27 = **$855.00**;
   year **$42,750.00**; month **$3,562.50**; average **$19.00** per paid hour (42,750 ÷ 2,250);
   overtime adds **$2,250.00** a year (without it 18 × 45 × 50 = 40,500).

## Baseline (27 Sep 2026, before any change)

tsc OK; oxlint 0; vitest 16 files / 204 tests; SEO automation 20/20; source freshness OK (52 rows;
electricity next release 2026-10-23; gasoline next release 2026-09-29); production build OK; build
crawl 45 internal paths, 0 failures. `main` = `origin/main` = `87dfa51`; `main` has no commits the
week-01 branch lacks.

## Primary sources read (no browser needed)

- `[VERIFIED — https://www.dol.gov/agencies/whd/minimum-wage, read 27 Sep 2026]` "The federal
  minimum wage is $7.25 per hour effective July 24, 2009." "Many states also have minimum wage
  laws… employers must comply with both." No page date.
- `[VERIFIED — https://www.dol.gov/agencies/whd/overtime, read 27 Sep 2026]` Covered, non-exempt
  employees get overtime "for hours worked over 40 in a workweek at a rate not less than time and
  one-half their regular rates of pay"; a workweek is "a fixed and regularly recurring period of
  168 hours — seven consecutive 24-hour periods"; "Averaging of hours over two or more weeks is
  not permitted."
- `[VERIFIED — https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/, read 27 Sep 2026]`
  Federal employees' hourly rate = annual basic pay ÷ 2,087 (5 U.S.C. 5504(b)); 2,087 = average
  work hours per calendar year over the 28-year calendar cycle (GAO, 1981); round to the nearest
  cent, half-cent up.
- `[VERIFIED — https://www.bls.gov/news.release/empsit.t18.htm, read 27 Sep 2026]` Total private
  average weekly hours 34.4, August 2026 (preliminary), released 4 Sep 2026. Monthly and revised:
  **not used as a tool default** (it would make the week time-sensitive); the live hourly-rent
  guide already cites it.

## Research log (U.S.: gl=us, hl=en, pws=0)

Browsers this session: **"Browser 2" = Browser A** (kalsoom profile: Keyword Surfer, SEOquake,
Ubersuggest disabled), **"Browser 1" = Browser B** (Search Console profile; no SEO extension on
its Google results). Volumes: `[ESTIMATE — Keyword Surfer, US, 27 Sep 2026]`, exact string.

| Query | U.S. vol | CPC | AI Overview | Page 1 (in order) |
|---|---|---|---|---|
| hourly to salary calculator | 60,500 | 1.92 | no | calcxml, thecalculatorsite, Indeed (for employers), timetrex, ADP hourly paycheck, Omni, hourlysalaries.com, calculator.net salary, ordio, namely |
| salary to hourly calculator | 49,500 | 1.56 | no | Omni, thecalculatorsite, SoFi, calcxml, ADP, salary.com, NYC OPA pay-rate calculator, ordio, calculator.net, timetrex. PAA: "How do I calculate my salary into hourly?", "What is a $40,000 salary hourly?", "What is $70,000 a year hourly?" |
| how many work hours in a year | 49,500 | 0 | yes | clockify, Indeed, theforage, myhours, Sage, hivedesk, homebase, Coursera, timetrex (HR/time-tracking blogs). PAA: "How many hours is a 40-hour work year?", "Does 2080 hours include holidays?" |
| 60000 a year is how much an hour | 27,100 | 0 | yes | snagajob, SoFi, careerbeacon, talent.com, **Reddit "Leaving a 60k salary for an 18 dollar an hour job"**, resumescreening.ai, pinebill, hivedesk, oysterlink. PAA: "How much biweekly is 60K?", "Is $60,000 a livable wage?" |
| 20 an hour is how much a year | 22,200 | 0 | yes | snagajob, hourlysalaries, **Reddit**, SoFi, indeedflex, thecalculatorsite, talent.com, careerbeacon, pinebill. PAA: "Is $20 an hour a livable wage?", "Is $20/hour enough to rent an apartment?" (→ the live hourly-rent guide). Every snippet: $41,600 at 40 h × 52 weeks. People also search: "…after taxes", "…32 hours a week", "…part time", "…bi-weekly". |
| salary vs hourly | 8,100 | 3.34 | yes | Reddit r/personalfinance, onpay, Indeed, U. Arizona HR, ADP, oysterhr, YouTube, truein |
| 20 an hour is how much biweekly | 170 | 0 | yes | talent.com, oysterlink, hivedesk, hourlysalaries, indeedflex, pinebill, harvest, NYC OPA, snagajob |
| is it better to be paid hourly or salary | 140 | 0 | yes | **Reddit r/RedditForGrownups**, Indeed, ADP, SoFi, oysterhr, onpay, Gusto, toggl — all generic pros/cons lists, no numbers. PAA: "Do you get taxed more on salary or hourly?", "What are the disadvantages of a salary?" |
| hourly to salary with overtime | 50 | 0 | yes | Omni (OT calc), whatpulse, ADP, everydaybudd, Indeed, timetrex, ajdesigner, hourlysalaries, **DOL elaws FLSA Overtime Calculator Advisor** |
| salary to hourly with overtime | 0 | – | yes | Omni ×2, whatpulse, ADP, everhour, ordio, Reddit "help me figure out an hourly rate with overtime", hrstrategygroup, ajdesigner |
| does 2080 hours include holidays | 0 | – | yes | xero, clockify, myhours, Reddit "daily or hourly rate for salaried role", wifcon, extern, **irs.gov "Determining FTEs and Average Annual Wages"**, Indeed, tivazo |
| how many work hours in 2027 / 2026 | 0 / 0 | – | yes | calendar sites (calendar-12, site.pro, workingdays.us), Sage, Berkeley controller. Year-specific variants show no measured demand. |
| 1099 vs w2 hourly rate | 0 | – | yes | calculators (viewthenumbers, keepertax, remotepeople), Reddit r/overemployed, Harvest. Not chosen: no measured demand and it is a tax question. |
| hourly to salary with unpaid time off | 0 | – | yes | myactualrate ("true hourly wage"), hourlysalaries, nuecareer, Reddit "unpaid time off for salaried folks" |

**Competitors used as a visitor (27 Sep 2026).**
- Omni salary-to-hourly: 52 weeks fixed (no unpaid-weeks input); hours/week editable; no
  overtime in this converter (separate OT calculator). Its FAQ gives 2,080 ÷ 12 as "173.34"
  hours a month (it is 173.33). States "all hourly workers are non-exempt" (not how DOL frames
  exemptions; not verified by us, not repeated). Long page, much of it generic job-change advice.
- thecalculatorsite: salary + period, hours/week, weeks worked/year. $60,000 at 45 h × 50 weeks →
  $26.67/h ✓ (60,000 ÷ 2,250), but "Weekly $1,200" divides by the 50 worked weeks, not the 52
  paid weeks a salaried paycheck uses ($1,153.85). No distinction between worked and paid weeks;
  no overtime; UK-style currency choice.
- snagajob ($20 an hour page): Cloudflare bot check; not tested (we don't bypass verification).
- calculator.net salary calculator: $20 an hour with its defaults (10 holidays, 15 vacation days)
  shows an "adjusted" $37,600 a year and $18.08 an hour: it subtracts days its own text calls
  "paid" from pay. Assumes 52 weeks / 260 weekdays; no overtime. Quotes the $684-a-week exempt
  salary level (verified at DOL below, not taken from them).
- calcxml convert-salary-to-hourly: one "Annual salary" field visible; the page did not render
  further in the extension (renderer timed out). Not assessed further.

**Other U.S. evidence.**
- `[VERIFIED — Google Trends, U.S., past 5 years, read 27 Sep 2026]` "salary to hourly" and
  "hourly to salary" move together: yearly averages 43 (2021, partial) → 68–73 (2022–2026); by
  month highest in January (77) and lowest in December (59); October 64, November 61. "work
  hours in a year" rose from 14 (2021) to 28 (2026). Week 02 goes live in October: steady
  demand, a December dip, a January peak.
- `[GSC — sc-domain:realcosttools.online, 3 months, read 27 Sep 2026]` 31 queries, none about
  salary, hourly pay or wages. Linking pages from `docs/gsc-baseline-2026-09-26.md`:
  `/tools/commute-cost` (most impressions), `/guides/salary-increase-vs-longer-commute`,
  `/tools/rent-affordability-move-in`, `/guides/rent-affordability-hourly-wage`.
- `[VERIFIED — https://www.dol.gov/agencies/whd/overtime, read 27 Sep 2026]` also: "The FLSA does
  not require overtime pay for work on Saturdays, Sundays, holidays, or regular days of rest,
  unless overtime is worked on such days."
- `[VERIFIED — https://www.dol.gov/agencies/whd/overtime/salary-levels, read 27 Sep 2026]`
  Standard salary level "$684 per week (equivalent to a $35,568 annual salary)"; highly
  compensated employees $107,432 a year; computer employees paid hourly $27.63 an hour; the
  thresholds "do not apply to certain types of employees, including doctors, lawyers, teachers,
  and outside sales employees."
- `[VERIFIED — https://www.dol.gov/agencies/whd/fact-sheets/17a-overtime, Revised September 2019,
  read 27 Sep 2026]` "To qualify for exemption, employees generally must meet certain tests
  regarding their job duties and be paid on a salary basis at not less than $684 per week." "Job
  titles do not determine exempt status."
- `[VERIFIED — https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/, read
  27 Sep 2026]` 2027 schedule, 11 days, all weekdays as observed: Fri 1 Jan, Mon 18 Jan, Mon 15 Feb,
  Mon 31 May, Fri 18 Jun (observed), Mon 5 Jul (observed), Mon 6 Sep, Mon 11 Oct, Thu 11 Nov,
  Thu 25 Nov, Fri 24 Dec (observed). A Saturday holiday moves to the Friday before, a Sunday
  holiday to the Monday after, "for most Federal employees" (5 U.S.C. 6103(b); EO 11582).
  **Correction found in review:** OPM's 2028 schedule lists New Year's Day 2028 (a Saturday) on
  "Friday, December 31" 2027 (read 27 Sep 2026), so 12 federal holiday dates fall on 2027
  weekdays: 249 workdays, 1,992 hours.
- `[VERIFIED — https://www.bls.gov/news.release/empsit.t18.htm, Table B-2, last modified 4 Sep
  2026, read 27 Sep 2026]` Average weekly hours, all employees, private nonfarm, seasonally
  adjusted, August 2026 (p): total private 34.4; manufacturing 40.5; retail trade 30.0; leisure
  and hospitality 25.4.
- `[VERIFIED — https://www.irs.gov/publications/p15, Publication 15 (2026), section 5, read
  27 Sep 2026]` "Wages subject to federal employment taxes generally include all pay you give to
  an employee for services performed. … It includes salaries, vacation allowances, bonuses,
  commissions, and taxable fringe benefits. It doesn't matter how you measure or make the
  payments."
- `[VERIFIED — https://www.irs.gov/newsroom/what-to-know-about-the-no-tax-on-overtime-deduction,
  page updated 10 Sep 2026, read 27 Sep 2026]` "if you receive qualified overtime compensation,
  you may deduct the pay that exceeds your regular rate of pay"; "Maximum annual deduction is
  $12,500; $25,000, if you file jointly"; phases out over $150,000 MAGI ($300,000 jointly).
  (Found by the round-2 review; the first draft's tax answer missed it.)
- `[VERIFIED — IRS IR-2026-10, January 2026, read 27 Sep 2026]` "For tax years 2025 through 2028,
  individuals who receive qualified overtime compensation may deduct the amount that exceeds their
  regular rate of pay (generally, the 'half' portion of 'time-and-a-half' compensation)". The IRS
  Q&A page defines it as overtime "required under section 7 of the Fair Labor Standards Act".

- `[VERIFIED — https://www.dol.gov/general/topic/workhours/full-time, read 27 Sep 2026]` "The Fair
  Labor Standards Act (FLSA) does not define full-time employment or part-time employment. This is
  a matter generally to be determined by the employer."
- `[VERIFIED — https://www.dol.gov/general/topic/workhours/vacation_leave, read 27 Sep 2026]` "The
  Fair Labor Standards Act (FLSA) does not require payment for time not worked, such as vacations,
  sick leave or federal or other holidays. These benefits are matters of agreement between an
  employer and an employee (or the employee's representative)."
- `[VERIFIED — https://www.irs.gov/affordable-care-act/employers/identifying-full-time-employees,
  page updated 14 Sep 2026, read 27 Sep 2026]` "For purposes of the employer shared responsibility
  provisions, a full-time employee is, for a calendar month, an employee employed on average at
  least 30 hours of service per week, or 130 hours of service per month."
- `[VERIFIED — https://www.irs.gov/individuals/tax-withholding-estimator, page updated 27 Jun 2026,
  read 27 Sep 2026]` estimates the tax an employer (W-2) should withhold.

## Page plan (U.S.)

| Page | Primary keyword (U.S. vol) | Why it's more useful than the top 3 |
|---|---|---|
| `/tools/salary-to-hourly`, "Salary to hourly calculator" (converts both ways) | salary to hourly calculator (49,500); secondary hourly to salary calculator (60,500) | Top 3 (Omni, thecalculatorsite, SoFi): Omni fixes 52 weeks and has no overtime; thecalculatorsite mixes worked and paid weeks; neither shows pay per hour actually worked. Ours: six pay units in, every unit out, paid weeks and weeks off kept apart, a federal overtime option with its limits, unpaid time (commute), the 2,080-hour comparison, an hours table, show-the-math, and the same monthly figure as our rent tool. |
| `/guides/how-many-work-hours-in-a-year` | how many work hours in a year (49,500) | Top 3 (Clockify, Indeed, theforage): 2,080 with generic caveats. Ours: the 2027 calendar counted (261 weekdays = 2,088 hours; 1,992 after the 12 federal holiday dates on 2027 weekdays), why OPM divides by 2,087, paid vs. worked hours, and what each count does to one salary's hourly rate. |
| `/guides/20-an-hour-is-how-much-a-year` | 20 an hour is how much a year (22,200) | Top 3 (snagajob, hourlysalaries, Reddit): all $41,600 on 2,080 hours. Ours: the same wage on real schedules (unpaid weeks, 32/30/25-hour weeks, overtime at 45 hours), every paycheck unit, and the federal minimum-wage context; the rent question goes to the live hourly-rent guide. |
| `/guides/60000-a-year-is-how-much-an-hour` | 60000 a year is how much an hour (27,100) | Top 3 (snagajob, SoFi, careerbeacon): $28.85 on 2,080 hours. Ours: the rate at 40–55 hours, paid time off and the commute, paycheck amounts, and why $60,000 clears DOL's $684-a-week salary level without settling overtime (duties tests). |
| `/guides/hourly-vs-salary` | is it better to be paid hourly or salary (140); secondary salary vs hourly (8,100) | Top 3 (Reddit, Indeed, ADP): pros-and-cons lists without numbers. Ours: the break-even worked out (the hourly wage, with overtime, that matches a salary at 40–55 hours) and what federal law does and doesn't guarantee (DOL). |

Keyword-map check: none of the five primaries or secondaries is in `docs/keyword-map.csv`
(the map lists "20 an hour is how much a year" only as a planned secondary of this week's tool;
the $20 guide takes it over). The live `/guides/rent-affordability-hourly-wage` owns "how much
rent can I afford making $18 an hour"; our $20 guide answers the annual-pay question and hands
the rent question to it.

## Numbers traced (all pinned in tests)

- Engine: `tests/salary.test.ts` — the shared `annualFromHourly()` (rent golden values 6,000 and
  3,120 unchanged; same monthly pay as the rent tool for four wage/hours/weeks sets), the three
  brief scenarios, every pay unit, weekly pay × paid weeks, overtime only above 40 hours and only
  for hourly pay, paid weeks off and unpaid hours, the hours table, 12 invalid inputs, weekday
  counts (2026 261, 2027 261, 2028 260, 2032 262), `perHourOf` and `breakEvenHourly`.
- Pages: `tests/salary-pages.test.ts` — every guide table, intro, quick answer, description and
  worked example; tool FAQs and context copy against independent arithmetic; OPM holiday weekdays;
  registry indexes 44–55 and their checked dates; overtime in paid weeks off; reproducible
  overtime math; the cost-example tables.
- Rent tool unchanged: byte-identical outputs across 1,440 input combinations
  (`reports/week02/rent-fp-before.json` vs `rent-fp-after.json`, ignored folder).
- Rules quoted on the pages, each with its source on the same page and in `/sources` (checked
  27 Sep 2026): DOL overtime (time and a half over 40; no averaging; no weekend/holiday
  premium required), DOL salary levels ($684/week, $35,568/year; $27.63/hour computer employees;
  thresholds don't apply to doctors, lawyers, teachers, outside sales), DOL Fact Sheet #17A
  (duties + salary basis; titles don't decide), DOL minimum wage ($7.25 since 24 Jul 2009), DOL
  full-time (not defined by FLSA), DOL vacation leave (no pay required for time not worked), OPM
  2,087 divisor, OPM 2027 and 2028 holidays, BLS Table B-2 (August 2026, preliminary), IRS
  Publication 15 (2026) section 5, IRS ACA full-time (30 h/week, 130 h/month), IRS Tax
  Withholding Estimator.
- Examples labeled as examples: $20, $18, $26 an hour; $40,000–$100,000 salaries; 45 hours;
  3 paid weeks off; 10 vacation days; a 5-hour weekly commute.

## Browser checks (27 Sep 2026, local production build on port 3001)

- Opening example: "Your $20.00 an hour: $41,600.00 a year before tax", $3,466.67 a month. ✔
- Scenario 2 through the controls: Paid → Per year hides the Overtime field; $60,000, 45 hours,
  3 paid weeks off, 5 unpaid hours → $25.64 per paid hour, $24.49 per hour actually worked,
  $28.85 on 2,080 hours, table row "45 (your hours)". ✔
- Scenario 3: $18, 45 hours, 50 paid weeks, overtime → $42,750.00, $19.00 per paid hour,
  $855.00 a week including $45.00 premium, overtime $2,250.00 a year. ✔
- Errors: blank pay + 200 hours → two plain messages, summary focused; 50 paid weeks off of 52 →
  "Enter fewer paid weeks off than paid weeks a year."; 45 + 130 hours → the 168-hour message.
  `requestSubmit()` (Enter) calculates; the live region says "Estimate updated."
- 375 px: no horizontal overflow on the tool, methodology and four guides; hero images load
  (800-px variant). Metadata (title, description, canonical, robots, Open Graph, JSON-LD) in
  `<head>`; 7 FAQs on the tool page.
- Code splitting: the `salary-calculator` chunk loads on `/tools/salary-to-hourly` and not on
  `/tools/commute-cost` (nor does the trip chunk).
- Console: no errors apart from one CSP `frame-ancestors 'none'` block caused by this check's own
  test iframe (the site correctly refuses framing).
- Build crawl (`node scripts/crawl-build.mjs`): 50 pages, 51 internal paths, 0 failures.
- Not verifiable here: the "Your result" jump scrolling on a real phone (same shared code as the
  live tools; PROJECT_MEMORY open item 6).

## Images

Owner-supplied on 27 Sep 2026 as `Downloads/<slug>.webp`, copied unchanged to
`public/images/guides/` with 480/800/1200 variants (`reports/week02/make-guide-variants.mjs`,
quality 82). Three are 1672×941; `hourly-vs-salary.webp` is 1671×941 and the page declares its
real width. No text or numbers in the artwork. Alt text was rewritten to describe each image as
delivered (the café worker also checks a phone; the notebooks are cloth-bound; the laptop screen
is lit but blank).

## Unverified / left out

- No statistic on typical hours, paid time off, overtime frequency or wages; every wage, salary
  and schedule on the pages is an example.
- No tax or take-home estimate; no state minimum wages or state overtime rules; no judgment of
  exempt status; no overtime for salaried non-exempt pay (regular-rate rules not modeled).
- Biweekly years with 27 paydays: left out (how employers handle them is policy, not law, and
  not verified).
- 1099 vs W-2 rates: no measured demand and a tax question; not built.
- Reddit threads were seen only as SERP titles (the extension blocks reddit.com); none is quoted.

## Section 7G quality gate (27 Sep 2026)

- [x] More useful than the top 3 for each query: see "Page plan" above (reviewer checked the pages
      that loaded; SoFi, careerbeacon, snagajob, some Indeed/ADP URLs refused automated fetches).
- [x] First paragraph answers with an honestly labeled number (examples labeled as examples).
- [x] Every number traces to the engine (tests/salary.test.ts, tests/salary-pages.test.ts) or a
      dated primary source on the same page; new sources are in `/sources` (entries 44–57, checked
      27 Sep 2026).
- [x] Primary keywords unique; keyword map updated.
- [x] Built HTML of all six new URLs: title, description, canonical, robots, Open Graph in
      `<head>` (JSON-LD placement matches the live site); all in the sitemap; the four guide
      images in the image sitemap (build crawl: 50 pages, 0 failures).
- [x] Links work (reviewer: 56 internal links on the new and edited pages, all 200); nothing links
      to a later week; no placeholders.
- [x] Three scenarios match by hand in the browser; edge cases; labels bound, error summary,
      aria-live status; 375 px without overflow; no console errors of the site's own.
- [x] All checks and the build pass (tsc, oxlint 0, 232 app tests, 20 SEO tests, source freshness,
      build, crawl).
- [x] Fresh-eyes review: a subagent that wrote nothing here reviewed against 7G and the top 3.
      Round 1: 22 findings (2 must-fix: the 2027 holiday count missed New Year's Day 2028 observed
      on 31 Dec 2027; overtime premium was paid in paid weeks off). Round 2: 20 fixed, 2 accepted
      (site-wide JSON-LD placement; no take-home estimate by design), 7 new (1 must-fix: the
      2025–2028 IRS overtime deduction). Round 3: all 7 fixed, 2 new small items. Round 4: see the
      gate record. Commits 91a898d, 5b7a484, 22081cf, b31a37b.

## Audit, 4 Oct 2026 (week not yet published)

Owner's accuracy audit (4 Oct 2026, U.S. date); full report in `docs/audit-2026-10-04.md`.

- **BLS Table B-2** (`[VERIFIED — https://www.bls.gov/news.release/empsit.t18.htm, last modified
  2 Oct 2026, read 4 Oct 2026]`): September 2026 (p) total private 34.4, manufacturing 40.6,
  retail trade 30.6, leisure and hospitality 25.5. August was revised (manufacturing 40.5→40.6,
  retail 30.0→30.2), so the work-hours guide and `/sources` now quote September 2026. Its
  34.4-hour total, and the 1,788.8 hours a year it gives, are unchanged.
- Every other week-02 source was re-read on 4 Oct 2026 and still says what the pages quote: DOL
  overtime, salary levels ($684 / $35,568 / $107,432 / $27.63), Fact Sheet #17A (Revised September
  2019), minimum wage, full-time, vacation leave; OPM 2,087 divisor and 2027/2028 holidays; IRS ACA
  full-time (14 Sep 2026), Tax Withholding Estimator (27 Jun 2026), Publication 15 (2026) section 5,
  no-tax-on-overtime page (10 Sep 2026) and IR-2026-10 (23 Jan 2026). So `payGuidesChecked`, the four
  guides' `reviewed` and registry entries 44–57 move to 4 Oct 2026.
- Week 01's fixes (BTS revised Q2 2026 fares; gas week of 28 Sep 2026) were merged in (`7303efa`).
- Google U.S. page 1 for the five week-02 queries (4 Oct 2026): AI Overviews on the four guide
  queries, none on "salary to hourly calculator"; competitors as on 27 Sep. New People Also Ask:
  "Can you work 2000 hours in a year", "What does a $45,000 salary translate to hourly". Suggested
  additions are listed in the audit report; none was made without the owner's yes.
- **Fresh-eyes review of the audit changes (4 Oct 2026):** an independent subagent re-read all 14
  week-02 sources (BLS B-2 last modified 2 Oct; Publication 15 in a browser), recomputed the
  derived figures and searched both branch tips for stale values. 0 must-fix. On week 02: the
  "Data" paragraph above still described the August BLS figure (fixed), the OPM code comment
  lacked the re-read (fixed), and the audit report wasn't committed yet (committed in
  `2ffd2fc`). **Open findings: 0.**
- Production (with week 01, published 4 Oct 2026) was merged in before the final gate (`f04c96d`).
