import { describe, expect, it } from "vitest";
import publicPages from "../data/public-pages.json";
import { tools } from "../lib/catalog";
import { editorialPages } from "../lib/editorial";
import { guides } from "../lib/guides";
import { searchContent } from "../lib/search-content";
import { sourceRegistry, toolContent } from "../lib/content";
import policy from "../data/seo-automation-policy.json";
import {
  guideExample,
  rentGuideInput,
  commuteGuideInput,
  commuterBenefitGuideInput,
  energyGuideInput,
} from "../lib/guide-examples";
import { calculateRent } from "../lib/calculations/rent";
import { calculateCommute } from "../lib/calculations/commute";
import { calculateElectricity } from "../lib/calculations/electricity";
import { calculateCar } from "../lib/calculations/car";
import { transmissionGuideInput, transmissionDearerReplacement } from "../lib/transmission-guide";
import { engineGuideInput, engineGuideFourYear, engineGuideFiveYear } from "../lib/engine-guide";
import {
  hourlyRentInput,
  hourlyRentCautious,
  hourlyRentSchedules,
  hourlyRentWages,
} from "../lib/hourly-rent-guide";
import {
  dryerFuelInput,
  dryerRateScenarios,
  DRYER_LOADS_PER_WEEK,
  ES_TEST_LOAD_LB,
  ES_CEF_ELECTRIC_STANDARD,
  ES_CEF_VENTED_GAS,
  US_ELECTRIC_CENTS,
  US_GAS_DOLLARS_PER_MCF,
  BTU_PER_KWH,
  BTU_PER_CUBIC_FOOT,
  BTU_PER_THERM,
} from "../lib/dryer-fuel-guide";
import {
  dryerElectricityInput,
  dryerLoadScenarios,
  ES_CYCLES_PER_YEAR,
  PF_VENTED_ELECTRIC_MODELS,
  PF_VENTED_ELECTRIC_AT_608,
  VENTED_ELECTRIC_ANNUAL_KWH,
  VENTED_ELECTRIC_CYCLE_MINUTES,
  VENTLESS_MEDIAN_ANNUAL_KWH,
  RECS_DRYER_KWH_ALL_HOMES,
  RECS_MEMBER_ROWS,
  PF_TYPE_ROWS,
} from "../lib/dryer-electricity-guide";
import {
  nycRentInput,
  nycMultiples,
  nycRents,
  shareForMultiple,
  ML_MAX_MULTIPLE_FAMILY,
  ML_MAX_MULTIPLE_SENIOR,
} from "../lib/nyc-rent-guide";
import { rtoGuideInput } from "../lib/five-day-rto-guide";
import { spaceHeaterInput, spaceHeaterGuide } from "../lib/space-heater-guide";

