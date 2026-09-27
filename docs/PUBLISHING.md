# Publishing a week — plain steps for the owner

You start every step yourself. Nothing runs on a schedule. Each week is one branch, published in
order. GitHub Actions does the checking and the push, and you watch it on GitHub.

## The weekly loop (owner decision, 27 Sep 2026)

### 1. Build the week (a Claude session)

Open a terminal in the project folder and start a session:

```bash
claude "Read docs/SESSION-PROMPT.md and follow section 2 in this repository."
```

(Or paste the same sentence into a new session in the Claude desktop app, Code tab, in this
folder. Research needs Chrome open with both profiles; if the session can't reach them, it stops
and says so.)

The session builds the next "planned" week from `docs/ROADMAP.md` on its own branch, runs the
section 7G quality gate with a fresh-eyes reviewer, and finally writes the **gate record**
`docs/releases/week-NN-gate.json`. It reports whether every gate passed. If anything failed or was
uncertain, the record says exactly what, and the week can't be published until a later session
fixes it and rewrites the record.

### 2. Before publishing, if data may have changed (SHIP DAY)

If a few days pass, or the report said a weekly source (such as the EIA gas price) will refresh,
run a SHIP DAY session first:

```bash
claude "Read docs/SESSION-PROMPT.md. SHIP DAY week NN"
```

It merges production in, refreshes time-sensitive data, re-runs the gate and rewrites the gate
record. (The publish checks refuse stale data anyway; this step is how you fix it.)

### 3. Publish

```bash
npm run publish:week -- request NN
```

Run it from the week branch (or any branch that has this version of the script). It checks, on
your PC:
- tracked files are clean;
- the week branch exists and isn't merged into GitHub's `main`;
- the previous week is published;
- sources are fresh and images exist;
- the merge is clean;
- the **gate record passes**: every gate is "pass" with evidence, 0 open review findings, and
  nothing changed after the check.

If all of that holds, it pushes one tag, `publish-request/week-NN`, to GitHub. Nothing else is
pushed from your PC.

Add `--dry-run` to see what it would do without pushing.

### 4. Watch it on GitHub

Go to GitHub → **calculator-tools** → **Actions** → **Publish week**. The run:

1. repeats every check above on a clean machine;
2. merges the week into `main` (`--no-ff`, "Publish week NN: <tool>");
3. sets today's New York date on the week's own pages only;
4. runs TypeScript, oxlint, the app tests, the SEO-automation tests, source freshness, the
   production build and a crawl of that build. **Any failure puts `main` back and pushes
   nothing**;
5. pushes `main` (Vercel deploys it) and tags `published/week-NN`;
6. waits up to 15 minutes for the new URLs to go live, then crawls the live site (200, canonical
   and metadata in `<head>`, indexable, sitemap, images).

The run's summary page shows the full log.
- **Green:** the week is live and checked.
- **Red:** GitHub emails you, and the summary says exactly why:
  - If it failed **before** the push, production is unchanged. Start a session to fix the week,
    then run `request` again. The tag becomes `publish-request/week-NN-2`; old tags are never
    deleted.
  - If the **live check** failed, the run opens a branch `fix/week-NN-live` from production and
    stops. Start a session to fix it on that branch. The automation never pushes production a
    second time.

### 5. After it is green

- Request Indexing in Search Console for the new URLs. **You do this by hand.**
- Update your local copy: `git switch main`, then `git pull --ff-only`.
- Start the next week (step 1).

## One-time checks before the first run

- GitHub → repository **Settings → Actions → General**: Actions allowed. Under "Workflow
  permissions", either setting works, because the workflow asks for write access itself. If
  `main` has a branch protection rule that blocks pushes, the push step fails safely; tell a
  session.
- The workflow makes its commits as the person who pushed the request tag (you). That way,
  Vercel treats them like your own pushes. Watch the first run's deploy in Vercel. If Vercel
  skips it, the live check waits 15 minutes, then fails with "Not live …" and opens no fix
  branch. Production would then hold commits that never deployed; tell a session.
- The workflow file `.github/workflows/publish-week.yml` reaches GitHub with the week branch.
  Week 01 is the first week that can use it.

## Publishing by hand (still available)

```bash
npm run publish:week -- NN
```

This is the original interactive flow on your PC. It runs the same checks, including the build
and the local crawl, and asks **"Push to production? (y/N)"**. It shows the gate record but
doesn't require it.

## Other commands

```bash
npm run publish:week -- status
```

Shows every week: planned, in progress, ready or published (with date).

```bash
npm run publish:week -- NN --dry-run
```

Shows the merge, date changes, checks and URLs, and changes nothing.

`--force` skips only the "previous week is published" check in the by-hand flow. `request` refuses
it; the workflow publishes in order only.

## If something goes wrong

- **"Merge conflict. Run SHIP DAY…"**: run a SHIP DAY session. It merges production into the
  week branch first.
- **"The gate record does not allow publishing…"**: the listed gates failed or the branch changed
  after the check. Start a session to fix the week and rewrite the record.
- **"Local main and origin/main differ"** (by-hand flow only): someone committed or pushed
  outside this flow. Ask a session to look before publishing.
- **Push failed after "y"** (by-hand flow): the merge and date commits are on your local `main`,
  and nothing reached GitHub. The script prints the three exact commands to run once the network
  or login issue is fixed.

The script is tested end to end in a throwaway copy (`npm run test:publish`). The tests cover the
gate record, `request`, `--yes` and the live check against a stand-in site. They never touch
GitHub.
