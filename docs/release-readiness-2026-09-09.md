# Combined readiness release — September 9, 2026

Prepared for one production push to the existing Vercel/Nitro project. The owner explicitly chose to keep `anaskhalid40400@gmail.com` for this release and defer GA4 account setup and domain email. No new hosting project, paid service, DNS changes or recurring deployment workflow was introduced.

## Changes

- Car comparisons whose usable life is shorter than the horizon now display **Comparison incomplete**. They withhold the cheaper-option headline, monetary advantage, monthly difference and sensitivity results. The explanation remains visible on screen and in the print content; copied summaries and saved comparison cells also preserve the incomplete status. Valid comparison arithmetic is unchanged.
- Resale sensitivity labels show the actual decrease, capped at the replacement's entered ending value. A $500 residual produces a $500 stress test; a zero residual produces a $0 change.
- Public identity is **Anas Khalid**. The Contact page has a mailto link, address-copy action and concise instructions. About, Contact, corrections, accessibility and privacy describe the same route. The disabled demo form and obsolete demo-policy wording are removed. No email-delivery or historical response-time claim is invented.
- Optional GA4 integration is prepared but **disabled**. User-edited calculator starts, valid/incomplete calculations, related-tool navigation and scenario actions use a whitelist of event/tool identifiers. Default examples, unchanged submissions and scenario loads are excluded from completion events. There is no real GA4 stream ID and no claim that usage events have been received. See [activation instructions](usage-tracking-setup.md).

## Validation before publication

| Check | Observed result |
| --- | --- |
| Vitest | 129 passed across 9 files; includes car display/copy, original calculator benchmarks, consent and event-boundary regressions |
| Node SEO automation tests | 20 passed; workflow remains inactive |
| Final name/contact copy follow-up | 8 relevant contact/guide tests passed |
| TypeScript and targeted lint | Passed |
| Source freshness | 52 consistent EIA reference rows; no data refresh required |
| Local Vercel/Nitro production build | Exit 0; log in ignored `reports/readiness-build-2026-09-09.log` |
| Built-output HTTP crawl | 25 pages, 25 sitemap URLs, 8 query-canonical cases, 25 internal paths and 6 assets; zero failures; observed `2026-09-08T21:16:03.863Z` |
| Mobile/browser checks | 390px incomplete car result; copied summary; valid/incomplete saved comparison; $500 capped sensitivity; 320px contact layout, white-on-green action and clipboard fallback |
| Generated production handler | Served locally; confirmed Anas Khalid, email link/copy, no GA script, incomplete car output and no returned warning/error console entries in the inspected tab |

The built-output crawl targets `127.0.0.1:3001` with production canonical/indexing settings. It is **not** a live-site crawl. Production deployment status and a fresh public crawl must be checked after the single push. Those observations are recorded separately in the local project continuity notes; do not treat a passing local build as proof of deployment.

## Observation period and remaining boundaries

Observe Search Console for roughly 14 days after the release before drawing conclusions from this new site's small search sample. A sitemap discovery count is not an indexed-page count; PageSpeed lab scores are not field Core Web Vitals. Search Console can show search impressions, clicks and query expansion while GA4 is deferred, but it cannot supply calculator usage/completion counts.

Avoid repeated cosmetic rebuilds or automatic SEO rewrites during the observation period. Address a confirmed outage or correctness problem if one appears. No future ranking, data volume, absence of incidents or hands-free monitoring is promised.

The Gmail inbox is owner-supplied. A future `contact@realcosttools.online` address must be configured and tested before replacing it. Namecheap forwarding MX records were observed, but alias existence and delivery were not verified. No test emails were sent by this agent.
