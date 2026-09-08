# Search Console exports for the next SEO review

Prepared September 8, 2026. CSV files are enough for the analysis. Use your normal browser and existing Google account; no password or account access needs to be shared. Keep any downloaded ZIP intact if it contains several CSV files.

## Send these first

### 1. U.S. search performance

Open the RealCostTools property in Google Search Console, then **Performance → Search results**.

- Search type: **Web**.
- Date: **Last 3 months** (this includes all available launch data if the property has less history). Note the actual start/end dates and report's latest data date.
- Country filter: **United States**.
- Enable **Total clicks**, **Total impressions**, **Average CTR**, and **Average position**.
- Do not apply a query, page or device filter on this first export.
- Choose **Export → Download CSV**. Send the whole export, including Queries, Pages, Devices, Dates and Filters files when present.
- Suggested filename: `gsc-us-web-YYYY-MM-DD.zip` or the original CSV names.

This supplies observed queries, landing pages and search visibility. It does not supply keyword search volume or keyword difficulty. [Google Performance report documentation](https://support.google.com/webmasters/answer/7576553?hl=en), accessed September 8, 2026.

### 2. The same performance export for all countries

Remove only the United States filter and export again with the same date range and metrics. Include Countries when present. Suggested filename: `gsc-all-countries-web-YYYY-MM-DD.zip`.

Keep these two exports separate. The all-country report helps distinguish absent U.S. visibility from absent visibility everywhere. Do not sum overlapping exports.

### 3. Page indexing

Open **Indexing → Pages**, choose the whole-property view where available, and export the overview. Then open each reason in **Why pages aren't indexed** and export its example URL list, if the report offers one. Especially useful reasons include crawled/discovered but not indexed, duplicate/canonical issues, robots/noindex blocks and server errors.

Keep the reason name with each file. If there are no issues or no report data yet, say so; no need to manufacture an empty report. The exported examples are not necessarily a complete inventory. [Google Page indexing documentation](https://support.google.com/webmasters/answer/7440203?hl=en), accessed September 8, 2026.

## Also useful when available

| Report | What to provide | Why |
| --- | --- | --- |
| Sitemaps | Status, last-read date and discovered-page count for `https://realcosttools.online/sitemap.xml`; a CSV if offered, otherwise paste those values | Confirm Google has read the current sitemap |
| Core Web Vitals | Mobile and desktop overview/issue exports; or simply “No data available” | Identify measured real-user performance issues |
| Links | External links → top linking sites and top linked pages; export available lists | Establish observed referring-site and linked-page evidence |
| GA4, only if already installed and collecting | Landing-page, traffic-acquisition and event-count CSVs for the same period; state filters | Connect acquisition with actual calculator usage |

Google documents that a new or insufficiently sampled property can have no Core Web Vitals data. That is not a score of zero or proof that performance passes. [Core Web Vitals help](https://support.google.com/webmasters/answer/9205520?hl=en). The Links report is evidence of links Google reports, not a complete paid-provider backlink index. [Links help](https://support.google.com/webmasters/answer/9049606?hl=en). Both accessed September 8, 2026.

The app currently contains disabled, provider-free analytics hooks. A code hook alone does not mean GA4 events exist. There is no need to create a GA4 export if you have not configured collection.

## Account actions CSV files cannot perform

- If the canonical sitemap is not already submitted, add it in **Indexing → Sitemaps**. If it is already listed, report its current status; repeated submission is not the goal.
- Use **URL Inspection** for the rent and commute calculator/guide pairs. Paste each URL's indexed status, last crawl, whether indexing is allowed, and Google's selected canonical when shown. The live-test result is separate from the indexed record.
- Request indexing after checking a new or changed priority URL, where appropriate. A request does not guarantee indexing, and repeated requests for the same URL do not speed up crawling. [Google recrawl guidance](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl), accessed September 8, 2026.

Priority URLs:

1. `https://realcosttools.online/tools/rent-affordability-move-in`
2. `https://realcosttools.online/guides/apartment-move-in-costs`
3. `https://realcosttools.online/tools/commute-cost`
4. `https://realcosttools.online/guides/salary-increase-vs-longer-commute`

## How the files will be used

Store raw exports under ignored `reports/seo/imports/`, not in public assets or source control. Preserve dates, geography, filters, missing values and report lag. Google notes that unavailable values displayed as `~` or `-` may export as zero, so record any no-data message separately rather than treating every exported zero as a measurement.

First establish indexed-page and U.S. query baselines, then investigate genuine errors and which existing pages receive relevant impressions. Obtain per-page filtered query exports later if needed to examine overlapping intents. Do not make ranking claims from tiny samples, confuse average position with a fixed rank, or infer keyword demand from this site's impressions alone.
