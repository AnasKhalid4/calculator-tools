// The tax notice and annual heating-fuel table have context that needs a human review.
// Reading these never changes a rate, its date or its meaning.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const notice = "https://www.irs.gov/pub/irs-drop/n-27-02.pdf";
const history = "https://www.irs.gov/tax-professionals/standard-mileage-rates";
const annual = "https://www.eia.gov/dnav/ng/ng_pri_sum_a_EPG0_PRS_DMcf_a.htm";
// IRS Notice 2027-2, sections 3 and 7, read 29 December 2026 (Pakistan).
const reviewedPDF = "21ae8fb6ad642b552eaa5599a1a547b44f58db5fef13aa79a55e1469a84cf3df";
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const plain = (s) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

async function get(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (RealCostTools source check)" },
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error("Source returned HTTP " + response.status);
  return response;
}

// A summary can lag a new notice. Once it lists 2027, check every category. A
// midyear split must be reviewed even if the business rate alone looks unchanged.
export function verifyMileage(data, digest, html, today) {
  const period = data.periods[0];
  if (
    data.sourceUrl !== notice ||
    data.historyUrl !== history ||
    digest !== reviewedPDF ||
    period.from !== "2027-01-01" ||
    period.to !== "2027-12-31" ||
    today > period.to ||
    period.business !== 76.5 ||
    period.charity !== 14 ||
    period.medical !== 22.5
  )
    throw new Error("Review the IRS mileage notice, dates and saved rates.");
  const table = [...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)]
    .map((m) => m[1])
    .find((t) =>
      plain(t).startsWith("Period Business use Charity use Medical or military moving Source"),
    );
  if (!table || !/cents\/mile/i.test(plain(html)))
    throw new Error("IRS mileage table or units missing.");
  const rows = [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map((row) => [...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => plain(c[1])))
    .filter((row) => row.length);
  if (!rows.length || !/^202[67]\b/.test(rows[0][0]))
    throw new Error("Unexpected IRS table period.");
  const current = rows.filter((r) => /\b2027\b/.test(r[0]));
  if (!current.length) {
    if (today >= "2027-01-01") throw new Error("The IRS summary still lacks a confirmed 2027 row.");
    return "2027 notice checked. IRS summary still covers 2026.";
  }
  const [[label, business, charity, medical]] = current;
  if (
    current.length !== 1 ||
    label !== "2027" ||
    Number(business) !== period.business ||
    Number(charity) !== period.charity ||
    Number(medical) !== period.medical
  )
    throw new Error("IRS summary changed a rate or split the year.");
  return "IRS notice and mileage summary agree.";
}

export function verifyHeatingGas(data, html) {
  const years = [...html.matchAll(/<th class="Series\d+">(\d{4})<\/th>/gi)].map((m) => m[1]);
  if (
    data.naturalGas.sourceUrl !== annual ||
    years.at(-1) !== data.naturalGas.period ||
    !/Average Residential Price/i.test(html) ||
    !/Dollars per Thousand Cubic Feet/i.test(html)
  )
    throw new Error("Check the year and units of EIA's annual residential natural gas table.");
  const expected = new Map([["US", data.us.gas], ...data.states.map((s) => [s.code, s.gas])]);
  const blocks = html.split(/<tr class="DataRow">/i).slice(1);
  if (expected.size !== 52 || blocks.length !== expected.size)
    throw new Error("Missing EIA natural gas rows.");
  for (const block of blocks) {
    const code = /hist\/n3010([a-z]{2})3a\.htm/i.exec(block)?.[1].toUpperCase();
    const value = /class="Current2">\s*(\d+\.\d+)\s*<\/td>/i.exec(block)?.[1];
    if (!code || !value || expected.get(code) !== Number(value))
      throw new Error(
        "Review annual EIA natural gas price for " + (code ?? "a missing area") + ".",
      );
    expected.delete(code);
  }
  return "Annual residential natural gas table matches all saved areas.";
}

export const reviews = {
  "irs-mileage-rate": {
    name: "IRS mileage rates",
    url: notice,
    async check(today) {
      const [pdf, page] = await Promise.all([get(notice), get(history)]);
      const digest = createHash("sha256")
        .update(new Uint8Array(await pdf.arrayBuffer()))
        .digest("hex");
      return verifyMileage(read("data/irs-mileage-rates.json"), digest, await page.text(), today);
    },
  },
  "residential-natural-gas": {
    name: "annual natural gas prices",
    url: annual,
    async check() {
      return verifyHeatingGas(
        read("data/state-energy-prices.json"),
        await (await get(annual)).text(),
      );
    },
  },
};
