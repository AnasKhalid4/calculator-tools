# Search intent and SEO maintenance

Updated September 6, 2026. Search intent validated; volume not independently verified. The bounded first-party competitor review is in `research.md`; it is not a paid keyword-volume study or a promise of traffic.

## Page intent

| Canonical route                     | Primary query and user question                                                                     | Observed competition and useful differentiation                                                                                                                                                                                                |
| ----------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/tools/car-repair-vs-replace`      | car repair vs replace calculator — Is this repair financially worthwhile compared with another car? | Don's Garage and AutoAdvisorAI offer approachable repair comparisons. This tool exposes a shared horizon, explicit running costs, residual values, financing interest, and sensitivity instead of relying on a repair/value threshold.         |
| `/tools/rent-affordability-move-in` | rent affordability calculator — What rent fits my budget and how much cash do I need to move?       | Zillow and Redfin already consider expenses; Apartments.com offers a simple income benchmark. This page combines gross housing context, actual take-home cash flow without an invented tax rate, and itemized lease-start cash.                |
| `/tools/appliance-electricity-cost` | appliance electricity cost calculator — What does an appliance cost to run?                         | WattDollar already offers rich usage and household modeling; Omni offers flexible arithmetic. This page gives a deliberate wattage/annual-label choice, dated state references, explicit schedule conventions, ranking, and saved comparisons. |
| `/tools/commute-cost`               | commute cost calculator — What does this office schedule cost in money and time?                    | Commuter Connections and San Diego MTS provide accessible commuting comparisons. This page separates categories and time, recalculates 1–5-day scenarios consistently, and supports user-defined transit and after-tax job-offer comparison.   |

Use supporting terms naturally: repair or replace a car; apartment move-in costs; cost to run an appliance; return-to-office, RTO, and hybrid commute costs. Do not make duplicate pages for synonymous phrases or stuff every phrase into a title.

## Current page inventory

- `/` explains the connected product and links to the four tools.
- `/tools` is the calculator directory, with four clearly labeled calculator links.
- Four calculator routes answer the task before presenting explanatory articles.
- `/methodology` and four model-specific routes document formulas and boundaries.
- `/sources` records source organizations, purpose, periods, and check dates.
- `/about`, `/contact`, `/editorial-policy`, `/corrections-policy`, `/privacy`, `/terms`, `/disclaimer`, and `/accessibility` provide real operational and editorial context.
- Unknown paths use a helpful 404. Error and query states are not separate content opportunities.

Each tool page presents a short introduction, primary calculator, result explanation, worked example from the production engine, formulas, assumptions, sources, focused FAQs, related tool, and genuine methodology-review date. Calculator use is the primary intent; long introductory SEO copy is unnecessary.

## Metadata and discovery

`lib/seo.tsx` centralizes page metadata and canonical origin. Indexable pages need a unique meaningful title, unique description, one clear H1, logical headings, absolute canonical URL, appropriate Open Graph/Twitter metadata, and descriptive internal links. Calculator query URLs canonicalize to the clean calculator path; financial values are not stored in URLs.

`app/sitemap.ts` lists the intentional page inventory with reviewed modification dates. `app/robots.ts` blocks local/pre-release crawling by default. Page metadata also uses `noindex` until `NEXT_PUBLIC_ALLOW_INDEXING=true` and a non-local HTTPS `NEXT_PUBLIC_SITE_URL` is configured. Check the actual generated output after deployment; changing a variable without rebuilding or checking the server is insufficient evidence.

The home page includes WebSite structured data. Calculators describe actual free SoftwareApplications with price 0 USD and breadcrumb structured data. There are no fabricated organizations, ratings, reviews, authors, or professional endorsements. Structured data is descriptive and does not guarantee enhanced search results. FAQ copy is for users, without depending on FAQ rich-result eligibility.

Use original source links for methodological claims and connect related decisions where helpful: rent and commute, car and commute, electricity and rent. Keep all intentional routes reachable from visible navigation or relevant contextual links. Do not create an indexable page merely because a parameter combination exists.

## Public launch checklist

1. The owner supplied RealCostTools and https://realcosttools.online. Verify DNS, hosting, and HTTPS. Review public operator and privacy information; the contact form intentionally remains a labeled demo at the owner's request.
2. Confirm the complete production site serves content and working calculators, correct status codes, and expected security headers. Confirm unknown paths return 404.
3. Crawl all intended URLs and check unique titles/descriptions, canonical origin, one H1, internal links, valid JSON-LD, sitemap inventory, and robots rules.
4. Verify representative calculator pages without relying on client JavaScript to provide the explanatory content; then test hydration and calculations in the browser.
5. Check narrow-screen use, keyboard focus, errors, accessible tables, and actual layout stability. Record performance only when measured; do not label a Lighthouse or Core Web Vitals target as achieved without a report.
6. After the domain and content are ready, deliberately enable indexing, rebuild, and verify deployed robots/meta output. Then submit the sitemap in the real owner's search-management account when authorized.

No Search Console, ad-network, or production hosting account is configured by this local delivery. No rankings or approval outcomes are promised.

## Expansion and review

Google's [people-first content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) and [Search Essentials](https://developers.google.com/search/docs/essentials) inform the focus on useful original content, trustworthy sourcing, and crawlable pages. These sources do not prescribe a magic article length or guarantee ranking.

Defer programmatic expansion until real query evidence and user needs justify it. An appliance-specific page needs a verified usage model, specific inputs, independent example, distinct explanation, limitations, and relevant links. Fifty pages that only replace a state name add little value; the state selector already answers that variation within the existing tool.

When formulas, sources, or meaningfully useful content change, update only the affected review dates and correction notes. Keep dataset periods distinct from content dates. Use the final audit to record executed checks and unresolved release limits rather than subjective perfect scores.


## September 6 implementation

See `seo-research-and-30-day-plan.html` for the deeper first-party competitor review and practical first month. See `seo-keyword-map.csv` for 24 mapped candidates. Priority reflects task fit, not measured difficulty. The main opportunity is coherent decision support: rent plus move-in cash, and hybrid commute costs plus time. Established competitors already provide several related features; no blanket uniqueness or #1-within-a-month claim is supportable.

The current build uses https://realcosttools.online for canonical and social URLs, with indexing disabled until a deliberate public release. The origin parser rejects path/query/credential-contaminated origins and prevents indexing of local, example, test and IP-only configurations. Query variants are crawlable when production indexing is enabled so crawlers can read canonical annotations. No canonical values include calculator inputs.
