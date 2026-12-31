// @vitest-environment node
// The published guides. Dollar figures are recomputed here from the raw data files with plain
// arithmetic, never with the guides' own helpers, so a mistake in a helper can't hide. The "wording"
// checks fail when a data refresh makes a sentence untrue: change the sentence, not the check.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import gas from "../data/eia-gasoline-weekly.json";
import energy from "../data/state-energy-prices.json";
import electricitySnapshot from "../data/eia-residential-electricity-rates.json";
import publicPages from "../data/public-pages.json";
import nextConfig from "../next.config";
import { tools } from "../lib/catalog";
import { editorialPages } from "../lib/editorial";
import { guideExample } from "../lib/guide-examples";
import { allGuides, guideForTool, guides, moreGuidesForTool, type Guide } from "../lib/guides";
import { mergedGuides } from "../lib/merged-guides.mjs";
import { waitingPages } from "./waiting";
import { stateCsv } from "../lib/electricity-state-guide";
import { homeTie } from "../lib/ev-charging-cost-by-state-guide";

const guide = (slug: string) => allGuides.find((g) => g.slug === slug)!;
const table = (g: Guide, id: string) => g.sections.find((s) => s.id === id)!.table!;
const text = (g: Guide) =>
  [
    g.title,
    g.description,
    g.intro,
    ...(g.quickAnswer ?? []),
    g.ctaNote ?? "",
    ...g.sections.flatMap((s) => [
      s.heading,
      ...s.paragraphs,
      ...(s.checklist ?? []),
      ...(s.table ? [s.table.caption, ...s.table.rows.flat(), ...s.table.notes] : []),
    ]),
    ...g.sources.map((s) => s.context),
  ].join("\n");
// Half-up rounding on the decimal value, the way the pages print money.
const round = (n: number, digits: number) =>
  (Math.sign(n) * Math.round(Math.abs(n) * 10 ** digits + 1e-7)) / 10 ** digits;
const usd = (n: number, digits = 2) =>
  (n < 0 ? "−$" : "$") +
  Math.abs(round(n, digits)).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
const price = gas.prices.find((p) => p.id === "nus")!.value;
const rate = energy.us.current;
const states = energy.states;
const upkeep = 0.117; // AAA 2026, dollars a mile

