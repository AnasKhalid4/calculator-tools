# Being quoted by ChatGPT, Claude, Copilot, Perplexity and Google's AI answers

Anas's goal: when someone asks an AI assistant for this kind of calculation, it recommends
RealCostTools. Written 28 December 2026 from what each company says itself, not from SEO blogs.

**Nobody can promise the top place.** OpenAI says there is no way to guarantee it. What we control is
whether they can find us, read us, trust the numbers and quote a clear answer.

## How each one finds pages

| Assistant | Where its links come from | Where we stand on 28 December 2026 |
|---|---|---|
| Google AI Overviews and AI Mode | Google's own index. The page must be indexed, and the site must be set to "Include" in Search Console under Settings → Search generative AI | Set to Include. Most pages aren't indexed yet, so this waits for the recovery |
| ChatGPT | Its own crawler (OAI-SearchBot) and other search providers. It names relevance, recency and what the person wants to do | Allowed in `robots.txt` |
| Copilot | Bing | DuckDuckGo, which uses Bing's results, lists at least ten of our pages. Bing Webmaster Tools isn't set up yet |
| Claude | Its own crawlers (Claude-SearchBot, Claude-User) | It opened the space heater guide and answered correctly from it. Two searches for our name didn't find us |
| Perplexity | Its own crawler (PerplexityBot) | Allowed in `robots.txt`; not tested |

`robots.txt` lets every crawler read everything except internal page data. Keep it that way.

## Ten rules for every page

1. The title, the main heading and the first sentence name the question in plain words.
2. The first two sentences answer it, with the number, its unit and its date.
3. Every section heading is a question or says exactly what follows. No slogans, no "Overview".
4. Each answer makes sense when it's copied out alone: it names the price, the month and the source.
5. The first sentence of an answer is the answer. Explanations come after it.
6. There is a table people can look themselves up in, with figures the first page of Google doesn't have.
7. Nothing important sits behind a click, only in a picture or only in a PDF.
8. Every figure has an official source and the date we checked it. Prices are the newest release.
9. The page says who it's for and what it leaves out, and links to the right calculator for the next
   question.
10. One page per question. Never a second page for another wording of the same question.

`tests/clarity.test.ts` and `scripts/qa-http.mjs` check rules 2, 3, 5 and 7. The rest need a person.

## What we don't do, and why

- **llms.txt or special files for AI.** Google says Search doesn't use them, and the crawler pages of
  OpenAI and Perplexity don't ask for one.
- **Writing in a special style for AI, or cutting text into small pieces.** Google says neither is needed.
- **Pages for every wording of a question.** Google treats that as spam.
- **Paid or fake mentions and reviews.** Real mentions count: people and sites that link because the table
  is useful.

## One thing for Anas: Bing Webmaster Tools (about 5 minutes, free)

1. Open https://www.bing.com/webmasters and sign in with his Google account.
2. Choose **Import from Google Search Console** and allow it.
3. Pick `realcosttools.online` and finish the import. Check that the sitemap is listed.

After a few days the **AI Performance** report shows which pages Copilot and Bing's AI answers quote.

## The monthly check (first Monday)

Ask each assistant these ten questions with web search on, in a new chat, and count how many answers link
to us. Write the count below. Ask them the same way every month.

1. How much does it cost to run a 1,500-watt space heater for 8 hours in Ohio?
2. Which states have the most expensive electricity right now, and what does it cost to run a dryer there?
3. How much gas money should I give a friend for a 2-hour drive?
4. Is it cheaper for a family of four to drive or fly 800 miles?
5. How much of a raise do I need to make up for a commute that's 20 miles longer each way?
6. How much rent can I afford at $22 an hour?
7. How much cash do I need to move into a $2,500 apartment in Boston?
8. Is a $4,500 transmission repair worth it, or should I buy another car?
9. $65,000 a year is how much an hour if I work 45 hours a week?
10. What does a load of laundry cost in an electric dryer compared with a gas dryer?

| Date | ChatGPT | Claude | Copilot | Perplexity | Google AI Mode | Note |
|---|---:|---:|---:|---:|---:|---|
| 4 Jan 2027 | | | | | | First check |
| 1 Feb 2027 | | | | | | |
| 1 Mar 2027 | | | | | | |

Also look at Google Analytics → Traffic acquisition for visits from chatgpt.com, claude.ai,
copilot.microsoft.com, perplexity.ai and gemini.google.com.

## Pages these rules come from (read 28 December 2026)

- Google: Optimizing your website for generative AI features on Google Search
  (https://developers.google.com/search/docs/fundamentals/ai-optimization-guide, updated 2 December 2026)
- OpenAI: Overview of OpenAI crawlers (https://developers.openai.com/api/docs/bots); ChatGPT search
  recommendation, ranking, and personalization (https://help.openai.com/en/articles/20001763); ChatGPT
  Search (https://help.openai.com/articles/9237897)
- Anthropic: Does Anthropic crawl data from the web
  (https://support.claude.com/en/articles/8896518)
- Perplexity: Perplexity crawlers (https://docs.perplexity.ai/docs/resources/perplexity-crawlers)
- Microsoft: Optimizing your content for inclusion in AI search answers
  (https://about.ads.microsoft.com/en/blog/post/october-2025/optimizing-your-content-for-inclusion-in-ai-search-answers)
- IndexNow: Documentation (https://www.indexnow.org/documentation)
