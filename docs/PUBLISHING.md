# Publishing a week — one command, no Claude needed

Owner decision, 27 Sep 2026: publishing is plain terminal commands. No Claude, no schedule, no
GitHub Actions needed.

## The command

Open a terminal in the project folder. Switch to the week's branch (it carries the newest copy of
the script), then publish:

```bash
git switch content/week-NN-<slug>
```

```bash
npm run publish:week -- NN
```

For example, `npm run publish:week -- 01`. Once week 01 is live, `main` has the script too, so the
command works from any branch.

It does everything, in this order, and stops at the first problem:

1. **Checks:**
   - no uncommitted changes to tracked files;
   - your `main` equals GitHub's;
   - the week branch exists and isn't published yet;
   - the previous week is published.
2. **Data and images:** the week's time-sensitive data (for example the weekly EIA gas price) is
   still current, and every image exists. Otherwise: *"Run SHIP DAY for week NN first."*
   Nothing is changed.
3. **Merge:** the week branch goes into `main`.
4. **Date:** today's New York date goes on the week's own pages only.
5. **Verify:** TypeScript, oxlint, the app tests, the SEO tests, source freshness, the
   production build, and a crawl of the built site. This takes several minutes. **If anything
   fails, `main` is put back exactly as it was and nothing is pushed.**
6. **Ask** "Push to production? (y/N)". Type `y` and press Enter. Vercel deploys from GitHub,
   and the week is tagged `published/week-NN`.
7. **Live check:** it waits up to 15 minutes for the new pages to appear on
   realcosttools.online, then checks each one (page loads, canonical, indexable, sitemap,
   images).

When it prints "Week NN is live and checks out", you're done. Request Indexing in Search Console
for the printed URLs, by hand.

## Useful extras

```bash
npm run publish:week -- NN --dry-run
```

Shows exactly what would happen and changes nothing. Run it first if you're unsure.

```bash
npm run publish:week -- status
```

Lists every week: planned, in progress, ready or published (with date).

## If it stops

- **"Run SHIP DAY for week NN first"**: some data is out of date or an image is missing. Nothing
  was changed. The data has to be refreshed from its official source on the week branch (a
  Claude session does this), or the image added, before this week can go live. The command
  won't publish outdated numbers.
- **"Check failed: …"**: a test or the build failed. `main` is unchanged and nothing was pushed.
  The week branch needs a fix.
- **"Merge conflict"**: production changed in a way that clashes with the week branch. The
  branch needs production merged in first (SHIP DAY).
- **"Local main and origin/main differ"**: run `git switch main`, then `git pull --ff-only`, and
  try again.
- **"Push failed"**: nothing reached GitHub. The script prints the three exact commands to run
  once your connection or login works.
- **"Week NN WAS PUBLISHED, but the live check found a problem"**: the site is live but
  something looks wrong, or Vercel hasn't deployed yet. Look at the listed pages in your browser
  and check the Vercel dashboard. Don't run the command again for this week; it is already
  published.

## Dates to know

- **23 Oct 2026:** EIA's next electricity release is due, and the electricity calculator's data
  becomes stale that day. From then, **every** publish stops at the source-freshness check until
  that data is refreshed (`data/eia-residential-electricity-rates.json`, a Claude session or an
  EIA API key). There is no API key; the owner chose not to register one on 27 Sep 2026.
- Weeks with weekly data (week 01, EIA gas price) go stale every Monday or Tuesday after they are
  built. Publish them soon after they are built or refreshed.

## Optional: publishing through GitHub Actions

`npm run publish:week -- request NN` pushes a `publish-request/week-NN` tag, and the "Publish week"
workflow (`.github/workflows/publish-week.yml`) does the same steps on GitHub. It needs the gate
record `docs/releases/week-NN-gate.json` that a Claude build session writes (format:
`docs/releases/README.md`). It has never run on GitHub. The one command above doesn't need any
of this.

The script is tested end to end in a throwaway copy (`npm run test:publish`). The tests never
touch GitHub.
