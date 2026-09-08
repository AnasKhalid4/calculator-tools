"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { tools } from "@/lib/catalog";
import { track } from "@/lib/analytics";
import {
  analyticsConfigured,
  measurementId,
  analyticsPage,
  privacySignal,
  readConsent,
  saveConsent,
  startAnalytics,
  stopAnalytics,
} from "@/lib/analytics-provider";

function subscribeConsent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("analytics-consent-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("analytics-consent-change", callback);
  };
}
const consentSnapshot = () => (privacySignal() ? ("blocked" as const) : readConsent());
const serverConsent = () => "loading" as const;

export function AnalyticsConsent() {
  const pathname = usePathname();
  const choice = useSyncExternalStore(subscribeConsent, consentSnapshot, serverConsent);
  const [open, setOpen] = useState(false);
  const blocked = choice === "blocked";
  const lastView = useRef<string | null>(null);
  useEffect(() => {
    if (!analyticsConfigured || choice === "loading") return;
    if (choice !== "accepted" || blocked || !analyticsPage(pathname)) {
      stopAnalytics(measurementId);
      lastView.current = null;
      return;
    }
    const pageView = startAnalytics(measurementId, pathname);
    if (pageView && lastView.current !== pathname) {
      pageView(pathname);
      lastView.current = pathname;
      const tool = tools.find((item) => pathname === "/tools/" + item.slug);
      if (tool) track("tool_view", tool.id);
    }
  }, [pathname, choice, blocked]);
  function choose(next: "accepted" | "declined") {
    if (next === "declined") stopAnalytics(measurementId);
    saveConsent(next);
    setOpen(false);
  }
  if (!analyticsConfigured) return null;
  return (
    <>
      <button
        className="plain-button analytics-settings"
        type="button"
        onClick={() => setOpen(true)}
      >
        Analytics settings
      </button>
      {(open || (choice === null && !blocked)) && (
        <section className="analytics-consent" aria-labelledby="analytics-heading">
          <h2 id="analytics-heading">Optional usage analytics</h2>
          <p>
            {blocked
              ? "Analytics is off because your browser sends a privacy signal."
              : "May we use Google Analytics cookies to count visits and calculator actions? Your calculator inputs and saved scenario names are not sent. Calculators work with either choice."}{" "}
            <Link href="/privacy">Privacy details</Link>
          </p>
          <div className="actions">
            {!blocked && (
              <button className="button secondary" type="button" onClick={() => choose("declined")}>
                Decline analytics
              </button>
            )}
            {!blocked && (
              <button className="button secondary" type="button" onClick={() => choose("accepted")}>
                Allow analytics
              </button>
            )}
            {open && (
              <button className="plain-button" type="button" onClick={() => setOpen(false)}>
                Close settings
              </button>
            )}
          </div>
        </section>
      )}
    </>
  );
}
