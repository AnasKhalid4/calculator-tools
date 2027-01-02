import { fieldErrors } from "../lib/validation/messages";
import { splitSchema } from "../lib/validation/split-schema";
import { it, expect } from "vitest";
import { calculateSplit } from "../lib/calculations/split";
import { splitDefault as d, normalizeSplit, splitResult } from "../lib/split-tool";
import { resultSummary } from "../lib/results";
it("only changes the rent component, including with a separate parking fee", () => {
  const r = calculateSplit(d);
  expect(r).toMatchObject({
    total: 1975,
    rent: [900, 900],
    bills: [50, 50],
    equal: [1025, 950],
    area: [1205, 770],
    income: [845, 1130],
  });
  expect(splitResult(d).insights.map((x) => x.value)).toEqual(["$360.00", "$360.00"]);
  expect(resultSummary("Split", splitResult(d), false)).not.toMatch(/3,?000|4,?500/);
});
it("awards cents by remainder then letter, for rent and bills separately", () => {
  const r = calculateSplit({
    ...d,
    count: 3,
    rent: 1000,
    utilities: 0,
    extraA: 0,
    areaA: 1,
    areaB: 1,
    areaC: 1,
  });
  expect(r.equal).toEqual([333.34, 333.33, 333.33]);
  expect(r.area).toEqual(r.equal);
  expect(r.income).toBeNull();
  expect(calculateSplit({ ...d, rent: 0.01, utilities: 0.01, extraA: 0 }).income).toEqual([
    0.01, 0.01,
  ]);
});
it("leaves incomplete methods out independently and never charges inactive people", () => {
  const r = calculateSplit(normalizeSplit({ ...d, areaA: "", extraC: -500, incomeA: "0" }));
  expect(r).toMatchObject({ area: null, income: [125, 1850], total: 1975 });
  expect(calculateSplit({ ...d, incomeA: 0, incomeB: 0 }).income).toBeNull();
  expect(calculateSplit({ ...d, areaA: 0, incomeB: null })).toMatchObject({
    area: null,
    income: null,
    equal: [1025, 950],
  });
  for (const bad of [
    { count: 7 },
    { rent: 0 },
    { utilities: -1 },
    { incomeA: 0.001 },
    { extraA: -1 },
    { areaA: Infinity },
    normalizeSplit({ ...d, rent: "" }),
  ])
    expect(() => calculateSplit({ ...d, ...bad })).toThrow();
});
it("reconciles every method to the cent with varying household sizes", () => {
  for (let count = 2; count <= 6; count++)
    for (let k = 1; k <= 15; k++) {
      const input: typeof d = { ...d, count, rent: 972.43, utilities: 50.17 };
      for (let i = 0; i < count; i++) {
        const id = "ABCDEF"[i];
        input["area" + id] = 100 + i * k;
        input["income" + id] = i * k + 0.33;
        input["extra" + id] = i;
      }
      const r = calculateSplit(input);
      for (const list of [r.equal, r.area!, r.income!])
        expect(list.reduce((s, v) => s + Math.round(v * 100), 0)).toBe(
          97243 + 5017 + count * (count - 1) * 50,
        );
    }
});
it("pins the published comparisons and example shortfall", async () => {
  const { searchContent } = await import("../lib/search-content");
  const text = searchContent.split.faq.map((x) => x.a).join(" ");
  for (const s of ["$1,080", "$1,205", "$720", "$333.34", "$333.33", "$950"])
    expect(text).toContain(s);
  expect(searchContent.split.intro).toContain("$1,025");
  const r = calculateSplit(d);
  expect(r.total - r.income![0] - r.area![1]).toBe(360);
  expect(r.area![0] - r.equal[0]).toBe(180);
  expect(r.equal[0] - r.income![0]).toBe(180);
});

it("states the same minimum for negative and zero rent", () => {
  for (const rent of [-1, 0]) {
    const result = splitSchema.safeParse({ ...d, rent });
    expect(result.success).toBe(false);
    expect(fieldErrors(result.error!.issues).rent).toBe("Enter 0.01 or more.");
  }
  expect(calculateSplit({ ...d, rent: 0.01 }).rent).toEqual([0.01, 0]);
});
