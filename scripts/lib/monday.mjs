// The words of the Monday message and of the answers to his reply. Short, plain English.
import { gate, readyPages } from "./queue.mjs";

export const origin = "https://realcosttools.online";
const property = "sc-domain%3Arealcosttools.online";
export const countLink = `https://search.google.com/search-console/index?resource_id=${property}`;
export const inspectLink = `https://search.google.com/search-console?resource_id=${property}`;

export const mondayTitle = "Monday check: reply with one number";
export const mondayIntro = [
  "Every Monday the site asks you one question here, and GitHub emails it to you.",
  "**How to answer:** reply to the email, or write a comment here, with only the number, for example `12`.",
  "Two other words work too: `pause` stops new pages from going live, and `resume` lets them go live again.",
].join("\n\n");

const day = (iso) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso + "T12:00:00Z"));
/** "2026-10" → "October 2026". */
const month = (period) => day(period + "-01").slice(2);
const times = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** Where the rule for new pages stands, in one or two sentences. */
export function whereWeStand(history, paused) {
  const { open, rises, falls, held } = gate(history);
  if (paused) return "New pages are paused. Reply `resume` to start them again.";
  if (open) return "New pages may go live, one a week.";
  const last = history.at(-1);
  const half = Math.ceil(last.pages / 2);
  const now =
    history.length < 2
      ? "This is the starting number."
      : falls
        ? `The number fell ${falls === 1 ? "this week" : `${falls} weeks in a row`}.`
        : rises
          ? `The number has gone up ${times(rises, "week", "weeks")} in a row.`
          : `The number has held for ${times(held, "week", "weeks")}.`;
  return `${now} New pages start after four weeks up in a row, or after four weeks without a fall once ${half} of our ${last.pages} pages are in Google.`;
}

export function mondayMessage(data) {
  const { history, waiting, livePages, gas, electricity, freshness, problem, today } = data;
  const fresh = new Set(freshness.filter((r) => r.ok).map((r) => r.id));
  const live = new Set(livePages.map((p) => p.path));
  const { ready, blocked } = readyPages(waiting.pages, { today, live, fresh });
  const last = history.at(-1);
  return [
    `**How many of our ${livePages.length} pages are in Google today?** (Last number: ${last.indexed}, on ${day(last.date)}.)`,
    `1. Open ${countLink}\n2. Look for the number beside **Indexed**.\n3. Reply to this email with only that number, for example \`${last.indexed + 1}\`.`,
    "**The site this week**",
    [
      problem
        ? "- Site check: **found a problem.** You get a separate message about it."
        : `- Site check: all ${livePages.length} pages work.`,
      `- Gas price: week of ${day(gas.sourcePeriod)}. Electricity price: ${month(electricity.sourcePeriod)}.`,
      `- ${whereWeStand(history, waiting.paused)}`,
      !waiting.pages.length
        ? "- Every finished page is live. From now on the number is only for your own record."
        : ready.length
          ? `- Next page: ${ready[0].name} (${times(ready.length, "page is", "pages are")} ready).`
          : "- No finished page is ready to go live.",
      ...blocked.map(({ page, why }) => `- ${page.name} has to wait: ${why}.`),
    ].join("\n"),
  ].join("\n\n");
}

export const unclear =
  "I couldn't find one number in the first line. Please reply with only the number beside **Indexed**, for example `12`.";
export const tooHigh = (count, pages) =>
  `${count} looks too high, because the site has ${pages} pages. Please check the number beside **Indexed** and reply again.`;

export function saved({ history, corrects, paused }) {
  const [before, last] = [history.at(-2), history.at(-1)];
  return `Saved: ${times(last.indexed, "page", "pages")} in Google${before ? `, after ${before.indexed} on ${day(before.date)}` : ""}.${corrects ? " This replaces the number you gave earlier this week." : ""} ${whereWeStand(history, paused)}`;
}

export function published(page) {
  const main = page.paths[0];
  return [
    `**${page.name} is live:** ${origin}${main}`,
    "One thing only you can do, so Google finds it sooner:",
    `1. Open ${inspectLink}\n2. Paste \`${origin}${main}\` into the box at the top and press Enter.\n3. Press **Request indexing** and wait until it says the request was added.`,
  ].join("\n\n");
}