describe("every guide", () => {
  it("has a unique address, a title and description that fit, and dated authorship", () => {
    expect(guides.length).toBeGreaterThanOrEqual(15);
    expect(new Set(allGuides.map((g) => g.slug)).size).toBe(allGuides.length);
    expect(new Set(allGuides.map((g) => g.title)).size).toBe(allGuides.length);
    for (const g of allGuides) {
      expect(g.title.length, g.slug).toBeLessThanOrEqual(60);
      expect(g.description.length, g.slug).toBeLessThanOrEqual(160);
      expect(g.published, g.slug).toMatch(/^\d{4}-\d\d-\d\d$/);
      expect(g.reviewed, g.slug).toMatch(/^\d{4}-\d\d-\d\d$/);
      // Weekly and monthly prices go stale in search results, so they stay out of both.
      for (const stale of [price.toFixed(3), rate.toFixed(2), `$${price.toFixed(2)}`])
        expect(g.title + g.description, g.slug).not.toContain(stale);
    }
  });
  it("has its picture in every size", () => {
    for (const { slug, image } of allGuides) {
      expect(image.alt.length, slug).toBeGreaterThan(30);
      const base = "public" + image.src.replace(/\.webp$/, "");
      for (const file of [".webp", "-480.webp", "-800.webp", "-1200.webp"])
        expect(existsSync(base + file), base + file).toBe(true);
    }
  });
  it("has complete tables, real source references and links that exist", () => {
    // A link to a waiting page is hidden until that page goes live.
    const pages = new Set([
      ...publicPages.map((p) => p.path),
      ...waitingPages.flatMap((p) => p.paths),
    ]);
    for (const g of allGuides) {
      expect(text(g), g.slug).not.toMatch(
        /\bundefined\b|\bNaN\b|\bnull\b|TODO|TBD|lorem ipsum|coming soon/,
      );
      expect(g.sources.length, g.slug).toBeGreaterThan(2);
      for (const source of g.sources) expect(source.url).toMatch(/^https:\/\//);
      const cited = new Set([
        ...(g.introSourceIndexes ?? []),
        ...g.sections.flatMap((s) => s.sourceIndexes ?? []),
      ]);
      for (const index of cited) expect(g.sources[index], `${g.slug} ${index}`).toBeDefined();
      for (const s of g.sections) {
        for (const row of s.table?.rows ?? [])
          expect(row, `${g.slug} ${s.id}`).toHaveLength(s.table!.headers.length);
        for (const { href } of s.links ?? []) {
          if (href.startsWith("/reference/")) continue;
          expect(pages.has(href.split("#")[0]), `${g.slug} → ${href}`).toBe(true);
        }
        if (s.example) expect(g.exampleId, g.slug).toBeDefined();
      }
    }
  });
  it("is linked from its calculator", () => {
    for (const tool of tools) {
      const listed = [guideForTool(tool.id), ...moreGuidesForTool(tool.id)].map((g) => g.slug);
      const written = guides.filter((g) => g.tool === tool.id).map((g) => g.slug);
      // A calculator without a guide of its own points to one related guide.
      if (written.length === 0) expect(listed).toHaveLength(1);
      else expect(listed.sort()).toEqual(written.sort());
    }
  });
});

describe("addresses", () => {
  it("lists exactly the pages that exist in the sitemap", () => {
    const expected = [
      "/",
      "/about",
      "/tools",
      "/guides",
      "/methodology",
      "/sources",
      ...Object.keys(editorialPages).map((p) => "/" + p),
      ...tools.flatMap((t) => ["/tools/" + t.slug, "/methodology/" + t.methodology]),
      ...guides.map((g) => "/guides/" + g.slug),
    ];
    expect(publicPages.map((p) => p.path).sort()).toEqual(expected.sort());
  });
  it("sends each merged guide permanently to a live one, in one step", async () => {
    const live = new Set(guides.map((g) => g.slug));
    expect(Object.keys(mergedGuides)).toHaveLength(10);
    for (const [from, to] of Object.entries(mergedGuides)) {
      expect(live.has(from), from).toBe(false);
      expect(live.has(to), to).toBe(true);
    }
    const redirects = await nextConfig.redirects!();
    expect(redirects.every((r) => "permanent" in r && r.permanent)).toBe(true);
    expect(
      Object.fromEntries(
        redirects
          .filter((r) => r.source.startsWith("/guides/"))
          .map((r) => [r.source.slice(8), r.destination.slice(8)]),
      ),
    ).toEqual(mergedGuides);
    // The old data file leads to the new one.
    expect(redirects.find((r) => r.source.endsWith("june-2026.csv"))?.destination).toBe(
      "/reference/electricity-cost-by-state.csv",
    );
  });
});

describe("state electricity data and guide", () => {
  const g = guide("electricity-rates-by-state-2026");
  const pct = (now: number, before: number) => (now / before - 1) * 100;
  const signed = (n: number) => (n < 0 ? "−" : "+") + Math.abs(n).toFixed(1) + "%";
  const cells = (c: number) => [
    usd((360 * c) / 100), // 1.5 kW × 8 h × 30 days
    usd(((680 / 12) * c) / 100),
    usd(((617 / 12) * c) / 100),
  ];
  it("covers 50 states and D.C. and matches the calculator's own snapshot", () => {
    expect(states).toHaveLength(51);
    expect(energy.electricity.currentPeriod).toBe(electricitySnapshot.sourcePeriod);
    expect(energy.electricity.released).toBe(electricitySnapshot.lastUpdated);
    for (const s of [...states, { code: "US", current: rate }])
      expect(electricitySnapshot.rates.find((r) => r.code === s.code)?.value, s.code).toBe(
        s.current,
      );
    expect(
      JSON.parse(readFileSync("public/reference/eia-residential-electricity-rates.json", "utf8")),
    ).toEqual(electricitySnapshot);
  });
  it("prices the three appliances in every row", () => {
    expect(table(g, "state-table").rows).toEqual([
      [
        "U.S. average",
        rate.toFixed(2) + "¢",
        signed(pct(rate, energy.us.previous)),
        ...cells(rate),
      ],
      ...states.map((s) => [
        s.state,
        s.current.toFixed(2) + "¢",
        signed(pct(s.current, s.previous)),
        ...cells(s.current),
      ]),
    ]);
  });
  it("offers the same table as a download", () => {
    const lines = stateCsv().trim().split("\n");
    expect(lines).toHaveLength(54); // header, U.S., 51 places, source line
    states.forEach((s, i) => {
      const [name, now, before, change, ...costs] = lines[i + 2].split(",");
      expect([name, Number(now), Number(before)]).toEqual([s.state, s.current, s.previous]);
      expect(change).toBe(pct(s.current, s.previous).toFixed(1));
      expect(costs.map((c) => "$" + c)).toEqual(cells(s.current));
    });
  });
  it("ranks the fastest increases and names every state where prices fell", () => {
    const ranked = states
      .filter((s) => s.code !== "DC")
      .sort((a, b) => pct(b.current, b.previous) - pct(a.current, a.previous));
    const rose = ranked.filter((s) => s.current > s.previous).slice(0, 5);
    expect(table(g, "biggest-increases").rows.slice(0, -1)).toEqual(
      rose.map((s) => [
        s.state,
        s.previous.toFixed(2) + "¢",
        s.current.toFixed(2) + "¢",
        signed(pct(s.current, s.previous)),
        signed(pct(s.ytdCurrent, s.ytdPrevious)),
        usd((s.current - s.previous) * 10),
      ]),
    );
    // Every version of the sentence: none, one, a readable list, or too many to list.
    const fell = ranked.filter((s) => s.current < s.previous).map((s) => s.state);
    const sentence = g.quickAnswer!.find((q) => / fell /.test(q))!;
    if (fell.length === 0) expect(sentence).toBe("No state’s average price fell over the year.");
    else expect(sentence).toMatch(new RegExp(`^Prices fell in ${fell.length} states?[:.]`));
    if (fell.length <= 12) for (const state of fell) expect(sentence).toContain(state);
    const cheapFast = rose.filter((s) => s.current < rate);
    for (const s of cheapFast) expect(table(g, "biggest-increases").notes[0]).toContain(s.state);
  });
  it("says Hawaii is the most expensive only while it is", () => {
    const top = [...states].sort((a, b) => b.current - a.current)[0];
    expect(text(g).includes("keeps its prices the highest")).toBe(top.state === "Hawaii");
  });
  it("adds up the example bill", () => {
    expect(table(g, "read-your-bill").rows.map((r) => r[2])).toEqual([
      "$96.00",
      "$40.00",
      "$8.00",
      "$15.00",
      "$159.00",
    ]);
    expect(table(g, "read-your-bill").notes[0]).toContain("not the 19.9¢");
    expect(((159 / 800) * 100).toFixed(1)).toBe("19.9");
  });
});

describe("space heater guide", () => {
  const g = guide("space-heater-electricity-cost");
  it("multiplies watts, hours and price", () => {
    expect(table(g, "hour-day-month").rows).toEqual(
      [750, 1000, 1500].map((watts) => {
        const hour = ((watts / 1000) * rate) / 100;
        return [
          `${watts.toLocaleString("en-US")} watts`,
          usd(hour),
          usd(hour * 8),
          usd(hour * 4 * 30),
          usd(hour * 8 * 30),
        ];
      }),
    );
    const byPrice = [...states].sort((a, b) => a.current - b.current);
    const shown = [...byPrice.slice(0, 3), ...byPrice.slice(-3).reverse()];
    expect(table(g, "by-state").rows).toEqual(
      shown.map((s) => [
        s.state,
        s.current.toFixed(2) + "¢",
        usd((1.5 * s.current) / 100),
        usd((360 * s.current) / 100),
      ]),
    );
  });
  it("compares electric heat with gas heat", () => {
    // Per million Btu: 1,000,000 ÷ 3,412 kWh, and EIA's price per 1,000 cu. ft. ÷ 1.036, at 80%.
    const electric = ((1e6 / 3412) * rate) / 100;
    const gasHeat = energy.us.gas / 1.036;
    expect(text(g)).toContain(usd(electric));
    expect(text(g)).toContain(usd(gasHeat));
    expect(text(g)).toContain(usd(gasHeat / 0.8));
    const ratio = electric / (gasHeat / 0.8);
    expect(text(g)).toContain(`costs about ${Math.round(ratio)} times as much as heat from a gas`);
    // Below this, "a space heater saves money only if…" would no longer hold.
    expect(ratio).toBeGreaterThan(1.5);
  });
});

describe("clothes dryer guide", () => {
  const g = guide("clothes-dryer-electricity-cost");
  // ENERGY STAR's middle listings, read December 28, 2026, over its 283 loads a year.
  const vented = 608 / 283,
    ventless = 273.5 / 283,
    therms = (687 * 3412) / 100000 / 283;
  const perTherm = (mcf: number) => mcf / 10.36;
  it("prices one load at U.S. averages and in every state", () => {
    const t = perTherm(energy.us.gas);
    expect(table(g, "cost-per-load").rows.map((r) => r.slice(1))).toEqual([
      ["2.15 kWh", usd((vented * rate) / 100), usd((608 * rate) / 100)],
      ["0.97 kWh", usd((ventless * rate) / 100), usd((273.5 * rate) / 100)],
      ["0.083 therms", usd(therms * t), usd(therms * t * 283)],
    ]);
    expect(therms.toFixed(3)).toBe("0.083");
    expect(table(g, "by-state").rows).toEqual(
      states.map((s) => [
        s.state,
        s.current.toFixed(2) + "¢",
        usd((vented * s.current) / 100),
        usd((ventless * s.current) / 100),
        usd(perTherm(s.gas)),
        usd(therms * perTherm(s.gas)),
      ]),
    );
  });
  it("prices a year by loads a week and by household size", () => {
    const weeks = 52;
    expect(table(g, "per-year").rows).toEqual(
      [2, 4, 6, 8, 10].map((n) => [
        `${n} loads`,
        usd((vented * n * weeks * rate) / 100),
        usd((ventless * n * weeks * rate) / 100),
        usd(therms * n * weeks * perTherm(energy.us.gas)),
      ]),
    );
    // RECS 2020, million Btu a year: electric dryers (CE5.3a) and gas ones (CE5.4).
    const survey = [
      ["1 person", 1.334, 1.232],
      ["2 people", 2.116, 1.842],
      ["3 people", 2.761, 2.161],
      ["4 people", 3.219, 2.659],
      ["5 people", 3.617, 2.941],
      ["All sizes together", 2.319, 2.064],
    ] as const;
    expect(table(g, "real-homes").rows).toEqual(
      survey.map(([who, electric, natural]) => {
        const kwh = Math.round((electric * 1e6) / 3412);
        return [
          who,
          `${kwh.toLocaleString("en-US")} kWh`,
          usd((kwh * rate) / 100),
          `${(natural * 10).toFixed(1)} therms`,
          usd(natural * 10 * perTherm(energy.us.gas)),
        ];
      }),
    );
  });
  it("states the cost per load, the state spread, and where ventless beats gas", () => {
    const electric = Math.round(vented * rate),
      byGas = Math.round(therms * perTherm(energy.us.gas) * 100);
    expect(g.description).toContain(`about ${electric} cents a load`);
    expect(g.description).toContain(`a gas dryer costs about ${byGas}.`);
    const sorted = [...states].sort((a, b) => a.current - b.current);
    const spread = sorted.at(-1)!.current / sorted[0].current;
    expect(text(g)).toContain(
      `Electricity costs ${Math.round(spread * 10 + 1e-9) / 10} times as much in ${sorted.at(-1)!.state} as in ${sorted[0].state}`,
    );
    expect(text(g).includes("sits in between at")).toBe(
      (ventless * rate) / 100 > therms * perTherm(energy.us.gas),
    );
    const wins = states.filter(
      (s) => (ventless * s.current) / 100 < therms * perTherm(s.gas),
    ).length;
    expect(text(g)).toMatch(
      wins === 0
        ? /In no state does a ventless electric dryer cost less/
        : new RegExp(`In ${wins} places?, a ventless electric dryer costs less per load`),
    );
  });
});

describe("appliance guide", () => {
  const g = guide("energyguide-appliance-cost");
  const year = (kwh: number) => (kwh * rate) / 100;
  it("prices EIA's yearly use for 18 appliances", () => {
    const rows = table(g, "yearly-costs").rows;
    expect(rows).toHaveLength(18);
    for (const [, kwh, cost, month] of rows) {
      const n = Number(kwh.replace(",", ""));
      expect([cost, month]).toEqual([usd(year(n)), usd(year(n) / 12)]);
    }
    const use = rows.map((r) => Number(r[1].replace(",", "")));
    expect(use).toEqual([...use].sort((a, b) => b - a));
    // Spot checks against EIA's table, million Btu ÷ 3,412.
    expect(rows[0].slice(0, 2)).toEqual(["Electric water heating", "2,706"]);
    expect(Math.round((9.232 * 1e6) / 3412)).toBe(2706);
    expect(Math.round((2.106 * 1e6) / 3412)).toBe(617);
  });
  it("wording: what a new refrigerator saves, and the second one costs more than that", () => {
    const top = year(617 - 365),
      bottom = year(617 - 566),
      second = year(494);
    expect(g.quickAnswer!.join(" ")).toContain(`saves about ${usd(top, 0)} a year`);
    expect(g.quickAnswer!.join(" ")).toContain(`saves about ${usd(bottom, 0)}, because`);
    expect(second).toBeGreaterThan(top);
    expect(text(g)).toContain(`about ${Math.round(750 / top)} years to`);
  });
  it("divides the extra cost by the yearly saving", () => {
    expect(table(g, "repair-or-replace").rows).toEqual(
      [250, 500, 750, 1000].map((extra) => [
        `$${extra.toLocaleString("en-US")}`,
        ...[10, 25, 50, 100].map((saving) => `${extra / saving} years`),
      ]),
    );
  });
});

describe("drive or fly guide", () => {
  const g = guide("drive-or-fly-cost");
  const fare = 549, // BTS, second quarter 2026
    room = 113; // GSA, fiscal year 2027
  const car = (oneWay: number) => {
    const miles = oneWay * 2,
      nights = (Math.ceil(oneWay / 600) - 1) * 2;
    return { fuel: (miles / 30) * price, wear: miles * upkeep, nights, hotel: nights * room };
  };
  const total = (oneWay: number) => {
    const c = car(oneWay);
    return c.fuel + c.wear + c.hotel;
  };
  const distances = [300, 600, 900, 1200, 1500, 1800, 2400, 2900];
  it("adds gas, upkeep and hotels, and compares them with the fares", () => {
    expect(table(g, "by-distance").rows).toEqual(
      distances.map((d) => {
        const c = car(d);
        return [
          `${d.toLocaleString("en-US")} miles`,
          usd(c.fuel, 0),
          usd(c.wear, 0),
          c.nights ? `${c.nights} nights, ${usd(c.hotel, 0)}` : "None",
          usd(total(d), 0),
          ...[1, 2, 4].map((people) => (total(d) < people * fare ? "Drive" : "Fly")),
        ];
      }),
    );
  });
  it("names the distance where flying takes over for one, two and four people", () => {
    const words = (people: number) => {
      const furthest = distances.filter((d) => total(d) < people * fare).at(-1)!;
      return furthest === distances.at(-1)
        ? "at any distance in the country"
        : `up to about ${furthest.toLocaleString("en-US")} miles`;
    };
    expect(g.intro).toContain(`for one person ${words(1)} each way`);
    expect(g.intro).toContain(`for two people ${words(2)}, and for four ${words(4)}.`);
    expect(g.description).toContain(`for four people ${words(4)}`);
  });
  it("prices the Interstates and the gas by region", () => {
    expect(table(g, "across-the-country").rows.map((r) => r.slice(1))).toEqual(
      [2891.59, 2552.9, 2457.62].map((miles) =>
        [20, 25, 30, 40].map((mpg) => usd((miles / mpg) * price)),
      ),
    );
    for (const [area, perGallon, fill] of table(g, "where-you-fill-up").rows) {
      expect(
        gas.prices.some((p) => "$" + p.value.toFixed(3) === perGallon),
        area,
      ).toBe(true);
      expect(fill).toBe(usd(20 * Number(perGallon.slice(1))));
    }
  });
  it("wording: what 80 mph costs against 60", () => {
    // DOE: 27% fewer miles a gallon. 500 miles: 8 h 20 min against 6 h 15 min.
    const slow = (500 / 30) * price,
      fast = (500 / (30 * 0.73)) * price;
    for (const n of [slow, fast, fast - slow]) expect(text(g)).toContain(usd(n));
    expect(text(g)).toContain(`${usd((fast - slow) / (125 / 60))} for each hour saved`);
  });
});

describe("gas money guide", () => {
  const g = guide("how-much-gas-money-to-give");
  it("distinguishes the IRS business rate from the price of gas", () => {
    const text = g.sections.find((s) => s.id === "beyond-gas")!.paragraphs.join(" ");
    expect(text).toContain("IRS business rate of 76.5 cents a mile for 2027");
    expect(g.sources[1].url).toBe("https://www.irs.gov/pub/irs-drop/n-27-02.pdf");
    expect(g.sources[1].context).toContain("January 1, 2027 through December 31, 2027");
  });
  it("splits miles ÷ MPG × price", () => {
    expect(table(g, "by-hours").rows).toEqual(
      [1, 2, 3, 4, 6, 8].map((hours) => {
        const cost = ((hours * 60) / 30) * price;
        return [
          `${hours} ${hours === 1 ? "hour" : "hours"}`,
          String(hours * 60),
          usd(cost),
          usd(cost / 2),
          usd(cost / 3),
          usd(cost / 4),
        ];
      }),
    );
    expect(table(g, "by-mpg").rows).toEqual(
      [20, 25, 30, 40, 50].map((mpg) => [
        `${mpg} MPG`,
        usd((100 / mpg) * price),
        usd(price / mpg, 3),
      ]),
    );
    const trip = 8 * price;
    expect(table(g, "driver-share").rows).toEqual(
      [2, 3, 4, 5].map((n) => [String(n), usd(trip / n), usd(trip / (n - 1))]),
    );
    expect(table(g, "driver-share").notes[0]).toContain(usd((trip + 12) / 3));
  });
  it("gives the cost per mile in whole cents", () => {
    // From tenths of a cent, so an exact half rounds up as it does on paper.
    const mills = Math.round(price * 1000);
    expect(g.quickAnswer!.join(" ")).toContain(
      `about ${Math.round(mills / 300)} cents. A 20-MPG car costs about ${Math.round(mills / 200)} cents`,
    );
  });
});

describe("longer commute guide", () => {
  const g = guide("salary-increase-vs-longer-commute");
  const perMile = price / 30 + upkeep;
  const year = (extraOneWay: number, days: number) => extraOneWay * 2 * days * 48 * perMile;
  const keep = { twelve: 1 - 0.12 - 0.0765, twentyTwo: 1 - 0.22 - 0.0765 };
  it("prices extra miles and the raise that covers them", () => {
    expect(table(g, "extra-miles").rows).toEqual(
      [5, 10, 15, 20, 30].map((miles) => [
        `${miles} miles`,
        ...[2, 3, 5].map((days) => usd(year(miles, days), 0)),
        usd(year(miles, 5) / keep.twelve, 0),
        usd(year(miles, 5) / keep.twentyTwo, 0),
      ]),
    );
    expect(table(g, "extra-time").rows).toEqual(
      [5, 10, 15, 20, 30].map((minutes) => [
        `${minutes} minutes`,
        ...[2, 3, 5].map((days) => `${(minutes * 2 * days * 48) / 60} hours`),
      ]),
    );
  });
  it("works the example offer through", () => {
    const kept = 5000 * keep.twentyTwo,
      cost = year(12, 5),
      hours = (20 * 2 * 5 * 48) / 60;
    expect(guideExample("commute-raise").rows.map((r) => r[1])).toEqual([
      usd(kept),
      usd(cost),
      usd(kept - cost),
      `${hours} hours`,
      usd((kept - cost) / hours),
    ]);
  });
  it("prices the move to five office days", () => {
    const extra = (days: number) => days * 48 * (40 * perMile + 10);
    expect(table(g, "more-office-days").rows).toEqual(
      [2, 3, 4].map((old) => [
        `${old} days a week`,
        usd(extra(5 - old), 0),
        usd(extra(5 - old) / 12, 0),
        `${((5 - old) * 48 * 80) / 60} hours`,
      ]),
    );
  });
});

describe("commuter benefit guide", () => {
  const g = guide("commuter-benefit-pretax-savings");
  it("uses the 2027 limits and tax rates", () => {
    expect(table(g, "what-you-save").rows).toEqual(
      (
        [
          [100, "$100"],
          [200, "$200"],
          [350, "$350 (one full limit)"],
          [700, "$700 (full transit and parking)"],
        ] as const
      ).map(([amount, label]) => [
        label,
        ...[0.12, 0.22, 0.24].map((bracket) => usd(amount * (bracket + 0.0765))),
      ]),
    );
    expect(g.title).toContain("$350");
    expect(g.intro).toContain(`about ${usd(350 * 12 * 0.2965, 0)} a year`);
    expect(text(g)).toContain("$192,300 in 2027");
    expect(guideExample("commuter-benefit").rows.map((r) => r[1])).toEqual([
      "$2,400.00",
      usd(2400 * 0.2965),
      usd(2400 * (1 - 0.2965)),
    ]);
  });
});

describe("pay guide", () => {
  const g = guide("60000-a-year-is-how-much-an-hour");
  const label = (n: number) => "$" + n.toLocaleString("en-US");
  it("divides salaries by hours, and multiplies wages by them", () => {
    const rows = table(g, "salary-to-hourly").rows;
    expect(rows).toHaveLength(15);
    for (const [salary, h40, h45, h50, biweekly, month] of rows) {
      const s = Number(salary.replace(/[$,]/g, ""));
      expect([h40, h45, h50, biweekly, month]).toEqual([
        usd(s / 2080),
        usd(s / 2340),
        usd(s / 2600),
        usd(s / 26),
        usd(s / 12),
      ]);
    }
    for (const [wage, full, unpaid, short, overtime, month] of table(g, "hourly-to-salary").rows) {
      const w = Number(wage.slice(1));
      expect([full, unpaid, short, overtime, month]).toEqual([
        label(w * 2080),
        label(w * 2000),
        label(w * 32 * 52),
        label(w * 47.5 * 52),
        usd((w * 2080) / 12),
      ]);
    }
  });
  it("finds the wage that matches a salary", () => {
    for (const [salary, h40, h45, h50, plain] of table(g, "hourly-or-salary").rows) {
      const s = Number(salary.replace(/[$,]/g, ""));
      expect([h40, h45, h50, plain]).toEqual([
        usd(s / (52 * 40)),
        usd(s / (52 * 47.5)),
        usd(s / (52 * 55)),
        usd(s / (52 * 45)),
      ]);
    }
    // $26 an hour, 45 hours with overtime, 50 paid weeks; then 40-hour weeks.
    expect(26 * 47.5 * 50).toBe(61750);
    expect(text(g)).toContain("The hourly job pays $61,750, which is $1,750 more.");
    expect(text(g)).toContain("it pays $52,000, or $8,000 less");
  });
  it("counts 2027's weekdays and the holidays that fall on them", () => {
    let weekdays = 0;
    for (
      const d = new Date("2027-01-01T12:00:00Z");
      d.getUTCFullYear() === 2027;
      d.setUTCDate(d.getUTCDate() + 1)
    )
      if (d.getUTCDay() % 6 !== 0) weekdays++;
    expect(weekdays).toBe(261);
    // OPM's observed dates for 2027, and New Year's Day 2028 observed on December 31, 2027.
    const holidays = [
      "2027-01-01",
      "2027-01-18",
      "2027-02-15",
      "2027-05-31",
      "2027-06-18",
      "2027-07-05",
      "2027-09-06",
      "2027-10-11",
      "2027-11-11",
      "2027-11-25",
      "2027-12-24",
      "2027-12-31",
    ];
    expect(holidays.every((h) => new Date(h + "T12:00:00Z").getUTCDay() % 6 !== 0)).toBe(true);
    expect(table(g, "work-hours-in-a-year").rows.map((r) => [r[0], r[2]])).toEqual(
      [2080, 2087, 261 * 8, (261 - 12) * 8, (261 - 22) * 8].map((h) => [
        h.toLocaleString("en-US"),
        usd(60000 / h),
      ]),
    );
  });
  it("wording: how $60,000 compares with BLS medians", () => {
    const week = 60000 / 52;
    expect(week).toBeLessThan(1232);
    expect(Math.round((1 - week / 1232) * 100)).toBe(6);
    expect(week).toBeGreaterThan(993);
    expect(Math.abs(week / 1140 - 1)).toBeLessThan(0.02); // "about level"
    for (const [, weekly, yearly, hourly] of table(g, "compare-with-others").rows.slice(0, 4)) {
      const w = Number(weekly.replace(/[$,]/g, ""));
      expect([yearly, hourly]).toEqual([label(w * 52), usd(w / 40)]);
    }
  });
});

describe("car repair guide", () => {
  const g = guide("transmission-replacement-cost");
  // The example's inputs, as its notes state them.
  const run = (years: number, mpg: number, maintenance: number, insurance: number) =>
    years * ((12000 / mpg) * 3.5 + maintenance + insurance);
  const keep = (years: number, repair: number, other = 600) =>
    repair + other + run(years, 24, 1300, 1300) - (2000 - 500 * (years - 2));
  const buy = (years: number, cost: number, yearlyLoss = 0.1) =>
    cost * 1.08 - 1500 + run(years, 30, 700, 1700) - cost * (1 - yearlyLoss * years);
  it("finds the repair quote where both choices cost the same", () => {
    for (const [cost, ...cells] of table(g, "highest-quote").rows) {
      const c = Number(cost.replace(/[$,]/g, ""));
      expect(cells).toEqual([2, 3, 4, 5].map((years) => usd(buy(years, c) - keep(years, 0), 0)));
    }
  });
  it("adds up the full example and each single change", () => {
    expect(table(g, "full-example").rows.at(-1)).toEqual([
      "Total",
      usd(keep(3, 5000), 0),
      usd(buy(3, 12000), 0),
      usd(buy(3, 25000), 0),
    ]);
    const word = (n: number) =>
      `${n > 0 ? "Repairing" : "Replacing"} costs ${usd(Math.abs(n), 0)} less`;
    // Three years of interest on a five-year, 8% loan for the price plus 8% tax and fees, less the
    // $1,500 from the broken car.
    const loan = 20000 * 1.08 - 1500,
      r = 0.08 / 12,
      payment = (loan * r * (1 + r) ** 60) / ((1 + r) ** 60 - 1);
    let balance = loan,
      interest = 0;
    for (let m = 0; m < 36; m++) {
      interest += balance * r;
      balance -= payment - balance * r;
    }
    expect(table(g, "what-changes-it").rows.map((row) => row[1])).toEqual([
      word(buy(3, 20000) - keep(3, 5000)),
      word(buy(3, 20000) - keep(3, 5000, 2600)),
      word(buy(3, 20000) + interest - keep(3, 5000)),
      word(buy(3, 20000, 0.15) - keep(3, 5000)),
      word(buy(5, 20000) - keep(5, 5000)),
    ]);
  });
});

describe("rent guides", () => {
  it("hourly wage: 30% of pay, less $170 of other housing costs", () => {
    const g = guide("rent-affordability-hourly-wage");
    const month = (wage: number, hours = 40, weeks = 52) => (wage * hours * weeks) / 12;
    for (const [wage, pay, housing, rent, short] of table(g, "rent-by-wage").rows) {
      const w = Number(wage.slice(1));
      expect([pay, housing, rent, short]).toEqual([
        usd(month(w), 0),
        usd(month(w) * 0.3, 0),
        usd(month(w) * 0.3 - 170, 0),
        usd(month(w, 35) * 0.3 - 170, 0),
      ]);
    }
    const schedules = [
      [40, 52],
      [40, 50],
      [35, 52],
      [35, 50],
      [30, 52],
      [25, 52],
    ];
    expect(table(g, "your-real-hours").rows.map((r) => r.slice(1))).toEqual(
      schedules.map(([hours, weeks]) => [
        usd(month(18, hours, weeks), 0),
        usd(month(18, hours, weeks) * 0.3, 0),
        usd(month(18, hours, weeks) * 0.3 - 170, 0),
      ]),
    );
    expect(text(g)).toContain(usd(((1413 / 0.3) * 12) / 2080)); // the median renter
    expect((2080 / 12) * 0.3).toBe(52); // "$52 a month of housing" per $1 an hour
    expect(2560 - 320 - 950 - 125 - 170).toBe(995);
  });
  it("New York City: income ÷ 40, the same as 30%", () => {
    const g = guide("nyc-rent-affordability-40x");
    for (const [income, rent, left] of table(g, "rent-by-income").rows) {
      const n = Number(income.replace(/[$,]/g, ""));
      expect(n / 40).toBeCloseTo((n / 12) * 0.3, 9);
      expect([rent, left]).toEqual([usd(n / 40, 0), usd(n / 40 - 170, 0)]);
    }
    for (const [rent, income, month] of table(g, "income-by-rent").rows) {
      const n = Number(rent.replace(/[$,]/g, ""));
      expect([income, month]).toEqual([usd(n * 40, 0), usd((n * 40) / 12, 0)]);
    }
    expect(5200 - 400 - 1900 - 500 - 170 - 2100).toBe(130);
  });
  it("move-in cash: New York City two months, Boston and Seattle three", () => {
    const rows = table(guide("apartment-move-in-costs"), "city-rules").rows;
    expect(rows.map((r) => r[2])).toEqual(["$5,000", "$7,500 plus the lock", "$7,500"]);
    expect(rows[2][3]).toContain(usd(2500 + 5000 / 6, 0));
  });
  it("Boston: three months, a lock, movers and utilities", () => {
    const g = guide("boston-apartment-move-in-costs");
    const base = 2500 * 3 + 75;
    expect(table(g, "example-budget").rows.slice(-1)).toEqual([["Total", "$8,275", ""]]);
    expect(table(g, "what-changes-it").rows.map((r) => r[1])).toEqual(
      [base + 700, base + 700 - 2500, base + 700 - 1250, base + 700 + 2500].map((n) => usd(n, 0)),
    );
  });
  it("Seattle: six equal payments of the deposit and last month's rent", () => {
    const g = guide("seattle-apartment-move-in-costs");
    const total = table(g, "example-budget").rows.at(-1)!;
    expect(total).toEqual(["Total", "$7,900", "$3,900", "$4,000"]);
    expect(2400 * 3 + 700).toBe(7900);
    expect(2400 + 4800 / 6 + 700).toBe(3900);
    expect(5000 - 2400 - 1975 - 4800 / 6).toBe(-175);
    expect(table(g, "year-ahead").notes[0]).toContain("$175 gap");
  });
});

describe("EV charging at home by state", () => {
  const page = guide("ev-charging-cost-by-state");
  const places = electricitySnapshot.rates.filter((r) => r.code !== "US");
  const ma = places.find((r) => r.code === "MA")!.value;
  const cents = (v: number) => round(v, 2).toFixed(2) + "¢";
  const gasBill = (1000 * price) / 30;
  // Independent of the EV engine. After public charging, how many dollars
  // could still be spent on the remaining home kWh?
  function threshold(budget: number, publicKwh: number) {
    if (publicKwh === 300) return "No home use";
    const remaining = budget - publicKwh * 0.6;
    return remaining < -1e-8 ? "No tie" : cents((remaining * 100) / (300 - publicKwh));
  }
  it("rebuilds 51 rows using state observations or named PADD benchmarks", () => {
    const regions: Record<string, string> = {
      r1x: "CT ME NH RI VT",
      r1y: "DC DE MD NJ PA",
      r1z: "GA NC SC VA WV",
      r20: "IA IL IN KS KY MI MO ND NE OK SD TN WI",
      r30: "AL AR LA MS NM",
      r40: "ID MT UT WY",
      r5xca: "AK AZ HI NV OR",
    };
    const rows = table(page, "states").rows;
    expect(rows).toHaveLength(51);
    expect(rows).toEqual(
      places.map(({ state, code, value }) => {
        const id = Object.keys(regions).find((k) => regions[k].split(" ").includes(code));
        const area = gas.prices.find((p) =>
          id ? p.id === id : p.kind === "state" && p.name === state,
        )!;
        const label = !id
          ? "State"
          : id === "r5xca"
            ? "West Coast ex. CA"
            : area.name.split(" (")[0];
        const budget = (1000 * area.value) / 30;
        return [
          code === "DC" ? "D.C." : state,
          cents(value),
          usd(3 * value),
          usd(budget),
          threshold(budget, 0),
          threshold(budget, 150),
          label + " " + usd(area.value, 3),
        ];
      }),
    );
    expect(text(page)).toContain(
      "Alaska and Hawaii use the West Coast excluding California as a comparison only",
    );
  });
  it("recomputes every mixed charging example before rounding", () => {
    expect(table(page, "public").rows).toEqual(
      [0, 75, 150, 225, 300].map((kwh) => {
        const home = ((300 - kwh) * ma) / 100,
          away = kwh * 0.6;
        return [kwh / 3 + "%", usd(home), usd(away), usd(home + away), threshold(gasBill, kwh)];
      }),
    );
    expect(homeTie(30, 60, 50)).toBe("0.00¢");
    expect(homeTie(29.99, 60, 50)).toBe("No tie");
    expect(homeTie(36.86666666667, 60, 50)).toBe("13.73¢");
    expect(homeTie(60, 60, 100)).toBe("No home use");
    expect(homeTie(30, 0, 50)).toBe("60.00¢");
  });
  it("wording follows both price series and the cost of public charging", () => {
    const us = electricitySnapshot.rates.find((r) => r.code === "US")!.value;
    const date = (value: string, day: boolean) =>
      new Date(value + "T12:00:00Z").toLocaleDateString("en-US", {
        timeZone: "UTC",
        year: "numeric",
        month: "long",
        ...(day ? { day: "numeric" } : {}),
      });
    for (const s of [
      usd(3 * us),
      cents(us),
      usd(gasBill),
      usd(price, 3),
      date(gas.sourcePeriod, true),
      date(electricitySnapshot.sourcePeriod + "-01", false),
    ])
      expect(page.intro).toContain(s);
    expect(page.quickAnswer![0]).toContain(usd(300 / 100));
    expect(page.quickAnswer![1]).toContain(threshold(gasBill, 0));
    expect(page.quickAnswer![2]).toContain(
      gasBill < 90 - 1e-8 ? "even if home charging is free" : threshold(gasBill, 150),
    );
    const paragraphs = (id: string) => page.sections.find((s) => s.id === id)!.paragraphs.join(" ");
    for (const s of [usd(3 * ma), usd(1.5 * ma + 90), usd(gasBill)])
      expect(paragraphs("public")).toContain(s);
    expect(paragraphs("math")).toContain(usd((100 * price) / 30));
    expect(paragraphs("math")).toContain(usd(150 * 0.6));
    expect(paragraphs("bill")).toContain(usd(3 * (12 + 8)));
    expect(paragraphs("bill")).toContain(usd(3 * 8));
    expect(paragraphs("annual")).toContain("2,363 kWh for charging in 2020");
  });
});
