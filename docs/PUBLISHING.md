# How the site runs by itself

Since 28 December 2026 GitHub does the regular work. No AI and no computer has to be on.

| When | What GitHub does | What Anas does |
|---|---|---|
| Every day, 10:17 p.m. in Pakistan | Compares U.S. gasoline, residential electricity, annual natural gas and IRS mileage figures with the official sources. It tests and publishes verified gasoline and electricity changes | Check a warning if one arrives |
| Monday, 9:43 a.m. in Pakistan | Checks every live page and sends one email with one question | Replies with one number (one minute) |
| Right after his reply | Saves the number. When the rule in `docs/ROADMAP.md` is met, it puts the next finished page live, one a week | Requests indexing for that page (the email has the steps) |
| On the dates in `data/reminders.json` | Sends an email about something that needs a person, such as renewing the domain | Follows the steps in the email |

GitHub starts these jobs up to an hour late when it is busy. That is normal.

## What gets checked every day

- GitHub reads EIA's weekly [gasoline table](https://www.eia.gov/petroleum/gasdiesel/) and
  [monthly electricity tables](https://www.eia.gov/electricity/monthly/) every day, including weekends.
  It checks corrections for the same week or month too. An identical reading leaves the site alone.
- A new price must pass the date, unit, area, size and site checks. If a release arrives late,
  the last saved price keeps its date. GitHub tries again the next day. If EIA is still late after
  four days for gasoline or fourteen for electricity, GitHub opens a warning. An unexpected failed
  price check between releases also opens a warning.
- GitHub compares the [IRS notice](https://www.irs.gov/pub/irs-drop/n-27-02.pdf) and
  [rate history](https://www.irs.gov/tax-professionals/standard-mileage-rates) with the saved 2027
  mileage rates. The history may still show 2026 in December. From January it must agree too.
  It also compares all the saved [annual residential natural gas prices](https://www.eia.gov/dnav/ng/ng_pri_sum_a_EPG0_PRS_DMcf_a.htm).
  If either check fails, it asks for a review. Never approve a tax change just because a file changed.
  Review dates, categories and units first, then update the verified reference and tests together in
  `scripts/lib/reviewed-sources.mjs` and `tests/reviewed-sources.test.ts`.
- Before a weekly release, GitHub checks sources again. A waiting page needs a successful check for each
  source listed in its `sources` field, even if the stored date looks current. An unrelated page can
  still qualify. Annual natural gas is an extra alert. Before a new guide relies on it, register its
  source and expiry in `data/source-schedule.json` and include it in the guide's waiting entry.
- Laws, fares, benefits, appliance specifications and other figures outside these checks still need
  their own dated review. Use the reminders and each page's last safe publication date. A scheduled
  run can finish while holding a price for review, so read open warnings as well as Actions.

## The Monday email (one minute)

1. Open the email **Monday check: reply with one number**.
2. Open the Search Console link in it and look for the number beside **Indexed**.
3. Reply with only that number, for example `12`. An answer comes back within a few minutes, or
   about 20 when a page goes live.

Wrote the wrong number? Reply again the same day. The new number replaces the old one.

Two other words work as a reply: `pause` stops new pages, `resume` starts them again. Prices keep
refreshing either way.

If the email doesn't come, open the repository on github.com and look under **Issues**. The question is
there too, and a comment there works like a reply. Check that emails are on at
https://github.com/settings/notifications ("Participating, @mentions and custom": Email).

## If an email says something needs attention

A failed check stops that release. If a site check fails after a push, GitHub tries to undo that push.
Read the warning to see whether the live site needs attention.

1. Read the first lines. Often it says you don't have to do anything.
2. Otherwise copy the grey box in the message into an AI assistant that can open GitHub.

**A price changed a lot:** the message has a link to compare it with the official page and says which
button to press if it's right.

**Undo a release by hand:** vercel.com → the project → Deployments → the one before → **Instant Rollback**.
After that, new versions don't go live until you press **Undo Rollback** there, so do it only in an
emergency.

**Stop everything:** github.com → the repository → Actions → choose the job on the left → **⋯** →
**Disable workflow**.

## How it works (for whoever changes it)

| Job | Workflow | Script |
|---|---|---|
| Prices | `.github/workflows/refresh-prices.yml` | `scripts/refresh-prices.mjs` |
| Monday email, reminders, live check | `monday-check.yml` | `scripts/monday-check.mjs` |
| His reply, publishing a waiting page | `monday-reply.yml` | `scripts/monday-reply.mjs` |
| Telling Bing about a push made by hand | `indexnow.yml` | `scripts/indexnow.mjs` |
| Trying all of it without effect | `rehearsal.yml` | the same scripts with `REHEARSAL=1` |

- **One release at a time:** check the live site, change the data files, run every check in
  `scripts/release.config.mjs`, push, wait until the live sitemap shows it, tell Bing, crawl the live site,
  and revert the commit if that crawl fails twice more (`scripts/lib/release.mjs`).
- **Only `data/` and `public/reference/` change** in an automatic release.
- **A price that jumps** more than 20% (gas) or 15% (electricity) for the U.S. waits for a person.
- **Only the owner's comments count,** and only the digits in the first line are read.
- **Tests:** `npm run test:automation` plays every case through in a throwaway copy, also late prices, a
  failed deploy and a wrong live page. To run the jobs on GitHub's machines without publishing, push to
  the branch `rehearsal/jobs`.

## Adding a finished page to the waiting list

A calculator or guide is hidden until its address is in `data/public-pages.json`. The code can be on
`main` long before: the site doesn't serve it, list it or link to it (`lib/public-pages.ts`).

1. Build the page as usual (`docs/ADD-A-TOOL-CHECKLIST.md`). Links to it from other pages can go in now;
   they show up when it goes live. In a guide, use
   `published: publishedOn("/guides/<slug>") ?? "<the day it was finished>"`.
2. Add it to `data/waiting-pages.json` in the place where it should go live:
   - `paths`: a calculator with its methodology page, or a guide;
   - `sources`: ids from `data/source-schedule.json` that must be current on the day;
   - `publishBy`: the last day its other facts hold without a new check. After that day it is skipped;
   - `needs`: pages that must be live first.
3. If it shows a gas or electricity price, add it to that source's `pages` in `data/source-schedule.json`
   and run `npm run test:prices`. It must say "Nothing breaks", because nobody rewrites a sentence later.
4. Run `npm run waiting -- check`. It builds the site with every waiting page on, runs all checks and puts
   the files back. `npm run waiting -- on` and `off` let you look at the pages in a browser.
5. Commit and push. `npm run waiting` shows the list and why a page still waits.

## By hand

```bash
npm run update:gas
npm run update:electricity
npm test
```

These refresh the prices on your computer. Set the date of the changed pages in `data/public-pages.json`,
commit and push; Vercel puts `main` live within a few minutes.

To put a page live without waiting for the rule, move its addresses from `data/waiting-pages.json` to
`data/public-pages.json` with today's New York date in `modified` and `published`, run every check, and
push. Do that only when Anas asks for it.
