# RealCostTools

U.S. consumer calculators and guides for driving, housing, home energy and work. GitHub refreshes the prices and publishes finished pages by itself: see `docs/PUBLISHING.md`. Calculations run locally; no account, database, or calculator submission endpoint is required.

## Run locally

Use Node.js **22.13.0 or newer** and npm. This repository uses `package-lock.json`; use npm consistently.

```powershell
git clone https://github.com/AnasKhalid4/calculator-tools.git
Set-Location -LiteralPath 'calculator-tools'
npm ci
Copy-Item -LiteralPath '.env.example' -Destination '.env.local'
npm run dev
```

Open `http://localhost:3000`. Keep the terminal running while using the preview. `.env.local` is local configuration and must not be committed with secrets.

For the production artifact:

```powershell
npm run build
npm start -- --port 3001
```

Open `http://localhost:3001`. This starts a local Wrangler preview of the generated Worker. It does not publish the site.

## Stack and deployment scope

The project uses the Sites scaffold with **Vinext**, a Vite implementation compatible with Next.js App Router conventions, React 19, TypeScript, Tailwind CSS 4, Base UI/shadcn components, TanStack Query, Zod, and Decimal.js. The pages use server rendering and familiar `app/` routes, metadata functions, and React client components. This is a Vinext project, not a standard `next build` application.

Vite plus the Cloudflare plugin generates a Cloudflare Worker artifact in `dist/server`, with its own Wrangler configuration. `.openai/hosting.json` has no D1 or R2 bindings. The canonical domain is configured as https://realcosttools.online. Public deployment, DNS, remote databases, and hosting-account setup are not included in this repository. Refer to `docs/final-audit.md` for the build and preview checks actually performed.

The supplied product brief proposed Next.js/Vercel. A Vercel release requires a deliberate supported adapter or migration to a conventional Next.js build, followed by fresh server-rendering, metadata, headers, and browser checks. Do not assume this Worker artifact is a drop-in Vercel deployment.

## Commands and verification

| Command                    | Purpose                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------ |
| `npm run dev`              | Development server, normally port 3000                                               |
| `npm run build`            | Production client and Worker build                                                   |
| `npm start -- --port 3001` | Local production Worker preview                                                      |
| `npm test`                 | Deterministic engines, validation, storage, and selected component regression checks |
| `npm run typecheck`        | TypeScript validation                                                                |
| `npm run lint`             | Authored application lint checks                                                     |
| `npm run format`           | Repository formatter; review its diff before committing                              |
| `npm run qa:http`          | HTTP route and metadata checks; inspect its script options for the preview origin    |
| `npm run update:gas`       | Refresh the weekly EIA gas prices (no key needed)                                    |
| `npm run update:electricity` | Refresh the monthly EIA electricity prices everywhere they are used (no key needed) |
| `npm run waiting`          | Finished pages that aren't live yet; `-- check` builds and tests the site with all of them on |
| `npm run test:prices`      | Tries twelve price changes on every page                                              |
| `npm run test:automation`  | Plays the scheduled GitHub jobs through in a throwaway copy                          |

Vitest is limited to one worker to keep resource use modest. Browser QA used one isolated installed Edge session through an already bundled Playwright library when the in-app control tool was unavailable; no browser download was needed. The published automated suite does not require a Playwright installation. `?qa=1` enables the development accessibility observer. Automated accessibility checks complement keyboard and responsive review. Test counts and measured results belong in `docs/final-audit.md`, not an assumed quality score.

Generated, vendored `components/ui/**` and `hooks/use-mobile.ts` are excluded from Oxlint because the scaffold includes upstream violations. Authored calculator and page code remains linted.

## Architecture

- `lib/calculations/`: pure, schema-validated engines. Decimal arithmetic preserves precision until presentation. `shared.ts` contains common math and loan amortization.
- `lib/validation/`: Zod schemas and form normalization. Inactive mode fields are normalized so a blank hidden field cannot block the active calculation.
- `lib/defaults.ts`: editable example inputs with provenance comments. Example values are not market estimates.
- `lib/form-specs.ts`: field labels, units, hints, and groups.
- `lib/results.ts`: formats domain outputs for result panels, breakdowns, sensitivity, and worked examples. The explanatory examples call the same engines.
- `components/calculator/`: form state, deliberate submission, errors, saved scenarios, comparison, and result presentation.
- `lib/storage.ts`: versioned, validated browser storage with graceful failure when unavailable.
- `lib/catalog.ts`, `lib/content.ts`, `lib/editorial.ts`: tool directory, explanations, source registry, and trust pages.
- `app/`: server-rendered route content, metadata, sitemap, robots, error and 404 pages.
- `data/` and `public/reference/`: bundled electricity snapshot and the same-site reference response. TanStack Query loads reference data, never calculator values.
- `tests/`: independent golden vectors, edge cases, and regressions.

Client-side WebMCP tools expose validated calculation actions when supported by the browser. They use the same schemas and engines; running a calculation does not automatically save it.

## Data and privacy

