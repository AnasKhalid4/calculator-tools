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
