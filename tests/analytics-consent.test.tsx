// @vitest-environment jsdom
import React from "react";
import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { AnalyticsConsent } from "../components/analytics-consent";
import { configureAnalytics, track } from "../lib/analytics";
const state = vi.hoisted(() => ({ enabled: true, path: "/tools/commute-cost" }));
vi.mock("next/navigation", () => ({ usePathname: () => state.path }));
vi.mock("next/link", () => ({
  default: ({ children, ...props }: React.ComponentProps<"a">) => <a {...props}>{children}</a>,
}));
vi.mock("../lib/analytics-config", () => ({
  get analyticsConfigured() {
    return state.enabled;
  },
  measurementId: "G-TEST123456",
  validMeasurementId: (value: string) => /^G-[A-Z0-9]{6,20}$/.test(value),
}));
beforeEach(() => {
  localStorage.clear();
  state.enabled = true;
  state.path = "/tools/commute-cost";
  window.history.replaceState({}, "", state.path);
  Object.defineProperty(navigator, "doNotTrack", { configurable: true, value: "0" });
  Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: false });
});
afterEach(() => {
  cleanup();
  configureAnalytics(undefined);
  document.getElementById("realcosttools-ga4")?.remove();
  delete (window as Window & { gtag?: unknown }).gtag;
  delete (window as Window & { dataLayer?: unknown }).dataLayer;
});
describe("optional analytics activation", () => {
  it("offers necessary storage settings without enabling an unconfigured provider", () => {
    state.enabled = false;
    const { unmount } = render(<AnalyticsConsent />);
    expect(screen.getByText(/No optional cookies are requested/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Allow analytics" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue with necessary storage" }));
    expect(screen.queryByText(/No optional cookies are requested/)).not.toBeInTheDocument();
    unmount();
    render(<AnalyticsConsent />);
    expect(screen.queryByText(/No optional cookies are requested/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cookie settings" }));
    expect(screen.getByRole("dialog", { name: "Cookies and browser storage" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.getByRole("button", { name: "Cookie settings" })).toHaveFocus();
    expect(document.getElementById("realcosttools-ga4")).toBeNull();
  });
  it("requires acceptance, deduplicates page views and stops after declining", () => {
    const gtag = vi.fn();
    Object.defineProperty(window, "gtag", { configurable: true, writable: true, value: gtag });
    const { rerender } = render(<AnalyticsConsent />);
    expect(document.getElementById("realcosttools-ga4")).toBeNull();
    track("calculation_complete", "commute");
    expect(gtag).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Allow analytics" }));
    const views = () =>
      gtag.mock.calls.filter(([type, name]) => type === "event" && name === "page_view");
    expect(views()).toHaveLength(1);
    rerender(<AnalyticsConsent />);
    expect(views()).toHaveLength(1);
    state.path = "/contact";
    window.history.replaceState({}, "", state.path);
    rerender(<AnalyticsConsent />);
    expect(views()).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Cookie settings" }));
    fireEvent.click(screen.getByRole("button", { name: "Decline analytics" }));
    const before = gtag.mock.calls.length;
    track("calculation_complete", "car");
    expect(gtag).toHaveBeenCalledTimes(before);
    expect(localStorage.getItem("us-decision-tools:analytics-consent:v1")).toBe("declined");
    expect(JSON.stringify(gtag.mock.calls)).not.toContain("calculation_complete");
  });
  it("honors a browser privacy signal even with previously accepted consent", () => {
    localStorage.setItem("us-decision-tools:analytics-consent:v1", "accepted");
    Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: true });
    render(<AnalyticsConsent />);
    expect(document.getElementById("realcosttools-ga4")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Cookie settings" }));
    expect(
      screen.getByText(/Analytics is off because your browser sends a privacy signal/),
    ).toBeVisible();
    expect(screen.queryByRole("button", { name: "Allow analytics" })).not.toBeInTheDocument();
  });
});
