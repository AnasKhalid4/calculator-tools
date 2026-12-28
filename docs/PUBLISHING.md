# How the site runs by itself

Since 28 December 2026 GitHub does the regular work. No AI and no computer has to be on.

| When | What GitHub does | What Anas does |
|---|---|---|
| Every weekday, 10:17 p.m. in Pakistan | Looks whether new gas or electricity prices are due. If they are, it fetches them, checks the whole site with them and puts them live | Nothing |
| Monday, 9:43 a.m. in Pakistan | Checks every live page and sends one email with one question | Replies with one number (one minute) |
| Right after his reply | Saves the number. When the rule in `docs/ROADMAP.md` is met, it puts the next finished page live, one a week | Requests indexing for that page (the email has the steps) |
| On the dates in `data/reminders.json` | Sends an email about something that needs a person, such as renewing the domain | Follows the steps in the email |

GitHub starts these jobs up to an hour late when it is busy. That is normal.

It is free. The repository can be made private again at any time and everything keeps working: a private one
gets 2,000 free minutes a month, and these jobs need about 200.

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

Nothing broken is ever left on the site: a page or price that fails a check isn't published, and one that
turns out wrong after publishing is taken back. So there is no hurry.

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
  failed deploy and a wrong live page. To run the jobs on GitHub's machines without publishing, push a
  branch named `rehearsal/<anything>` and delete it afterwards.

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
