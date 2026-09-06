import type { ToolId } from "./catalog";
export type AnalyticsEvent =
  | "tool_view"
  | "calculation_complete"
  | "calculation_error"
  | "scenario_save"
  | "scenario_compare"
  | "copy_summary"
  | "print_result";
export type AnalyticsPayload = { event: AnalyticsEvent; tool: ToolId };
let sink: ((payload: AnalyticsPayload) => void) | undefined;
// No provider, persistence, network request, field value, or scenario name by default.
// Configure a consent-aware sink only after updating the privacy notice.
export function configureAnalytics(next: typeof sink) {
  sink = next;
}
export function track(event: AnalyticsEvent, tool: ToolId) {
  if (process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== "true" || !sink) return;
  if (!["car", "rent", "electricity", "commute"].includes(tool)) return;
  if (
    ![
      "tool_view",
      "calculation_complete",
      "calculation_error",
      "scenario_save",
      "scenario_compare",
      "copy_summary",
      "print_result",
    ].includes(event)
  )
    return;
  try {
    sink({ event, tool });
  } catch {
    /* Optional metrics cannot break a calculation. */
  }
}