Saved scenarios are opt-in and local to this browser profile, with a maximum of 50. Each record includes the tool, scenario name, inputs, input-quality choices, and creation time. Invalid records are discarded. Recent activity stores tool identifiers only. Remembered gas price, weeks, utilities, and electricity rate are optional preferences. The Privacy page provides a local-data deletion control.

Scenario comparison, copy summary, and print operate on calculated results. Financial values are not encoded into share URLs. Copying or printing is a deliberate user action that can expose values outside the browser if the user shares the output. The Contact form contains demo name, email, subject and message fields with sending disabled, as requested by the owner. There is no delivery backend.

Remote analytics and advertising are disabled. Feature flags are not consent or provider setup. Before adding a provider, review allowed event metadata, configure the integration, and update privacy disclosures. Never include raw income, debt, rent, vehicle values, trip details, appliance inputs, saved names, or report contents in analytics.

## Environment

| Variable                        | Meaning                                                                                  |
| ------------------------------- | ---------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`          | Canonical origin; local default is `http://localhost:3000`                               |
| `NEXT_PUBLIC_ALLOW_INDEXING`    | Defaults to `false`; indexing also requires an HTTPS non-local origin                    |
| `NEXT_PUBLIC_OPERATOR_NAME`     | Real public operator name; complete before launch                                        |
| `NEXT_PUBLIC_CONTACT_EMAIL`     | Optional real address; demo contact form requested for now                                    |
| `NEXT_PUBLIC_ADS_ENABLED`       | Defaults to `false`; no ad provider is configured                                        |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | Defaults to `false`; no remote analytics provider is configured                          |

The owner supplied the RealCostTools brand and https://realcosttools.online domain. Copy .env.example to the ignored .env.local to use that canonical origin with indexing disabled. The owner requested a demo contact form; no operator identity or working inbox is claimed. Verify DNS, hosting, HTTPS and public content before deliberately enabling production indexing and rebuilding. Do not invent author credentials, reviewers, ratings, or a working inbox.

## Price maintenance

`npm run update:gas` and `npm run update:electricity` read EIA's public pages, check them and rewrite the
data files. Calculators and guides both read those files, so one refresh updates every page. The scripts
stop without writing anything if a page has changed, a state is missing or a price looks impossible. Run
`npm test` afterwards. `docs/PUBLISHING.md` has the monthly steps, and `npm run check:sources` fails once
a newer release is out.

## Maintaining and extending the site

Read `docs/product-spec.md`, `docs/calculation-spec.md`, `docs/source-registry.md`, and `docs/seo-plan.md` before changing a model. A formula change needs a reproducible example, an independent expected result, a regression test, and an explanation in the correction log when material. Never hide a new modeling assumption in a display formatter.

To add a fifth calculator, add its catalog entry, schema, documented defaults, pure engine and independent fixtures first. Then add form specifications, a result adapter, source and methodology content, route metadata, and the directory/related-tool links. Extend storage and WebMCP tool validation deliberately. Run engine, storage, route, keyboard, accessibility, and responsive checks for the new flow.

Supabase is intentionally absent. Add a backend only for a concrete feature such as authenticated cross-device saving; doing so requires explicit data modeling, access controls, failure states, deletion/export behavior, privacy updates, and new security tests. It should not become a dependency for basic calculations.

Use npm run qa:http -- http://localhost:3001 --canonical-origin=https://realcosttools.online to check the production preview. It writes docs/qa-http-report.json.
On Windows, stop the running production preview before rebuilding; its watcher holds the dist folder open. The development server does not require a production build.



## U.S. SEO update — September 6, 2026

The four tools have purpose-specific titles, H1s, descriptions, server-rendered worked scenarios, focused FAQs, related links and in-page navigation. The brand is RealCostTools. Original storage keys remain stable so existing local scenarios still load.

- `docs/seo-research-and-30-day-plan.html`: sourced competitor review and realistic launch-relative 30-day plan.
- `docs/seo-keyword-map.csv`: 24 U.S. intent candidates and implemented page coverage. Volumes, organic difficulty and CPC are unverified.
- `docs/keyword-planner-import.csv`: one-column seed list for the owner's Keyword Planner export.
- `npm run check:seo`: checks launch configuration without publishing. In the local preview it intentionally reports indexing disabled. Operator identity and demo contact are visible follow-ups, not inferred permission gates.
- `npm run qa:http -- http://localhost:3001 --canonical-origin=https://realcosttools.online`: preview audit.
- After an authorized public release: `npm run qa:http -- https://realcosttools.online --canonical-origin=https://realcosttools.online --expect-indexable`.

Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` only if using the owner's URL-prefix verification token; DNS-based Domain-property verification needs no HTML token. Rebuild after environment changes. Production query variants remain crawlable and canonicalize to their clean tool path. No Search Console submission, public deployment or ranking result is claimed.

## Weekly SEO automation

**Not active.** A weekly Search Console report and a bounded metadata-experiment workflow exist only as local, uncommitted drafts (`.github/workflows/weekly-seo.yml`, `docs/weekly-seo-automation.md`, `scripts/setup-gsc-identity.sh`). They have never run: none of them is in Git, and the Google authentication they need has not been set up. The drafts were written for the 20-page site; it now has 38 pages. Nothing on the live site depends on them.
