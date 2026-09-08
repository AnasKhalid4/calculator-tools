// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { configureAnalytics, track, type AnalyticsEvent } from "../lib/analytics";
import {
  analyticsPage,
  analyticsReferrer,
  privacySignal,
  startAnalytics,
  stopAnalytics,
  validMeasurementId,
} from "../lib/analytics-provider";
import { ContactDetails } from "../components/contact-details";
const testId = "G-TEST123456";
beforeEach(() => {
  window.history.replaceState({}, "", "/tools/commute-cost?salary=90000#private");
  Object.defineProperty(navigator, "doNotTrack", { configurable: true, value: "0" });
});
afterEach(() => {
  cleanup();
  configureAnalytics(undefined);
  vi.restoreAllMocks();
  document.getElementById("realcosttools-ga4")?.remove();
  delete (window as Window & { gtag?: unknown }).gtag;
  delete (window as Window & { dataLayer?: unknown }).dataLayer;
});
describe("analytics privacy boundary", () => {
  it("sends nothing without an enabled sink and discards arbitrary event/tool names", () => {
    track("calculation_complete", "car");
    const sink = vi.fn();
    configureAnalytics(sink);
    track("salary=100000" as AnalyticsEvent, "car");
    track("calculation_complete", "private input" as "car");
    expect(sink).not.toHaveBeenCalled();
    track("related_tool_click", "commute", "rent");
    expect(sink).toHaveBeenCalledExactlyOnceWith({
      event: "related_tool_click",
      tool: "commute",
      targetTool: "rent",
    });
  });
  it("allows only known public routes and removes query strings, fragments and referrer paths", () => {
    expect(analyticsPage("/tools/commute-cost?salary=90000#private")).toBe(
      "https://realcosttools.online/tools/commute-cost",
    );
    expect(analyticsPage("/private-name-123")).toBeNull();
    expect(analyticsReferrer("https://google.com/search?q=private#secret")).toBe(
      "https://google.com/",
    );
    expect(analyticsReferrer("javascript:private")).toBe("");
    expect(validMeasurementId("G-abc&unsafe=1")).toBe(false);
  });
  it("keeps event parameters limited and stops collection after withdrawal", () => {
    const gtag = vi.fn();
    Object.defineProperty(window, "gtag", { configurable: true, writable: true, value: gtag });
    const pageView = startAnalytics(testId, "/tools/commute-cost");
    expect(document.getElementById("realcosttools-ga4")).toHaveAttribute(
      "src",
      `https://www.googletagmanager.com/gtag/js?id=${testId}`,
    );
    pageView?.("/tools/commute-cost?salary=90000");
    track("calculation_complete", "commute");
    const payload = gtag.mock.lastCall?.[2];
    expect(Object.keys(payload).sort()).toEqual([
      "page_location",
      "page_referrer",
      "page_title",
      "send_to",
      "tool_id",
    ]);
    expect(JSON.stringify(gtag.mock.calls)).not.toMatch(/90000|#private|salary/);
    stopAnalytics(testId);
    const before = gtag.mock.calls.length;
    track("calculation_complete", "commute");
    pageView?.("/tools/commute-cost");
    expect(gtag).toHaveBeenCalledTimes(before);
  });
  it("does not load GA for an invalid ID or browser privacy signal", () => {
    expect(startAnalytics("", "/")).toBeNull();
    Object.defineProperty(navigator, "doNotTrack", { configurable: true, value: "1" });
    expect(privacySignal()).toBe(true);
    expect(startAnalytics(testId, "/")).toBeNull();
    expect(document.getElementById("realcosttools-ga4")).toBeNull();
  });
});
describe("operator contact", () => {
  it("opens the confirmed inbox and provides a fallback without claiming delivery", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("clipboard denied"));
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<ContactDetails />);
    expect(screen.getByRole("link", { name: "Write an email ↗" })).toHaveAttribute(
      "href",
      "mailto:anaskhalid40400@gmail.com?subject=RealCostTools%20question%20or%20correction",
    );
    fireEvent.click(screen.getByRole("button", { name: "Copy email address" }));
    expect(await screen.findByText(/Select and copy the email address above/)).toBeVisible();
    expect(writeText).toHaveBeenCalledWith("anaskhalid40400@gmail.com");
    expect(screen.queryByText(/message sent/i)).not.toBeInTheDocument();
  });
});
