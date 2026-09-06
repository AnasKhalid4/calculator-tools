# RealCostTools — SEO update and QA

Completed September 6, 2026 in `<project-root>`. Local production preview: http://localhost:3001/. Canonical origin: https://realcosttools.online. Indexing remains disabled in the local build.

## What changed

RealCostTools branding now appears in the header, footer, favicon, home structured data and social metadata. Each calculator has a clear task-specific title and H1, a distinct description, U.S. currency and unit context, descriptive internal links, and in-page navigation. The rent page now explicitly targets rent affordability and move-in costs.

New server-rendered examples cover three repair quotes, rent at three salaries, itemized apartment move-in cash, two heater schedules and an annual-kWh appliance, and three versus five office days. Examples use the existing calculation engines. Focused FAQs answer related questions without creating thin duplicate routes.

Canonical origins are validated; production query variants can be crawled to read their clean canonical. A launch checker and optional Search Console verification token are available. The contact page contains name, email, subject and message fields with sending disabled, as requested. Privacy and terms copy reflects that state.

## Verified results

| Check | Result |
| --- | --- |
| Automated regression suite | 109/109 passed: 58 calculation, 13 normalization, 7 storage, 4 field component, 27 SEO configuration |
| TypeScript and lint | Passed |
| Production build | Passed |
| HTTP SEO audit | 20 pages, 8 query variants, 20 internal paths, 6 assets, 52 reference rows; no failures |
| HTTP assertions | Unique title/description, exact canonical origin/path, one H1, en-US, Open Graph brand/URL, valid application and breadcrumb data, server-rendered examples/FAQs, fragment targets, security headers, sitemap coverage and local crawl policy |
| Missing-route checks | Three deliberate missing routes return 404 |
| Responsive checks | 63 combinations: home, directory, four tools, contact × 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 px; no horizontal overflow |
| Automated accessibility | All 20 pages at 390 px; WCAG 2/2.1/2.2 A/AA tags where supported: zero violations and zero incomplete findings |
| Browser interactions | 24 passed; no page errors |
| Research report | One H1, six navigable sections, 18 source links, no broken fragments or page overflow at 390 px; opening, comparison table, plan and closing content visually inspected |
| Launch configuration | Preview intentionally returns disabled-indexing status; temporary process-only production opt-in passes. Saved environment remains false. No publication occurred. |

Browser QA used one isolated headless Microsoft Edge 152.0.4191.66 session at a time through the already bundled Playwright library. No browser or package was installed. The built-in browser-control tool failed during initialization, so the user's conditional permission for Playwright was used after checking available memory. The machine reported about 16 GB total and 8 GB free RAM.

Interaction checks include calculator/example/FAQ jump links and focus, FAQ expansion, car quote recalculation, saving/reloading/loading a scenario, invalid input, the $60,000 salary example, $5,700 move-in example, two-hour heater result, dated EIA U.S. rate selection, five and zero commute days, disabled contact sending, and the keyboard skip link.

## Defect found and fixed

An invalid form submission could display its error summary while keyboard focus stayed on the Calculate button. An animation-frame callback could run before React attached the summary reference. Error markup is now committed before expanding invalid sections and focusing the summary. The browser retest confirms the expected focus. An ambiguous electricity selector and a too-exact scroll-position expectation were QA-script issues; both were corrected. Initial findings are retained in the JSON report.

## Research and launch status

The competitor review covers the four clusters and explicitly checks contrary evidence: Zillow already handles expenses, and established energy products already have state rates and multiple models. `seo-research-and-30-day-plan.html` contains the sources, distinctions, uncertainties and a launch-relative plan. `seo-keyword-map.csv` maps 24 U.S. intent candidates; `keyword-planner-import.csv` is ready for a real owner-controlled demand export. No keyword volume, organic difficulty or ranking position was invented.

The domain could not be resolved from this PC during research; independent web retrieval also failed. Registration and authoritative DNS were not verified. Public hosting, DNS/TLS, Search Console ownership, sitemap submission, production indexing and public mobile performance remain launch work. No #1 ranking or one-month outcome is guaranteed.

## Limits of this QA

This is local production-preview QA in Chromium-based Edge, not a Safari/Firefox/device or screen-reader lab. Automated accessibility is not certification. No public deployment, field Core Web Vitals, Lighthouse score, keyword-volume export, Search Console data, physical printer output, uptime or ranking is claimed. The report states these limits and the next measurements. Existing calculation logic was preserved apart from the UI validation-focus fix.

The temporary automatic-approval usage-limit rejection was cleared on the resumed run; the previously rejected report rendering subsequently completed. No action remains blocked by that rejection.
