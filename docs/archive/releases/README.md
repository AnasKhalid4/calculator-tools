# Release manifests: `docs/releases/week-NN.json`

Each week branch (`content/week-NN-<slug>`) carries one manifest. `npm run publish:week -- NN`
reads it **from the week branch** before merging. Research notes for the same week live beside
it in `week-NN-<slug>.md`.

```json
{
  "week": "01",
  "slug": "trip-gas-cost",
  "branch": "content/week-01-trip-gas-cost",
  "tool": "Trip gas cost calculator",
  "urls": [
    "/tools/trip-gas-cost",
    "/methodology/trip-gas-cost",
    "/guides/example-guide-slug"
  ],
  "files": ["lib/calculations/trip-gas.ts", "lib/example-guide.ts", "data/eia-gasoline-weekly.json"],
  "dates": {
    "publishedFields": ["lib/example-guide.ts"],
    "publicPages": ["/tools/trip-gas-cost", "/methodology/trip-gas-cost", "/guides/example-guide-slug"]
  },
  "timeSensitiveSources": [
    { "id": "eia-gasoline-weekly", "cadence": "weekly (Mondays)", "recheck": "ship day" }
  ],
  "images": ["public/images/guides/example-guide-slug.webp"]
}
```

| Field | Used by the script | Meaning |
|---|---|---|
| `tool` | yes | Name in the merge message "Publish week NN: <tool>" and the tag message. |
| `urls` | yes (printed) | Every new or changed public URL, for the summary and the SHIP DAY live check. |
| `files` | no | Human list of the release's files. |
| `dates.publishedFields` | yes | Files that each contain **exactly one** `published: "YYYY-MM-DD"`. Set to the publish date. That field drives the page's "Published" line and JSON-LD `datePublished`/`dateModified`. |
| `dates.publicPages` | yes | Paths in `data/public-pages.json` whose `modified` (sitemap `lastmod`) is set to the publish date: the release's new pages and any existing page whose content this release changed. |
| `timeSensitiveSources[].id` | yes | Ids from `data/source-schedule.json`. Publishing stops if any is stale ("Run SHIP DAY for week NN first"). `cadence`/`recheck` are notes for SHIP DAY. |
| `images` | yes | Paths that must exist on the week branch. |

The script never changes "Sources checked", "Last checked" or "Reviewed" dates, and never touches
pages that are not listed. Dates use the America/New_York calendar date
(`scripts/publish-week.config.mjs`, `timeZone`).

## Gate record: `docs/releases/week-NN-gate.json`

The build (or SHIP DAY) session writes this **last**, in a commit of its own, after the section
7G quality gate. `npm run publish:week -- request NN` and the GitHub workflow (`--yes`) publish
only if it passes; the owner's interactive `npm run publish:week -- NN` shows it but does not
require it.

```json
{
  "week": "01",
  "checkedCommit": "<full hash of the week-branch commit the gates were checked on>",
  "checkedOn": "2026-10-03",
  "gates": [
    { "id": "checks-and-build", "status": "pass", "evidence": "tsc, oxlint, 175 app tests, 20 SEO tests, freshness, build: all green" },
    { "id": "local-crawl", "status": "pass", "evidence": "reports/qa-week-01.json: 45 pages, 0 failures, metadata in <head>" },
    { "id": "numbers-traced", "status": "pass", "evidence": "every figure listed in week-01-trip-gas-cost.md with its test or source" },
    { "id": "quality-gate-7g", "status": "pass", "evidence": "all 7G boxes ticked in the release notes" },
    { "id": "fresh-eyes-review", "status": "pass", "evidence": "subagent review against 7G and the top 3 competitors; 6 findings fixed" },
    { "id": "fresh-data", "status": "pass", "evidence": "EIA weekly gasoline re-read 3 Oct: week of 29 Sep is the latest" },
    { "id": "images", "status": "pass", "evidence": "all 3 hero images exist at every size; no placeholders" },
    { "id": "claims-verified", "status": "pass", "evidence": "no [UNKNOWN] or unverified claim on any page or left open in the notes" }
  ],
  "freshEyesReview": { "openFindings": 0, "findingsFixed": 6, "summary": "one line" }
}
```

The script refuses to publish when:
- the record is missing;
- a required gate (`requiredGates` in `scripts/publish-week.config.mjs`) is absent;
- any gate is not `pass`, or is `pass` without evidence;
- `freshEyesReview.openFindings` is not `0`;
- anything other than the record itself changed on the branch after `checkedCommit`.

The script re-checks source freshness and images itself at publish time, whatever the record
says.
