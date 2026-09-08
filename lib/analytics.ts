import type { ToolId } from "./catalog";
export type AnalyticsEvent =
  | "tool_view"
  | "calculator_start"
  | "calculation_complete"
  | "calculation_incomplete"
  | "calculation_error"
  | "related_tool_click"
  | "scenario_save"
  | "scenario_compare"
  | "copy_summary"
  | "print_result";
export type AnalyticsPayload = { event: AnalyticsEvent; tool: ToolId; targetTool?: ToolId };
let sink: ((payload: AnalyticsPayload) => void) | undefined;
// The consent-aware provider owns activation. Never queue pre-consent activity.
export function configureAnalytics(next: typeof sink) {
  sink = next;
}
export function track(event: AnalyticsEvent, tool: ToolId, targetTool?: ToolId) {
  if (!sink) return;
  if (!["car", "rent", "electricity", "commute"].includes(tool)) return;
  if (
    ![
      "tool_view",
      "calculator_start",
      "calculation_complete",
      "calculation_incomplete",
      "calculation_error",
      "related_tool_click",
      "scenario_save",
      "scenario_compare",
      "copy_summary",
      "print_result",
    ].includes(event)
  )
    return;
  try {
    const payload: AnalyticsPayload = { event, tool };
    if (event === "related_tool_click") {
      if (!targetTool || !["car", "rent", "electricity", "commute"].includes(targetTool)) return;
      payload.targetTool = targetTool;
    }
    sink(payload);
  } catch {
    /* Optional metrics cannot break a calculation. */
  }
}
