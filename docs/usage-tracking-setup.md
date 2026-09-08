# Optional usage tracking

September 8, 2026: the owner explicitly deferred GA4 account setup. The integration is prepared but **collection remains disabled**. Search Console measures search impressions/clicks separately; it does not count calculator completions. No GA4 reporting or event receipt has been verified.

## Activation when the owner is ready

1. Create the owner's GA4 property and a Web data stream for `https://realcosttools.online`. Retain the public Measurement ID (`G-…`). No API secret, password, service-account key or billing integration is needed by this site.
2. Turn **Enhanced measurement off** on that stream. This site sends manual page views and a restricted event list. Automatic form, search, outbound-link and history tracking would defeat that restriction or duplicate events. Keep Google signals, advertising personalization and user-provided-data collection disabled. Use a short event-data retention setting appropriate to the reporting need.
3. Set `NEXT_PUBLIC_GA4_MEASUREMENT_ID` to the real ID and `NEXT_PUBLIC_ANALYTICS_ENABLED=true` for the **Vercel Production environment only**. Keep local and preview environments disabled. These are public build settings: activating later needs a later deployment. Do not silently spend another build while the owner has requested a pause.
4. In a fresh production browser, confirm there are no Google tag or analytics collection requests before permission. Decline analytics and calculate: the tool must work and still send no events.
5. Allow analytics. In network tools and the owner's GA4 Realtime report, verify one `page_view` per route, a `tool_view` on calculator routes, and the events below. Confirm the real stream ID. Use fictional inputs and inspect payloads: no input values, scenario names, contact messages, URL query strings or fragments may appear. Current automated tests use a mocked tag, so these live checks remain necessary.
6. Verify that withdrawing permission stops collection, removes this integration's accessible GA cookies, and keeps the calculators working. Do Not Track and Global Privacy Control must prevent loading even after earlier permission.
7. Register event-scoped `tool_id` and `target_tool_id` custom dimensions for reports. Mark `calculation_complete` as a key event if useful. Check receipt before calling setup complete; blocked scripts, declined consent and browser privacy settings mean counts will not cover every visitor.

## Event definitions

| Event | Trigger | Interpretation |
| --- | --- | --- |
| `page_view` | Consented visit to one of the public page-registry paths, or a route change | Manual; no automatic history tracking |
| `tool_view` | A consented calculator page view | Not a calculator start |
| `calculator_start` | First input edit or nonempty preference load in the current tool session/reset cycle | One per cycle; inputs are never parameters |
| `calculation_complete` | Valid manual submission after user edits, with a different input snapshot from the last submitted/saved-loaded scenario | Default examples, unchanged resubmits and loads are excluded |
| `calculation_incomplete` | Edited car submission whose usable life does not cover the comparison horizon | Do not treat this as a completed decision |
| `calculation_error` | Submission rejected by input validation | No invalid value or error message is sent |
| `related_tool_click` | Calculator's contextual related-tool link clicked | `tool_id` is origin; `target_tool_id` is destination |
| `scenario_save` / `scenario_compare` | Local save succeeds / two scenarios selected | No names, dates, IDs or values transmitted |
| `copy_summary` / `print_result` | User invokes the action | Action intent; does not prove clipboard or printer success |

The only custom parameters are whitelisted tool IDs. Manual page location uses known public paths; external referrers are reduced to origins. No events are replayed from before consent. Google processes normal request/browser information and cookies after acceptance; this is not anonymous or tracker-free measurement. The privacy notice reflects whether the integration is actually configured.

Public operator identity is maintained in `data/public-site.json`, with owner-confirmed contact details. Contact is an email-app link and address-copy fallback; it does not operate an email delivery backend or claim that a message was sent.

## First-party references (accessed September 8, 2026)

- [Google: manual page views](https://developers.google.com/analytics/devguides/collection/ga4/views)
- [Google: Enhanced measurement](https://support.google.com/analytics/answer/9216061)
- [Google tag consent setup](https://developers.google.com/tag-platform/security/guides/consent)
- [Google Analytics configuration reference](https://developers.google.com/analytics/devguides/collection/ga4/reference/config)

Implementation is prepared from these documented controls. Live collection is **NOT VERIFIED** until the owner supplies a real stream and activation checks pass.
