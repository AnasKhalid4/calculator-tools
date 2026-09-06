import { describe, it, expect } from "vitest";
import { decodeScenarios } from "../lib/storage";
import { commuteDefault, carDefault } from "../lib/defaults";
const scenario = {
  id: "test-1",
  tool: "commute",
  name: "Downtown",
  createdAt: "2026-09-05T10:00:00.000Z",
  input: commuteDefault,
  quality: {},
};
describe("privacy and storage validation", () => {
  it("handles missing, corrupt, and incompatible storage", () => {
    for (const raw of [null, "{broken", "null", "[]", "{}", '{"version":2,"scenarios":[]}'])
      expect(decodeScenarios(raw)).toEqual([]);
  });
  it("round-trips a complete scenario", () => {
    expect(decodeScenarios(JSON.stringify({ version: 1, scenarios: [scenario] }))).toEqual([
      scenario,
    ]);
  });
  it("rejects malformed saved calculator input", () => {
    expect(
      decodeScenarios(
        JSON.stringify({
          version: 1,
          scenarios: [{ ...scenario, input: { ...commuteDefault, mpg: 0 } }],
        }),
      ),
    ).toEqual([]);
  });
  it("preserves valid entries alongside invalid ones", () => {
    expect(
      decodeScenarios(JSON.stringify({ version: 1, scenarios: [{ bad: true }, scenario] })),
    ).toHaveLength(1);
  });
  it("rejects mismatched tool payloads", () =>
    expect(
      decodeScenarios(
        JSON.stringify({ version: 1, scenarios: [{ ...scenario, input: carDefault }] }),
      ),
    ).toEqual([]));
  it("rejects excessive payloads", () =>
    expect(
      decodeScenarios(JSON.stringify({ version: 1, scenarios: Array(51).fill(scenario) })),
    ).toEqual([]));
  it("discards unknown keys from saved inputs", () => {
    const r = decodeScenarios(
      JSON.stringify({
        version: 1,
        scenarios: [{ ...scenario, input: { ...commuteDefault, trackingSecret: "bad" } }],
      }),
    );
    expect(r[0].input).not.toHaveProperty("trackingSecret");
  });
});
