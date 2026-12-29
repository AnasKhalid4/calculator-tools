// Parse EIA's Gasoline and Diesel Fuel Update page (https://www.eia.gov/petroleum/gasdiesel/)
// into the weekly regular-gasoline snapshot. Pure functions: scripts/update-eia-gasoline.mjs
// fetches the page and writes the file; tests run the parser on a saved copy of the page.
// Any surprise (missing dates, a changed table, an implausible price) throws instead of guessing.

const MONTHS = {
  January: "01",
  February: "02",
  March: "03",
  April: "04",
  May: "05",
  June: "06",
  July: "07",
  August: "08",
  September: "09",
  October: "10",
  November: "11",
  December: "12",
};

const text = (html) =>
  html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** "September 22, 2026" → "2026-09-22". */
export function longDate(value) {
  const m = /^([A-Z][a-z]+) (\d{1,2}), (\d{4})$/.exec(value.trim());
  if (!m || !MONTHS[m[1]]) throw new Error(`Unrecognized EIA date "${value}".`);
  return `${m[3]}-${MONTHS[m[1]]}-${m[2].padStart(2, "0")}`;
}

/** "09/21/26" → "2026-09-21". */
export function shortDate(value) {
  const m = /^(\d{2})\/(\d{2})\/(\d{2})$/.exec(value.trim());
  if (!m) throw new Error(`Unrecognized EIA week header "${value}".`);
  return `20${m[3]}-${m[1]}-${m[2]}`;
}

const dayOfWeek = (iso) => new Date(iso + "T12:00:00Z").getUTCDay();
const addDays = (iso, n) =>
  new Date(Date.parse(iso + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);

/** The gasoline release and next-release dates from the page header. */
export function releaseDates(html) {
  const m =
    /Gasoline Release Date:<\/span>\s*<span class="date">([^<]+)<\/span>[\s\S]{0,400}?Next Release Date:<\/span>\s*<span class="date">([^<]+)<\/span>/.exec(
      html,
    );
  if (!m) throw new Error("Gasoline release dates not found on the EIA page.");
  return { released: longDate(m[1]), nextRelease: longDate(m[2]) };
}

function rowsOf(tableHtml) {
  const rows = [];
  for (const [, row] of tableHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...row.matchAll(/<t[dh]([^>]*)>([\s\S]*?)<\/t[dh]>/g)].map((c) => ({
      attrs: c[1],
      html: c[2],
      text: text(c[2]),
    }));
    rows.push(cells);
  }
  return rows;
}

/**
 * Regular gasoline prices for the latest week: U.S., regions, states and cities.
 * Each id is EIA's own series code from the row link (for example "nus", "r10", "sca", "ybos").
 */
export function parseGasolinePage(html) {
  const { released, nextRelease } = releaseDates(html);
  const caption = html.indexOf("U.S. Regular Gasoline Prices");
  const start = html.lastIndexOf("<table", caption);
  const end = html.indexOf("U.S. On-Highway Diesel Fuel Prices");
  if (caption < 0 || start < 0 || end < 0 || end < start)
    throw new Error("Regular gasoline tables not found on the EIA page.");
  const section = html.slice(start, end);
  if (!/U\.S\. Regular Gasoline Prices\*?\s*\(dollars per gallon\)/i.test(section))
    throw new Error("EIA gasoline units must be dollars per gallon.");
  const tables = [...section.matchAll(/<table[\s\S]*?<\/table>/g)].map((m) => m[0]);
  if (tables.length === 0) throw new Error("No gasoline table found.");
  const prices = [];
  /** @type {string | null} */
  let week = null;
  tables.forEach((table, t) => {
    let kind = t === 0 ? "national" : "state";
    for (const cells of rowsOf(table)) {
      const headers = cells.map((c) => c.text).filter((v) => /^\d{2}\/\d{2}\/\d{2}$/.test(v));
      if (headers.length === 3) {
        const latest = shortDate(headers[2]);
        if (week && week !== latest) throw new Error("Gasoline tables show different weeks.");
        week = latest;
        continue;
      }
      if (cells.length === 1 && cells[0].text === "Cities") {
        kind = "city";
        continue;
      }
      if (cells.length < 4 || cells[0].html.indexOf("<a") < 0) continue;
      const code = /pet_pri_gnd_dcus_([A-Za-z0-9]+)_w\.htm/.exec(cells[0].html)?.[1];
      if (!code) throw new Error(`Gasoline row "${cells[0].text}" has no EIA series link.`);
      const value = Number(cells[3].text);
      if (!Number.isFinite(value) || value < 0.5 || value > 20)
        throw new Error(`Implausible gasoline price ${cells[3].text} for ${cells[0].text}.`);
      prices.push({ id: code.toLowerCase(), name: cells[0].text, kind, value });
      if (kind === "national") kind = "region";
    }
  });
  if (!week) throw new Error("Week headers not found in the gasoline table.");
  const monday = String(week);
  if (prices[0]?.id !== "nus") throw new Error("The first gasoline row is not the U.S. average.");
  if (new Set(prices.map((p) => p.id)).size !== prices.length)
    throw new Error("Duplicate gasoline rows.");
  if (dayOfWeek(monday) !== 1) throw new Error(`Price week ${monday} does not start on a Monday.`);
  if (released < addDays(monday, 1) || released > addDays(monday, 3))
    throw new Error(`Release date ${released} does not follow the price week ${monday}.`);
  if (nextRelease <= released)
    throw new Error(`Next release ${nextRelease} is not after release ${released}.`);
  return { week: monday, released, nextRelease, prices };
}

/** The snapshot file written to data/eia-gasoline-weekly.json. */
export function gasolineSnapshot(parsed, retrievedAt) {
  return {
    source: "U.S. Energy Information Administration, Gasoline and Diesel Fuel Update",
    sourceUrl: "https://www.eia.gov/petroleum/gasdiesel/",
    historyUrl: "https://www.eia.gov/petroleum/gasdiesel/xls/pswrgvwall.xls",
    series: "Regular gasoline, retail price, all formulations",
    sourcePeriod: parsed.week,
    lastUpdated: parsed.released,
    nextRelease: parsed.nextRelease,
    retrievedAt,
    unit: "dollars per gallon",
    limitations:
      "Weekly averages of Monday retail prices, all taxes included (EIA). Averages for an area, not the price at any one station. Published around 10:00 a.m. Eastern on Tuesdays, Wednesdays after federal holidays.",
    prices: parsed.prices,
  };
}
