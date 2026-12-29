// Read EIA's Electric Power Monthly pages: the release dates and the residential columns of Tables
// 5.6.A (one month) and 5.6.B (year to date). Pure functions; scripts/update-eia-electricity.mjs
// fetches the pages and writes the files. Any surprise throws instead of guessing.
import { longDate } from "./eia-gasoline.mjs";

const plain = (html) =>
  html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const months =
  "January|February|March|April|May|June|July|August|September|October|November|December";
/** "October 2026" → "2026-10". */
const period = (value) => longDate(value.replace(" ", " 1, ")).slice(0, 7);
const yearBefore = (p) => `${Number(p.slice(0, 4)) - 1}${p.slice(4)}`;

/** Data month and release dates from https://www.eia.gov/electricity/monthly/. */
export function releaseInfo(html) {
  const text = plain(html);
  const date = `((?:${months}) \\d{1,2}, \\d{4})`;
  const m = new RegExp(
    `Data for ((?:${months}) \\d{4}).{0,60}?Release Date: ${date}.{0,60}?Next Release Date: ${date}`,
  ).exec(text);
  if (!m) throw new Error("Data month and release dates not found on EIA's page.");
  const info = { period: period(m[1]), released: longDate(m[2]), nextRelease: longDate(m[3]) };
  if (info.nextRelease <= info.released) throw new Error("Next release is not after this release.");
  return info;
}

/** Residential prices by row name for the page's month and the same month a year earlier. */
export function residentialPrices(html, { yearToDate = false } = {}) {
  const suffix = yearToDate ? " YTD" : "";
  const sector = [...html.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)]
    .map((m) => plain(m[1]))
    .find(Boolean);
  if (sector !== "Residential") throw new Error("Expected the residential columns first.");
  const heads = [...html.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)]
    .map((m) => plain(m[1]))
    .filter((t) => new RegExp(`^(${months}) \\d{4}${suffix}$`).test(t))
    .map((t) => period(t.replace(suffix, "")));
  const [current, previous] = heads;
  if (!current || previous !== yearBefore(current))
    throw new Error(`Unexpected column headings: ${heads.slice(0, 2).join(", ") || "none"}.`);
  const rows = new Map();
  for (const [, row] of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map((m) => plain(m[1]));
    if (cells.length < 3) continue;
    const [now, before] = [cells[1], cells[2]].map(Number);
    if (!(now > 3 && now < 100) || !(before > 3 && before < 100)) continue;
    if (rows.has(cells[0])) throw new Error(`"${cells[0]}" appears twice.`);
    rows.set(cells[0], { current: now, previous: before });
  }
  return { current, previous, rows };
}

/**
 * The refreshed files. `rates` is the calculator's snapshot, `prices` the guides' state file and
 * `schedule` data/source-schedule.json; each keeps everything this refresh doesn't replace.
 */
export function refreshElectricity({ info, month, ytd, today, rates, prices, schedule }) {
  if (month.current !== info.period || ytd.current !== info.period)
    throw new Error(
      `EIA's pages cover different months: ${info.period}, ${month.current}, ${ytd.current}.`,
    );
  if (info.period < rates.sourcePeriod) throw new Error("EIA's page is older than the saved data.");
  const pick = (table, name) => {
    const row = table.rows.get(name);
    if (!row) throw new Error(`No residential price for ${name}.`);
    return row;
  };
  const both = (name) => {
    const now = pick(month, name),
      year = pick(ytd, name);
    return { ...now, ytdCurrent: year.current, ytdPrevious: year.previous };
  };
  return {
    rates: {
      ...rates,
      sourcePeriod: info.period,
      lastUpdated: info.released,
      retrievedAt: today,
      rates: rates.rates.map((r) => ({ ...r, value: pick(month, r.state).current })),
    },
    prices: {
      ...prices,
      checked: today,
      electricity: {
        ...prices.electricity,
        currentPeriod: month.current,
        previousPeriod: month.previous,
        released: info.released,
      },
      us: { ...prices.us, ...both("U.S. Total") },
      states: prices.states.map((s) => ({ ...s, ...both(s.state) })),
    },
    schedule: {
      ...schedule,
      sources: schedule.sources.map((s) =>
        s.id === "eia-electricity-monthly"
          ? {
              ...s,
              nextReleaseByPeriod: {
                ...s.nextReleaseByPeriod,
                [info.period]: { nextRelease: info.nextRelease, checked: today },
              },
            }
          : s,
      ),
    },
  };
}
