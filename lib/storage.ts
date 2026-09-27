import { z } from "zod";
import { schemas } from "./validation/schemas";
import { tools, type ToolId } from "./catalog";
export type SavedScenario = {
  id: string;
  tool: ToolId;
  name: string;
  createdAt: string;
  input: unknown;
  quality: Record<string, string>;
};
const scenarioSchema = z.object({
  id: z.string().min(1).max(100),
  tool: z.enum(["car", "rent", "electricity", "commute", "trip", "salary"]),
  name: z.string().trim().min(1).max(80),
  createdAt: z.iso.datetime(),
  input: z.unknown(),
  quality: z.record(z.string(), z.string()),
});
export const STORAGE_KEY = "us-decision-tools:scenarios:v1";
export function decodeScenarios(raw: string | null): SavedScenario[] {
  if (!raw) return [];
  try {
    const envelope = JSON.parse(raw) as unknown;
    const p = z
      .object({ version: z.literal(1), scenarios: z.array(z.unknown()).max(50) })
      .safeParse(envelope);
    if (!p.success) return [];
    return p.data.scenarios.flatMap((item) => {
      const s = scenarioSchema.safeParse(item);
      if (!s.success) return [];
      // Tools added from week 01 on validate their own saved inputs in their calculator, so
      // their schemas stay out of this shared module.
      const schema = s.data.tool in schemas ? schemas[s.data.tool as keyof typeof schemas] : null;
      if (!schema) return [s.data];
      const i = schema.safeParse(s.data.input);
      return i.success ? [{ ...s.data, input: i.data }] : [];
    });
  } catch {
    return [];
  }
}
export function readSaved() {
  try {
    return { items: decodeScenarios(localStorage.getItem(STORAGE_KEY)), available: true };
  } catch {
    return { items: [], available: false };
  }
}
export function writeSaved(items: SavedScenario[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, scenarios: items.slice(-50) }));
    window.dispatchEvent(new Event("decision-storage"));
    return true;
  } catch {
    return false;
  }
}
export function recordRecent(tool: ToolId) {
  try {
    const raw = JSON.parse(localStorage.getItem("us-decision-tools:recent:v1") ?? "[]") as unknown;
    const prior = Array.isArray(raw)
      ? raw.filter(
          (x): x is ToolId => typeof x === "string" && tools.some((t) => t.id === x) && x !== tool,
        )
      : [];
    localStorage.setItem(
      "us-decision-tools:recent:v1",
      JSON.stringify([tool, ...prior].slice(0, 4)),
    );
  } catch {
    /* Calculators remain available when storage is blocked. */
  }
}
export function getRecent(): ToolId[] {
  try {
    const raw = JSON.parse(localStorage.getItem("us-decision-tools:recent:v1") ?? "[]") as unknown;
    return Array.isArray(raw)
      ? raw.filter((x): x is ToolId => typeof x === "string" && tools.some((t) => t.id === x))
      : [];
  } catch {
    return [];
  }
}
export function clearLocalData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("us-decision-tools:recent:v1");
    localStorage.removeItem("us-decision-tools:preferences:v1");
    window.dispatchEvent(new Event("decision-storage"));
    return true;
  } catch {
    return false;
  }
}
