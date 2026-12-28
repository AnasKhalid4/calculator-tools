import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import electricity from "../data/eia-residential-electricity-rates.json";
import gas from "../data/eia-gasoline-weekly.json";
import { calculateEv, kwh100FromMpge } from "../lib/calculations/ev";
import {
  evFieldLabel,
  evResult,
  evToolDefault,
  gasAreaText,
  gasFor,
  normalizeEv,
} from "../lib/ev-tool";
import { gasAreaByState } from "../lib/state-gas-area";
import { regionStates } from "../lib/trip-tool";
import { evSchema, type EvInput } from "../lib/validation/ev-schema";
import { fieldErrors } from "../lib/validation/messages";
import { evCostsMore, searchContent } from "../lib/search-content";
import { CostExamples } from "../components/cost-examples";

const car = (over: Partial<EvInput> = {}): EvInput => ({
  state: "US",
  rateSource: "own",
  rate: 20,
  miles: 1000,
  kwh100: 30,
  gasSource: "own",
  gas: 3.6,
  mpg: 30,
  range: 250,
  awayShare: 0,
  awayRate: null,
  ...over,
});
const usd = (n: number) =>
  "$" +
  (Math.round(n * 100 + 1e-9) / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const errors = (over: Record<string, unknown>) => {
  const p = evSchema.safeParse(normalizeEv({ ...car(), ...over }));
  return p.success ? {} : fieldErrors(p.error.issues);
};
const rate = (code: string) => electricity.rates.find((r) => r.code === code)!.value;
const area = (id: string) => gas.prices.find((p) => p.id === id)!.value;

describe("EV charging engine", () => {
  it("prices a month, a year, a full charge and the same miles in gas", () => {
    // 1,000 × 0.30 = 300 kWh × $0.20 = 60; 1,000 ÷ 30 × 3.60 = 120; 250 × 0.30 = 75 kWh = $15.
    const r = calculateEv(car());
    expect(r.month).toMatchObject({ kwh: 300, charging: 60, gas: 120, saved: 60, away: 0 });
    expect(r).toMatchObject({
      year: 720,
      gasYear: 1440,
      savedYear: 720,
      fullKwh: 75,
      fullCharge: 15,
    });
    expect(r.centsPerMile).toBe(6);
    // Same cost when 0.30 kWh a mile costs 12¢: 40¢ per kWh. Or gas at 6¢ × 30 MPG = $1.80.
    expect(r.evenRate).toBe(40);
    expect(r.evenGas).toBe(1.8);
    expect(calculateEv(car({ rate: 40 })).month.saved).toBe(0);
  });
  it("splits home and public charging by miles", () => {
    // 80% at home: 240 × 0.20 = 48; 20% away: 60 × 0.50 = 30.
    const r = calculateEv(car({ awayShare: 20, awayRate: 0.5 }));
    expect(r.month).toMatchObject({ homeKwh: 240, awayKwh: 60, home: 48, away: 30, charging: 78 });
    // Free charging away from home is a real case.
    expect(calculateEv(car({ awayShare: 50, awayRate: 0 })).month.charging).toBe(30);
  });
  it("turns MPGe into kWh per 100 miles with EPA's 33.7 kWh a gallon", () => {
    expect(kwh100FromMpge(100)).toBe(33.7);
    expect(kwh100FromMpge(112)).toBeCloseTo(3370 / 112, 10);
  });
  it("says so when charging costs more", () => {
    const view = evResult(car({ rate: 50 }));
    expect(view.interpretation).toContain(
      "Charging is $30.00 a month more expensive, or $360 a year.",
    );
    expect(view.table!.rows[1]).toEqual(["1,000", "$150.00", "$120.00", "−$30.00"]);
  });
});

describe("prices by state", () => {
  it("gives all 50 states and D.C. one EIA gas area", () => {
    const codes = electricity.rates.map((r) => r.code).filter((c) => c !== "US");
    expect(Object.keys(gasAreaByState).sort()).toEqual([...codes].sort());
    for (const id of Object.values(gasAreaByState))
      expect(gas.prices.some((p) => p.id === id)).toBe(true);
  });
  it("agrees with EIA's list of states in each region", () => {
    const name = (code: string) => electricity.rates.find((r) => r.code === code)!.state;
    for (const [code, id] of Object.entries(gasAreaByState)) {
      const own = gas.prices.find((p) => p.id === id)!;
      if (own.kind === "state") expect(own.name).toBe(name(code));
      else if (code !== "DC")
        expect(regionStates[id], code).toMatch(new RegExp(`\\b${name(code)}\\b`));
    }
    // Every state EIA reports on its own uses its own price.
    for (const p of gas.prices.filter((x) => x.kind === "state"))
      expect(Object.values(gasAreaByState).filter((id) => id === p.id)).toHaveLength(1);
  });
  it("names the gas area in words", () => {
    expect(gasAreaText("OH")).toBe("Ohio");
    expect(gasAreaText("DC")).toBe("the Central Atlantic region");
    expect(gasAreaText("NV")).toBe("the West Coast without California");
    expect(gasFor("US").value).toBe(area("nus"));
  });
  it("labels a typed price as the visitor's own and keeps the state for gas", () => {
    const typed = normalizeEv({ ...evToolDefault, state: "OH", rate: "11", gas: area("soh") });
    expect(typed).toMatchObject({ state: "OH", rateSource: "own", rate: 11, gasSource: "eia" });
    expect(evResult(typed).warnings.join(" ")).toContain("11¢ per kWh, the price you entered");
    expect(evResult(typed).warnings.join(" ")).toContain("Gas is EIA’s average for Ohio");
  });
});

describe("EV form", () => {
  it("explains the usual mix-ups", () => {
    expect(errors({ kwh100: "3.5" }).kwh100).toContain("miles per kWh, divide 100 by it");
    expect(errors({ kwh100: "112" }).kwh100).toContain("MPGe, divide 3,370 by it");
    expect(errors({ rate: "0.19" }).rate).toContain("type 19");
    expect(errors({ awayShare: "20" }).awayRate).toContain("or 0 if it’s free");
    expect(errors({ awayShare: "20", awayRate: "48" }).awayRate).toContain("type 0.48");
    expect(errors({ awayShare: "20", awayRate: "0" })).toEqual({});
    expect(evFieldLabel(["awayRate"])).toBe("Price where you charge away from home");
  });
});

describe("EV page", () => {
  const answer = (q: string) => searchContent.ev.faq.find((f) => f.q === q)!.a;
  const us = rate("US"),
    states = electricity.rates.filter((r) => r.code !== "US");
  const lowest = states.reduce((a, b) => (b.value < a.value ? b : a)),
    highest = states.reduce((a, b) => (b.value > a.value ? b : a));
  it("answers with EIA's prices, worked independently", () => {
    const home = answer("How much does it cost to charge an electric car at home?");
    expect(home).toContain(`About ${usd(3 * us)} a month for 1,000 miles`);
    expect(home).toContain(
      `${usd(3 * lowest.value)} in ${lowest.state} and ${usd(3 * highest.value)} in ${highest.state}`,
    );
    expect(answer("How much does it cost to fully charge an electric car?")).toContain(
      `About ${usd(0.9 * us)} at home`,
    );
  });
  it("lists the states where charging costs more than gas", () => {
    const more = states
      .filter((r) => 3 * r.value > (1000 / 30) * area(gasAreaByState[r.code]))
      .map((r) => r.state);
    expect(evCostsMore.map((r) => r.state)).toEqual(more);
    const text = answer("Is charging an EV at home cheaper than buying gas?");
    if (more.length <= 25) {
      for (const name of more) expect(text).toContain(name);
      expect(text).toMatch(
        more.length <= 6
          ? /^Yes, at average prices in every state/
          : /^Yes, at average prices in most states/,
      );
    } else
      expect(text).toContain(
        `^No, not at today’s average prices. It costs more than gas in ${more.length} of 51`.slice(
          1,
        ),
      );
  });
  it("shows example tables that plain arithmetic repeats", () => {
    const html = renderToStaticMarkup(CostExamples({ id: "ev" }));
    for (const kwh of [25, 30, 35, 45])
      for (const price of [lowest.value, us, highest.value])
        expect(html).toContain(usd((kwh * price) / 10));
    for (const mpg of [20, 25, 30, 40, 50]) expect(html).toContain(usd((1000 / mpg) * area("nus")));
    expect(html).toContain(`${Math.round((area("nus") / 30 / 0.3) * 1000) / 10}¢ per kWh`);
    expect(searchContent.ev.title.length).toBeLessThanOrEqual(60);
    expect(searchContent.ev.description.length).toBeLessThanOrEqual(160);
  });
});
