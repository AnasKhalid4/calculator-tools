// The rule for new pages and the waiting list, as plain functions. The rule is explained in
// docs/ROADMAP.md; the counts are in data/index-history.json, the list in data/waiting-pages.json.
export const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);

/**
 * Says from the weekly counts whether new pages may go live. It opens after four rises in a row, or
 * after four counts in a row without a fall when at least half of our pages are in. Two falls in a
 * row close it again.
 * @param {{ indexed: number, pages: number }[]} counts in date order
 */
export function gate(counts) {
  let open = false,
    rises = 0,
    falls = 0,
    held = 0;
  for (let i = 1; i < counts.length; i++) {
    const change = counts[i].indexed - counts[i - 1].indexed;
    rises = change > 0 ? rises + 1 : 0;
    falls = change < 0 ? falls + 1 : 0;
    held = change < 0 ? 0 : held + 1;
    if (rises >= 4 || (held >= 4 && counts[i].indexed >= counts[i].pages / 2)) open = true;
    if (falls >= 2) open = false;
  }
  return { open, rises, falls, held };
}

/** Adds a week's count. A second number within six days corrects the first instead. */
export function addCount(counts, entry) {
  const last = counts.at(-1);
  const corrects = Boolean(last) && daysBetween(last.date, entry.date) < 6;
  return { counts: [...(corrects ? counts.slice(0, -1) : counts), entry], corrects };
}

/**
 * Reads Anas's reply. Only its first line counts: an email reply carries the old message below it.
 * @returns {{ count: number } | { command: "pause" | "resume" } | { unclear: true }}
 */
export function readReply(body) {
  const line =
    body
      .replaceAll("\r", "")
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l && !l.startsWith(">")) ?? "";
  const word = line.toLowerCase().replace(/[^a-z]/g, "");
  if (["pause", "stop"].includes(word)) return { command: "pause" };
  if (["resume", "start", "continue"].includes(word)) return { command: "resume" };
  const numbers = line.match(/\d+/g) ?? [];
  return numbers.length === 1 ? { count: Number(numbers[0]) } : { unclear: true };
}

/**
 * Sorts the waiting pages into those that can go live today and those that can't, with the reason.
 * `fresh` holds the ids of the sources that are current.
 */
export function readyPages(waiting, { today, live, fresh }) {
  const ready = [],
    blocked = [];
  for (const page of waiting) {
    const stale = page.sources.filter((id) => !fresh.has(id));
    const missing = (page.needs ?? []).filter((path) => !live.has(path));
    if (today > page.publishBy)
      blocked.push({
        page,
        why: `its facts were good until ${page.publishBy} and need a new check`,
      });
    else if (stale.length)
      blocked.push({ page, why: `it needs newer figures first (${stale.join(", ")})` });
    else if (missing.length)
      blocked.push({ page, why: `${missing.join(", ")} has to be live first` });
    else ready.push(page);
  }
  return { ready, blocked };
}

/** The live list with a waiting page added and dated, and the pages that list it dated too. */
export function goLive(page, livePages, today) {
  const kinds = new Set(page.paths.map((path) => path.split("/")[1]));
  const lists = new Set([
    "/",
    "/tools",
    "/sources",
    ...(kinds.has("tools") ? ["/methodology"] : []),
    ...(kinds.has("guides") ? ["/guides"] : []),
  ]);
  return [
    ...page.paths.map((path) => ({ path, modified: today, published: today })),
    ...livePages.map((p) => (lists.has(p.path) ? { ...p, modified: today } : p)),
  ];
}

/** The live list with new dates on the pages whose numbers changed. */
export const redate = (livePages, paths, today) =>
  livePages.map((p) => (paths.includes(p.path) ? { ...p, modified: today } : p));
