# U.S. Decision Tools — QA and delivery report

Local delivery: <project-root>
Reviewed September 5–6, 2026 (Asia/Karachi). Browser checks used the existing Chromium in-app browser. No standalone Playwright runner or additional browser installation was used.

## Delivered

Four calculators, a homepage and tool directory, four dedicated methodology pages, source registry, About, Contact, editorial and corrections policies, Privacy, Terms, Disclaimer, Accessibility, 404/error views, robots and sitemap. Calculations run in the browser with versioned local scenario saving, A/B comparison, copy, print styling, opt-in preferences and input-quality explanations.

The application is built with the Sites Vinext/React App Router scaffold, TypeScript, Tailwind, Base UI/shadcn, TanStack Query, Zod and Decimal.js. The production artifact targets a Cloudflare Worker. No public deployment is claimed. README documents the separate work needed for a standard Next.js/Vercel deployment.

## Verification

| Check | Recorded result |
|---|---|
| TypeScript | Passed: npm run typecheck |
| Authored-source lint | Passed: npm run lint |
| Automated tests | 82 passed across four files |
| Production build | Passed after final accessibility corrections |
| Dependency audit | npm reported 0 vulnerabilities for 785 installed packages |
| HTTP/SEO audit | 20 pages, 20 internal paths, 6 linked assets; zero failures on production preview |
| Responsive layout | 45 checks: homepage plus four calculators at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 CSS pixels; no page overflow |
| Accessibility | 20 rendered production pages scanned with axe WCAG 2.2 AA rules; zero remaining violations or incomplete checks. Expanded calculator forms also checked. |
| Keyboard navigation | Skip link verified to focus MAIN#main; mobile submit focuses results; invalid submit focuses errors. |
| Browser console | No production console errors captured during the route and interaction sweep. |
| EIA bundle | Both snapshot copies match; 52 unique state/DC/U.S. rows; dated period and release verified |
| EIA no-key fallback | Update command exits successfully and retains the bundled snapshot |

See qa-http-report.json, responsive-checks.json, browser-interactions.json and accessibility-checks.json for machine-readable evidence. A source refresh using a real EIA API key was not executed because no key was supplied; the existing snapshot is usable without one. The update script requires verified publication period/date and rejects incomplete or invalid responses before replacing data.

## Calculation and interaction checks

- Car: PDF fixture yields keep $13,640.00, replace $17,237.50 and a $3,597.50 repair advantage. Changing repair from $3,000 to $5,000 yields $1,597.50. Loan interest is limited to the selected horizon. Zero APR and near-zero APR remain finite. Current-car unpaid principal is explicitly outside this model.
- Rent: the custom-rent/move-in fixture yields $5,700. Calendar proration for February 15–29, 2028 yields $931.034482758621 in rent due. An invalid February 30 date is rejected. Blank take-home pay remains unknown rather than zero.
- Electricity: 1,500 W × 5 hours × 30 days at 18.44 cents yields 225 kWh and $41.49/month, $497.88/year. A 550-kWh annual label costs $101.42/year; quantity two costs $202.84/year. EIA U.S. and California selections apply 18.34 and 34.74 cents respectively. Invalid hours show an inline error, which clears when corrected. Add/remove appliance controls were exercised.
- Commute: three office days yield $2,952 direct cost, $246/month and 168 hours/year; five days yield $4,920 and 280 hours. Zero office days yield zero cost/time. Transit and job-offer comparisons keep assigned time separate from cash.
- Browser invalid-input submission preserves the previous result and moves focus to the error summary. At a 390-pixel viewport, successful calculation moves focus to the result; a $1 billion repair input still produces a finite result without page overflow. Hidden fields no longer block a changed calculation mode.
- Save, load, A/B comparison, reload persistence, remove/undo, and copy-summary success were exercised in the production browser. Only the QA scenarios created for this pass were removed. Versioned/corrupt/unavailable local storage is covered by deterministic tests. The Privacy clear-data confirmation and Cancel path were exercised without clearing unrelated data.
- WebMCP calculation actions use the same validated engines and do not silently save scenarios. Invalid API input is rejected.

## Fixes made during QA

Corrected hidden-mode validation, tiny-denominator/non-finite secondary ratios, financing wording, appliance error handling, historical-versus-current EIA reference labels, homepage security headers, insufficient small-text contrast, and explicit keyboard focus on the skip-link target. Replaced an unstable popup selection interaction with native, labeled select controls. Reduced the compiled stylesheet from about 194 KB to 39 KB by limiting generated utility styles to used components.

Windows production preview initially rejected the scaffold's implicit compatibility date. The application now pins a supported runtime date. Rebuilds must run after stopping the local production preview because Windows locks its output directory.

## Scope and limits

Automated accessibility findings are not an accessibility certification. This pass uses Chromium, not a full Firefox/Safari/WebKit or screen-reader/device lab. The generated Wrangler config emits an unused connect-field warning; the local Worker still starts and passes route tests. The build-size warning refers to the lazy QA-only axe chunk, not a normal initial-page dependency. No Lighthouse score, real-user Core Web Vitals, production traffic, physical printer output, uptime guarantee, or search ranking is claimed. Print styling is included; do a printer-specific check before relying on a physical print workflow.

Remote analytics and advertising are disabled. Safe extension points are supplied without providers or raw-value telemetry. Contact prepares a local report draft and does not send email; empty-report validation and copying a fictional report were verified. No database, auth service, live rates feed, or server-side storage of calculator values is required.

Before public release, supply the real operator identity, contact address, HTTPS domain and hosting configuration, review visible policies, then explicitly enable indexing. The delivered preview remains noindex. These are operator-owned release settings, not fabricated credentials or a simulated backend.

## Evidence and startup

Use START-HERE.md for the local preview links and double-click helpers. The complete source, package lock, README, research, formula specification, source registry, SEO map, tests and maintenance scripts are in the requested project directory.




## Subsequent SEO and branding release

September 6, 2026: The project is now branded RealCostTools and uses the owner-supplied canonical domain. See `seo-update-audit.md` for the subsequent 109-test suite, SEO/route checks, responsive/accessibility checks, browser interactions and fixed validation-focus issue. The owner requested demo contact fields. This section supersedes earlier contact-draft and unsupplied-domain notes; the earlier report remains a historical record.
