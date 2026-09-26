# Publishing a week — plain steps for the owner

You publish; Claude never does. Each week is one branch, merged in order.

## Before a week can go live

Start a Claude session with **"SHIP DAY week NN"**. That session:

1. merges the latest production into the week branch and fixes any conflicts,
2. re-checks the week's time-sensitive data (for example the weekly EIA gas price) and refreshes
   it if a newer release is out,
3. confirms the images exist,
4. then tells you: **Ready. Run: `npm run publish:week -- NN`**.

## Publishing

In a terminal in the project folder, on any branch, with no uncommitted changes to tracked files:

```bash
npm run publish:week -- NN
```

The script:

1. checks the working tree is clean, production (`main`) equals GitHub, the week branch exists and
   isn't merged, and the previous week is published;
2. stops with "Run SHIP DAY for week NN first" if data is stale or an image is missing;
3. merges the week branch into `main` (message "Publish week NN: <tool>");
4. sets today's date (New York time) on the week's own pages only;
5. runs every check and the production build (several minutes) — if anything fails, it puts
   `main` back exactly as it was and tells you what failed;
6. shows a summary and asks **"Push to production? (y/N)"**. Type `y` to publish. Anything else
   puts `main` back and pushes nothing.

After `y`, Vercel deploys from GitHub as usual, and the script tags the release
`published/week-NN`.

Then tell the SHIP DAY session **"published"**. It checks every new URL on the live site and asks
before requesting indexing in Search Console.

## Other commands

```bash
npm run publish:week -- status
```

Shows every week: planned, in progress, ready or published (with date).

```bash
npm run publish:week -- NN --dry-run
```

Shows what would happen (merge, date changes, checks, URLs) and changes nothing.

`--force` skips only the "previous week is published" check. Use it only when you have decided to
publish out of order.

## If something goes wrong

- **"Merge conflict. Run SHIP DAY…"** — start a SHIP DAY session for that week; it merges
  production into the week branch first.
- **"Local main and origin/main differ"** — someone committed or pushed outside this flow. Ask a
  session to look before publishing.
- **A check failed** — nothing was pushed and `main` is unchanged. Ask a session to fix the week
  branch.
- **Push failed after "y"** — the merge and date commits are on your local `main` and nothing
  reached GitHub. The script prints the three exact commands to run (push, tag, push the tag)
  once the network or login issue is fixed. Use them as printed: the tag message ends with the
  publish date, which `status` reads.

The script is tested end to end in a throwaway copy (`npm run test:publish`); it never touches
GitHub during tests.