describe("public guide release", () => {
  it("prices heater runtime without confusing annualization with a heating season", () => {
    const result = calculateElectricity(spaceHeaterInput);
    expect([result.monthlyKwh, result.monthlyCost, result.annualCost]).toEqual([360, 72, 864]);
    expect(spaceHeaterGuide.sections[0].table!.rows).toEqual([
      ["1", "1.5", "$0.30", "45", "$9.00"],
      ["4", "6", "$1.20", "180", "$36.00"],
      ["8", "12", "$2.40", "360", "$72.00"],
    ]);
    expect(guideExample("space-heater").rows[2][1]).toBe("$864.00");
    for (const section of spaceHeaterGuide.sections) {
      for (const index of section.sourceIndexes ?? [])
        expect(spaceHeaterGuide.sources[index]?.url).toMatch(/^https:/);
    }
  });
  it("keeps RTO increments distinct from total spending and assigned time value", () => {
    const guide = guides.find((g) => g.slug === "five-day-rto-commute-cost")!;
    const old = calculateCommute(rtoGuideInput);
    const full = calculateCommute({ ...rtoGuideInput, days: 5 });
    expect([old.direct, full.direct, old.cashSaved, old.hoursSaved]).toEqual([
      2707.2, 4512, 1804.8, 128,
    ]);
    expect(old.timeCost).toBe(0);
    expect(guide.sections.find((s) => s.id === "worked-example")!.table!.rows).toContainEqual([
      "Annual direct cost, including wear",
      "$2,707.20",
      "$4,512.00",
      "$1,804.80",
    ]);
    expect(guide.sections.find((s) => s.id === "previous-schedule")!.table!.rows).toEqual([
      ["2 → 5 days", "5,760", "$2,707.20", "$225.60", "192"],
      ["3 → 5 days", "3,840", "$1,804.80", "$150.40", "128"],
      ["4 → 5 days", "1,920", "$902.40", "$75.20", "64"],
    ]);
    expect(guideExample(guide.exampleId!).rows[0][1]).toBe("$1,804.80");
    for (const section of guide.sections) {
      for (const row of section.table?.rows ?? [])
        expect(row).toHaveLength(section.table!.headers.length);
    }
  });
  it("keeps the sitemap inventory aligned with actual routes, not a fixed page count", () => {
    const expected = [
      "/",
      "/tools",
      "/guides",
      "/methodology",
      "/sources",
      ...Object.keys(editorialPages).map((p) => "/" + p),
      ...tools.flatMap((t) => ["/tools/" + t.slug, "/methodology/" + t.methodology]),
      ...guides.map((g) => "/guides/" + g.slug),
    ];
    expect(publicPages.map((p) => p.path).sort()).toEqual(expected.sort());
    expect(new Set(expected).size).toBe(expected.length);
  });
  it("keeps automation's expected baseline aligned with the actual calculator copy", () => {
    for (const tool of tools) {
      const reviewed = policy.pages.find((p) => p.path === "/tools/" + tool.slug)!;
      expect(reviewed.before).toEqual({
        title: searchContent[tool.id].title,
        description: searchContent[tool.id].description,
      });
    }
  });
  it("verifies independent arithmetic expectations for the published worked examples", () => {
    expect(calculateRent(rentGuideInput).moveIn).toBe(2800);
    const offer = calculateCommute(commuteGuideInput).offer!;
    expect(offer).toEqual({ extraCommute: 1968, net: 10032, extraHours: 112 });
    const comparison = calculateElectricity(energyGuideInput).comparison!;
    expect(comparison.current).toBe(200);
    expect(comparison.alternative).toBe(120);
    expect(comparison.annualSavings).toBe(80);
    expect(guideExample("car").rows[0][1]).toBe("$13,640.00");
    expect(guideExample("car").rows[1][1]).toBe("$17,237.50");
    expect(guideExample("car").rows[3][1]).toBe("$6,597.50");
    expect(guideExample("commute").rows[4][1]).toBe("$89.57");
  });
  it("keeps the transmission example's published figures tied to the car engine", () => {
    const repaired = calculateCar(transmissionGuideInput);
    expect(repaired.comparisonValid).toBe(true);
    expect([repaired.keep, repaired.replace, repaired.difference]).toEqual([19920, 18500, -1420]);
    expect(repaired.keepPerYear).toBe(4980);
    expect(repaired.oldFuel).toBe(1680);
    expect(repaired.newFuel).toBe(1400);
    // Printed in the worked example's notes, so it must stay a clean engine figure.
    expect(repaired.repairPercent).toBe(152);
    expect(repaired.monthlyDifference).toBeCloseTo(29.583333333, 9);
    // The break-even quote printed in the guide, and the reversal that a dearer replacement causes.
    expect(transmissionGuideInput.repair + repaired.difference).toBe(2380);
    expect(calculateCar(transmissionDearerReplacement).difference).toBe(1080);
    const guide = guides.find((g) => g.slug === "transmission-replacement-cost")!;
    const example = guide.sections.find((s) => s.id === "worked-example")!.table!;
    expect(example.rows.at(-1)).toEqual([
      "Net four-year comparison cost",
      "$19,920.00",
      "$18,500.00",
    ]);
    // Every source is a fetched primary source, and no section cites one that does not exist.
    for (const section of guide.sections) {
      for (const index of section.sourceIndexes ?? [])
        expect(guide.sources[index]?.url).toMatch(/^https:\/\//);
      for (const row of section.table?.rows ?? [])
        expect(row).toHaveLength(section.table!.headers.length);
    }
    expect(guide.sources.map((s) => new URL(s.url).hostname)).toEqual([
      "consumer.ftc.gov",
      "www.nhtsa.gov",
      "www.bts.gov",
    ]);
  });
  it("keeps the engine example's published figures tied to the car engine", () => {
    const third = calculateCar(engineGuideInput);
    const fourth = calculateCar(engineGuideFourYear);
    const fifth = calculateCar(engineGuideFiveYear);
    for (const result of [third, fourth, fifth]) expect(result.comparisonValid).toBe(true);
    expect([third.keep, third.replace, third.difference]).toEqual([18150, 18750, 600]);
    expect(third.keepPerYear).toBe(6050);
    expect(third.oldFuel).toBe(2100);
    expect(third.newFuel).toBe(1400);
    expect(third.monthlyDifference).toBeCloseTo(16.666666667, 9);
    // Printed in a heading, so it must stay a clean engine figure rather than typed copy.
    expect(third.repairPercent).toBe(400);
    // The break-even quote printed in the worked example's notes.
    expect(engineGuideInput.repair + third.difference).toBe(5600);
    // The guide's whole argument: the same quote reverses on the period alone, and at four
    // years the two options are identical. If any of these move, the prose is wrong.
    expect(fourth.difference).toBe(0);
    expect(fourth.keep).toBe(fourth.replace);
    expect(fourth.keep).toBe(22850);
    expect(fifth.difference).toBe(-600);
    expect([fifth.keep, fifth.replace]).toEqual([27550, 26950]);
    // Five more MPG exactly erases the repair's margin, which the guide states as a level result.
    expect(third.betterMpgDifference).toBe(0);
    // The calculator withholds a winner when the car cannot last the comparison period.
    expect(calculateCar({ ...engineGuideInput, life: 3, years: 5 }).comparisonValid).toBe(false);
    const guide = guides.find((g) => g.slug === "engine-replacement-cost")!;
    const example = guide.sections.find((s) => s.id === "worked-example")!.table!;
    expect(example.rows.at(-1)).toEqual([
      "Net three-year comparison cost",
      "$18,150.00",
      "$18,750.00",
    ]);
    // This guide publishes no engine price, so no source may be a commercial price page.
    for (const section of guide.sections) {
      for (const index of section.sourceIndexes ?? [])
        expect(guide.sources[index]?.url).toMatch(/^https:\/\//);
      for (const row of section.table?.rows ?? [])
        expect(row).toHaveLength(section.table!.headers.length);
    }
    expect(guide.sources.map((s) => new URL(s.url).hostname)).toEqual([
      "consumer.ftc.gov",
      "www.nhtsa.gov",
      "www.epa.gov",
      "www.bts.gov",
    ]);
  });
  it("keeps the hourly-wage rent figures tied to the rent engine's hours and weeks inputs", () => {
    const guide = guides.find((g) => g.slug === "rent-affordability-hourly-wage")!;
    const base = calculateRent(hourlyRentInput);
    const cautious = calculateRent(hourlyRentCautious);
    // The worked example, every figure of which is printed in the guide.
    expect([base.gross, base.benchmark, base.housing, base.rentBenchmark]).toEqual([
      3120, 936, 170, 766,
    ]);
    expect(base.conservative).toBe(610);
    expect([base.cashFlow, base.remaining]).toEqual([995, 95]);
    expect(base.housingShare).toBeCloseTo(34.294871794, 6);
    // The guide's argument: the wage never changes, only the schedule.
    expect(hourlyRentCautious.income).toBe(hourlyRentInput.income);
    expect([cautious.gross, cautious.rentBenchmark]).toEqual([2433.6, 560.08]);
    expect(cautious.housingShare).toBeCloseTo(43.967784352, 6);
    // The guide prints the share to one decimal place, as the calculator itself does.
    const share = (n: number) =>
      new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(n);
    expect([share(base.housingShare!), share(cautious.housingShare!)]).toEqual(["34.3", "44"]);
    // The hours lost explain the benchmark gap exactly, which the guide states as an identity.
    const hoursLost = hourlyRentInput.hours * hourlyRentInput.weeks - 33.8 * 48;
    expect(hoursLost).toBeCloseTo(457.6, 9);
    expect(((hourlyRentInput.income * hoursLost) / 12) * 0.3).toBeCloseTo(
      base.rentBenchmark - cautious.rentBenchmark,
      9,
    );
    expect(base.rentBenchmark - cautious.rentBenchmark).toBeCloseTo(205.92, 9);
    // The five schedule rows exactly as the page prints them, engine values included.
    expect(guide.sections.find((s) => s.id === "hours-assumption")!.table!.rows).toEqual([
      ["40 hours, 52 paid weeks", "2,080", "$3,120.00", "$766.00", "34.3%"],
      ["40 hours, 48 paid weeks", "1,920", "$2,880.00", "$694.00", "37.2%"],
      ["34.4 hours, 52 paid weeks", "1,788.8", "$2,683.20", "$634.96", "39.9%"],
      ["33.8 hours, 52 paid weeks", "1,757.6", "$2,636.40", "$620.92", "40.6%"],
      ["33.8 hours, 48 paid weeks", "1,622.4", "$2,433.60", "$560.08", "44%"],
    ]);
    expect(hourlyRentSchedules).toHaveLength(5);
    // The cross-reading the guide publishes: $25/hr on the cautious schedule supports less
    // rent than $20/hr on the generous one. If this stops being true, the prose is wrong.
    const ladder = hourlyRentWages.map((income) => ({
      income,
      full: calculateRent({ ...hourlyRentInput, income }).rentBenchmark,
      short: calculateRent({ ...hourlyRentCautious, income }).rentBenchmark,
    }));
    expect(ladder.map((r) => [r.income, r.full, r.short])).toEqual([
      [18, 766, 560.08],
      [20, 870, 641.2],
      [22, 974, 722.32],
      [25, 1130, 844],
    ]);
    expect(ladder[3].short).toBeLessThan(ladder[1].full);
    expect(guide.sections.find((s) => s.id === "across-the-range")!.table!.rows).toEqual([
      ["$18.00 an hour", "$3,120.00", "$766.00", "$2,433.60", "$560.08"],
      ["$20.00 an hour", "$3,466.67", "$870.00", "$2,704.00", "$641.20"],
      ["$22.00 an hour", "$3,813.33", "$974.00", "$2,974.40", "$722.32"],
      ["$25.00 an hour", "$4,333.33", "$1,130.00", "$3,380.00", "$844.00"],
    ]);
    // The equivalent wage printed in the notes, rounded to the cent as the guide says.
    expect(Math.round((base.gross / ((33.8 * 48) / 12)) * 100) / 100).toBe(23.08);
    // This guide prices no move, so every upfront field must stay at zero.
    expect([base.deposits, base.fees, base.setup, base.moveIn]).toEqual([0, 0, 0, 900]);
    const example = guide.sections.find((s) => s.id === "worked-example")!.table!;
    expect(example.rows.at(-1)).toEqual(["What is left in the month after paying $900", "$95.00"]);
    for (const section of guide.sections) {
      for (const index of section.sourceIndexes ?? [])
        expect(guide.sources[index]?.url).toMatch(/^https:\/\//);
      for (const row of section.table?.rows ?? [])
        expect(row).toHaveLength(section.table!.headers.length);
    }
    // Every source is a fetched federal primary source; no portal or competitor article.
    expect(guide.sources.map((s) => new URL(s.url).hostname)).toEqual([
      "www.huduser.gov",
      "www.huduser.gov",
      "www.huduser.gov",
      "www.bls.gov",
      "www.bls.gov",
      "www.bls.gov",
    ]);
  });
  it("ties the NYC 40x guide to the rent engine and to the published multiples", () => {
    const guide = guides.find((g) => g.slug === "nyc-rent-affordability-40x")!;
    const base = calculateRent(nycRentInput);
    // The worked example, every figure of which is printed in the guide.
    expect([base.gross, base.benchmark, base.housing, base.rentBenchmark]).toEqual([
      7000, 2100, 170, 1930,
    ]);
    expect(base.conservative).toBe(1580);
    expect([base.cashFlow, base.remaining]).toEqual([2230, 130]);
    expect(base.housingShare).toBeCloseTo(32.428571428, 6);
    expect(
      new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(base.housingShare!),
    ).toBe("32.4");
    // The guide's central identity: a multiple of annual income and a share of gross monthly
    // income are the same rule, so the engine's ceiling is annual income divided by the multiple.
    for (const multiple of nycMultiples) {
      const run = calculateRent({ ...nycRentInput, benchmark: shareForMultiple(multiple) });
      expect(run.benchmark).toBeCloseTo(nycRentInput.income / multiple, 9);
      // And the rent-only figure is always short by exactly the non-rent housing.
      expect(run.benchmark - run.rentBenchmark).toBeCloseTo(base.housing, 9);
    }
    // 40x is exactly 30 percent and 48x is exactly the calculator's 25 percent comparison.
    expect(shareForMultiple(ML_MAX_MULTIPLE_FAMILY)).toBe(30);
    expect(shareForMultiple(ML_MAX_MULTIPLE_SENIOR)).toBeCloseTo(33.333333333, 9);
    expect(shareForMultiple(48)).toBe(25);
    expect(calculateRent({ ...nycRentInput, benchmark: shareForMultiple(48) }).rentBenchmark).toBe(
      base.conservative,
    );
    // The gate ignores the utilities the budget cannot, which is the guide's argument.
    expect(base.benchmark - base.rentBenchmark).toBe(base.housing);
    // The five multiple rows exactly as the page prints them, engine values included.
    expect(guide.sections.find((s) => s.id === "other-multiples")!.table!.rows).toEqual([
      ["36x", "33.3%", "$2,333.33", "$2,163.33"],
      ["40x", "30%", "$2,100.00", "$1,930.00"],
      ["45x", "26.7%", "$1,866.67", "$1,696.67"],
      ["48x", "25%", "$1,750.00", "$1,580.00"],
      ["50x", "24%", "$1,680.00", "$1,510.00"],
    ]);
    // Read backwards: income = rent x multiple, and the round trip returns the rent.
    expect(guide.sections.find((s) => s.id === "read-it-backwards")!.table!.rows).toEqual([
      ["$1,800", "$64,800", "$72,000", "$6,000.00"],
      ["$2,100", "$75,600", "$84,000", "$7,000.00"],
      ["$2,500", "$90,000", "$100,000", "$8,333.33"],
      ["$3,000", "$108,000", "$120,000", "$10,000.00"],
      ["$3,500", "$126,000", "$140,000", "$11,666.67"],
    ]);
    for (const rent of nycRents) {
      const run = calculateRent({
        ...nycRentInput,
        income: rent * ML_MAX_MULTIPLE_FAMILY,
        rent,
        benchmark: 30,
      });
      expect(run.benchmark).toBeCloseTo(rent, 9);
    }
    // This guide prices no move, so every upfront field must stay at zero.
    expect([base.deposits, base.fees, base.setup]).toEqual([0, 0, 0]);
    expect(base.moveIn).toBe(nycRentInput.rent);
    // Boundary against guide #9: the hours-and-weeks argument belongs there, not here.
    const prose = JSON.stringify(guide.sections);
    expect(prose).not.toMatch(/paid weeks|hours a week|2,080/);
    // Boundary against the move-in hub: this guide prices no deposit or moving total.
    expect(nycRentInput.security).toBe(0);
    for (const section of guide.sections) {
      for (const index of section.sourceIndexes ?? [])
        expect(guide.sources[index]?.url).toMatch(/^https:\/\//);
      for (const row of section.table?.rows ?? [])
        expect(row).toHaveLength(section.table!.headers.length);
    }
    // Every source is an official New York State or New York City page; no portal, no brokerage.
    expect(guide.sources.map((s) => new URL(s.url).hostname)).toEqual([
      "www.nysenate.gov",
      "www.nysenate.gov",
      "hcr.ny.gov",
      "ag.ny.gov",
      "www.nyc.gov",
      "www.nyc.gov",
      "www.nyc.gov",
    ]);
    // Every source note carries a "what was NOT taken" line and its own checked date.
    for (const source of guide.sources) {
      expect(source.context).toMatch(/not used|not read|not detailed|not apply|does not/);
      expect(source.context).toMatch(/[Cc]hecked September 20, 2026\./);
    }
  });
  it("pins the dryer fuel comparison to the electricity engine and to the published conversions", () => {
    const guide = guides.find((g) => g.slug === "gas-vs-electric-dryer-cost")!;
    const base = calculateElectricity(dryerFuelInput);
    const loadsPerYear = DRYER_LOADS_PER_WEEK * 52;
    // The electric side is derived from two ENERGY STAR figures and priced by the engine.
    expect(ES_TEST_LOAD_LB / ES_CEF_ELECTRIC_STANDARD).toBeCloseTo(2.150127226, 9);
    expect(base.annualKwh).toBeCloseTo(447.226463104, 9);
    expect(base.annualCost).toBeCloseTo(82.021333333, 9);
    // The alternative is the same dryer with ENERGY STAR's 70 percent reduction applied.
    expect(dryerFuelInput.alternativeAnnualKwh).toBeCloseTo(base.annualKwh * 0.3, 9);
    expect(base.comparison!.alternative).toBeCloseTo(24.6064, 9);
    expect(base.comparison!.annualSavings).toBeCloseTo(57.414933333, 9);
    expect(base.comparison!.percent).toBeCloseTo(70, 9);
    // The gas side never touches the engine: it is EIA's price divided by EIA's heat content.
    const thermsPerMcf = (1000 * BTU_PER_CUBIC_FOOT) / BTU_PER_THERM;
    expect(thermsPerMcf).toBe(10.36);
    const gasPerTherm = US_GAS_DOLLARS_PER_MCF / thermsPerMcf;
    expect(gasPerTherm).toBeCloseTo(1.480694981, 9);
    // The price ratio the guide prints, and the break-even it produces.
    const electricPerMMBtu = (US_ELECTRIC_CENTS / 100) * (1_000_000 / BTU_PER_KWH);
    const gasPerMMBtu = US_GAS_DOLLARS_PER_MCF / ((1000 * BTU_PER_CUBIC_FOOT) / 1_000_000);
    expect(electricPerMMBtu / gasPerMMBtu).toBeCloseTo(3.630151119, 9);
    const costPerLoad = base.annualCost / loadsPerYear;
    const breakEven = costPerLoad / gasPerTherm;
    expect(breakEven).toBeCloseTo(0.266316384, 9);
    // The break-even is the price ratio in disguise: the gas machine may burn that much more
    // energy and still tie. If this identity breaks, the worked example's last note is wrong.
    expect(
      breakEven / (((ES_TEST_LOAD_LB / ES_CEF_ELECTRIC_STANDARD) * BTU_PER_KWH) / BTU_PER_THERM),
    ).toBeCloseTo(electricPerMMBtu / gasPerMMBtu, 9);
    // The guide's argument: the machine moves the threshold nearly as far as the whole span of
    // state electricity rates does. Both factors are printed, so both are pinned.
    const heatPumpBreakEven = base.comparison!.alternative / loadsPerYear / gasPerTherm;
    expect(breakEven / heatPumpBreakEven).toBeCloseTo(10 / 3, 6);
    const rates = dryerRateScenarios.map((rate) => {
      const r = calculateElectricity({ ...dryerFuelInput, rate });
      return r.annualCost / loadsPerYear / gasPerTherm;
    });
    expect(rates.at(-1)! / rates[0]).toBeCloseTo(3.53588, 5);
    // Both rendered tables, cell by cell, exactly as the page prints them.
    expect(guide.sections.find((s) => s.id === "worked-example")!.table!.rows).toEqual([
      ["Electricity per load: 8.45 lbs ÷ 3.93 lbs per kWh", "2.1501 kWh"],
      ["Electricity a year: 2.1501 kWh × 208 loads", "447.23 kWh"],
      ["Electricity cost a year", "$82.02"],
      ["Electricity cost a month", "$6.84"],
      ["Electricity cost per load", "$0.3943"],
      ["Natural gas per therm: $15.34 ÷ 10.36", "$1.4807"],
      ["Therms a gas dryer may burn per load and still cost the same", "0.2663 therms"],
    ]);
    expect(guide.sections.find((s) => s.id === "your-own-rate")!.table!.rows).toEqual([
      ["14.91¢ per kWh", "$0.3206", "0.2165 therms", "$0.0962", "0.0650 therms"],
      ["18.34¢ per kWh", "$0.3943", "0.2663 therms", "$0.1183", "0.0799 therms"],
      ["29.61¢ per kWh", "$0.6367", "0.4300 therms", "$0.1910", "0.1290 therms"],
      ["34.74¢ per kWh", "$0.7470", "0.5045 therms", "$0.2241", "0.1513 therms"],
      ["52.72¢ per kWh", "$1.1335", "0.7656 therms", "$0.3401", "0.2297 therms"],
    ]);
    // The gas efficiency threshold is reported and never converted, because the DOE test
    // procedure that defines its denominator could not be read. No therm figure may derive
    // from it, so it must not appear in any calculation.
    expect(ES_CEF_VENTED_GAS).toBe(3.48);
    const label = guide.sections.find((s) => s.id === "not-on-the-label")!.table!;
    expect(label.rows.map((r) => r[0])).toEqual([
      "Vented gas: 3.48 lbs/kWh",
      "Standard electric: 3.93 lbs/kWh",
    ]);
    // The gas ratio may be printed but never converted, so no cell may mention therms.
    expect(label.rows[0][1]).not.toMatch(/therm/i);
    for (const section of guide.sections) {
      for (const index of section.sourceIndexes ?? [])
        expect(guide.sources[index]?.url).toMatch(/^https:\/\//);
      for (const row of section.table?.rows ?? [])
        expect(row).toHaveLength(section.table!.headers.length);
    }
    // Every source is a fetched federal primary source; no retailer or competitor article.
    expect(guide.sources.map((s) => new URL(s.url).hostname)).toEqual([
      "www.eia.gov",
      "www.eia.gov",
      "www.eia.gov",
      "www.eia.gov",
      "consumer.ftc.gov",
      "www.ftc.gov",
      "www.energystar.gov",
      "www.energystar.gov",
    ]);
  });
  it("pins the dryer consumption guide to the engine and to EPA's published per-model data", () => {
    const guide = guides.find((g) => g.slug === "clothes-dryer-electricity-cost")!;
    const base = calculateElectricity(dryerElectricityInput);
    // The watts-and-hours route must reproduce EPA's published annual figure exactly, not
    // approximate it. If this drifts, the worked example's first note is false.
    expect(base.annualKwh).toBeCloseTo(VENTED_ELECTRIC_ANNUAL_KWH, 9);
    expect(dryerElectricityInput.appliances[0].mode).toBe("watts");
    expect(dryerElectricityInput.appliances[0].watts).toBeCloseTo(1790.341578, 6);
    expect(dryerElectricityInput.appliances[0].hours).toBeCloseTo(
      VENTED_ELECTRIC_CYCLE_MINUTES / 60,
      9,
    );
    expect(base.annualCost).toBeCloseTo(111.5072, 9);
    expect(base.monthlyCost).toBeCloseTo(9.292266667, 9);
    expect(base.annualCost / ES_CYCLES_PER_YEAR).toBeCloseTo(0.394018375, 9);
    // The second machine is EPA's published ventless median, not a percentage applied to the
    // first one. That is the boundary against the companion fuel guide, which does apply one.
    expect(dryerElectricityInput.alternativeAnnualKwh).toBe(VENTLESS_MEDIAN_ANNUAL_KWH);
    expect(base.comparison!.alternative).toBeCloseTo(48.7844, 9);
    expect(base.comparison!.annualSavings).toBeCloseTo(62.7228, 9);
    expect(base.comparison!.percent).toBeCloseTo(56.25, 9);
    // The guide's argument, in the two factors it prints: the load count moves the bill far
    // further than the machine does.
    const loads = dryerLoadScenarios.map((count) => {
      const annualKwh = (VENTED_ELECTRIC_ANNUAL_KWH / ES_CYCLES_PER_YEAR) * count * (365.2425 / 7);
      return calculateElectricity({
        ...dryerElectricityInput,
        appliances: [{ ...dryerElectricityInput.appliances[0], mode: "annual", annualKwh }],
        alternativeAnnualKwh: null,
      });
    });
    expect(loads.at(-1)!.annualKwh / loads[0].annualKwh).toBeCloseTo(15, 9);
    expect(VENTED_ELECTRIC_ANNUAL_KWH / VENTLESS_MEDIAN_ANNUAL_KWH).toBeCloseTo(2.285714286, 9);
    // The ENERGY STAR row of the scenario table must land back on the worked example, which is
    // what lets the guide claim the two entry modes agree.
    expect(loads[2].annualKwh).toBeCloseTo(base.annualKwh, 9);
    expect(loads[2].annualCost).toBeCloseTo(base.annualCost, 9);
    // RECS is the counterweight and must stay above the certified figure, never be blended
    // into it: it measures households, not machines.
    expect(RECS_DRYER_KWH_ALL_HOMES).toBeGreaterThan(VENTED_ELECTRIC_ANNUAL_KWH);
    expect(RECS_MEMBER_ROWS.at(-1)!.kwh / RECS_MEMBER_ROWS[0].kwh).toBeCloseTo(3.148337596, 9);
    // Gas has no row anywhere in this guide: its kWh column is multi-source equivalent energy,
    // and the fuel comparison belongs to the companion guide.
    expect(PF_TYPE_ROWS.every((row) => row.type.startsWith("Electric"))).toBe(true);
    const types = guide.sections.find((s) => s.id === "the-machine")!.table!;
    expect(types.rows.every((row) => !/gas/i.test(row[0]))).toBe(true);
    expect(guide.sections.some((s) => /therm/i.test(JSON.stringify(s)))).toBe(false);
    // Both engine-generated tables, cell by cell, exactly as the page prints them.
    expect(guide.sections.find((s) => s.id === "worked-example")!.table!.rows).toEqual([
      ["Electricity a cycle: 1,790 W × 1.2 hours", "2.1484 kWh"],
      ["Electricity a year", "608.00 kWh"],
      ["Electricity cost a year", "$111.51"],
      ["Electricity cost a month", "$9.29"],
      ["Electricity cost a load", "$0.3940"],
      ["The ventless comparison: 266 kWh a year", "$48.78"],
      ["Difference a year", "$62.72, or 56.25%"],
    ]);
    expect(guide.sections.find((s) => s.id === "loads-a-week")!.table!.rows).toEqual([
      ["1", "112.10 kWh", "$20.56", "$1.71"],
      ["4", "448.39 kWh", "$82.24", "$6.85"],
      ["5.42 — ENERGY STAR's assumption", "608.00 kWh", "$111.51", "$9.29"],
      ["9", "1,008.89 kWh", "$185.03", "$15.42"],
      ["15", "1,681.48 kWh", "$308.38", "$25.70"],
    ]);
    // The anatomy table must keep saying what is not published. It is the guide's only
    // [UNKNOWN], and dropping it would imply a peak draw was established.
    const anatomy = guide.sections.find((s) => s.id === "anatomy")!.table!;
    expect(anatomy.rows.at(-1)).toEqual([
      "Peak draw of the heating element",
      "Not published",
      "Not on the Product Finder, not on any label, and the DOE test procedure sits behind a bot check this site does not complete.",
    ]);
    expect(PF_VENTED_ELECTRIC_AT_608).toBeLessThan(PF_VENTED_ELECTRIC_MODELS);
    for (const section of guide.sections) {
      for (const index of section.sourceIndexes ?? [])
        expect(guide.sources[index]?.url).toMatch(/^https:\/\//);
      for (const row of section.table?.rows ?? [])
        expect(row).toHaveLength(section.table!.headers.length);
    }
    // Every source is a fetched federal primary source; no retailer or competitor article.
    expect(guide.sources.map((s) => new URL(s.url).hostname)).toEqual([
      "www.energystar.gov",
      "www.energystar.gov",
      "www.eia.gov",
      "www.eia.gov",
      "www.energystar.gov",
      "consumer.ftc.gov",
    ]);
  });
  it("uses the commuter-benefit fare example without inventing a tax saving", () => {
    const guide = guides.find((g) => g.slug === "commuter-benefit-pretax-savings")!;
    const first = calculateCommute(commuterBenefitGuideInput);
    const second = calculateCommute({ ...commuterBenefitGuideInput });
    expect(first.transit!.annual).toBe(2400);
    expect(second.transit!.annual).toBe(200 * 12);
    expect(calculateCommute({ ...commuterBenefitGuideInput, days: 0 }).transit!.annual).toBe(2400);
    const example = guideExample(guide.exampleId ?? guide.tool);
    expect(example.rows).toContainEqual(["Annual transit fare: $200 × 12", "$2,400.00"]);
    expect(example.rows).toContainEqual(["Tax saving", "Not calculated"]);
    expect(example.caption).not.toContain("$12,000");
  });
  it("keeps conditional payroll illustrations separate from calculator results and sources", () => {
    const guide = guides.find((g) => g.slug === "commuter-benefit-pretax-savings")!;
    const illustration = guide.sections.find((s) => s.id === "payroll-tax-illustration")!;
    expect(illustration.paragraphs.join(" ")).toContain(
      "not tax results produced by the commute calculator",
    );
    expect(illustration.table!.rows.map((row) => row[2])).toEqual([
      "$200 × 6.2% = $12.40",
      "$200 × 1.45% = $2.90",
      "$12.40 + $2.90 = $15.30",
    ]);
    expect(illustration.table!.notes.join(" ")).toContain("$2,400 × 7.65% = $183.60");
    expect(illustration.table!.notes.join(" ")).toContain("annual Social Security saving is zero");
    for (const section of guide.sections) {
      for (const index of section.sourceIndexes ?? [])
        expect(guide.sources[index]?.url).toMatch(/^https:/);
      for (const row of section.table?.rows ?? [])
        expect(row).toHaveLength(section.table!.headers.length);
    }
    for (const source of guide.sources.filter((s) => !s.url.includes("realcosttools.online"))) {
      expect(sourceRegistry.find((s) => s.url === source.url)?.checked).toBe("2026-09-12");
    }
    expect(toolContent.commute.sourceIndexes.map((i) => sourceRegistry[i].url)).toEqual([
      "https://newsroom.aaa.com/asset/2025-your-driving-cost-fact-sheet/",
      "https://www.irs.gov/tax-professionals/standard-mileage-rates",
    ]);
    // HUD's worstcase page was re-read on 23 Sep 2026 when its unverified utilities claim was removed.
    const hud = "https://www.huduser.gov/portal/worstcase.html";
    // EIA Table 5.6.A was re-read on 26 Sep 2026 for the July 2026 snapshot (released 24 Sep).
    const eia = "https://www.eia.gov/electricity/monthly/";
    // The IRS mileage-rate page was re-read on 27 Sep 2026 for the week-01 gas money guide.
    const irs = "https://www.irs.gov/tax-professionals/standard-mileage-rates";
    expect(sourceRegistry.find((s) => s.url === irs)?.checked).toBe("2026-09-27");
    expect(sourceRegistry.filter((s) => s.url === irs)).toHaveLength(1);
    expect(
      sourceRegistry
        .slice(0, 6)
        .filter((s) => s.url !== hud && s.url !== eia && s.url !== irs)
        .every((s) => s.checked === "2026-09-05"),
    ).toBe(true);
    expect(sourceRegistry.find((s) => s.url === eia)?.checked).toBe("2026-09-26");
    expect(sourceRegistry.find((s) => s.url === hud)?.checked).toBe("2026-09-23");
    expect(sourceRegistry.find((s) => s.url === hud)?.why).not.toContain("utilities");
  });
});
