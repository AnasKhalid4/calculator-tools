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
  const settingsButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const visible = open || (choice === null && !blocked);
  // With analytics off there is nothing to choose, so the first visit gets one line and an OK.
  const notice = !analyticsConfigured && !open;
  useEffect(() => {
    if (open) panel.current?.focus({ preventScroll: true });
  }, [open]);
  function close() {
    setOpen(false);
    if (open) settingsButton.current?.focus({ preventScroll: true });
  }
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
    close();
  }
  return (
    <>
      <button
        className="plain-button analytics-settings"
        type="button"
        ref={settingsButton}
        aria-expanded={visible}
        aria-controls={visible ? "cookie-settings" : undefined}
        onClick={() => setOpen(true)}
      >
        Cookie settings
      </button>
      {visible && (
        <dialog
          open
          id="cookie-settings"
          aria-modal="false"
          ref={panel}
          tabIndex={-1}
          className={"analytics-consent" + (notice ? " storage-notice" : "")}
          aria-labelledby="analytics-heading"
          onKeyDown={(event) => {
            if (event.key === "Escape" && open) close();
          }}
        >
          <h2 id="analytics-heading">Cookies and browser storage</h2>
          <p>
            {blocked
              ? "Analytics is off because your browser sends a privacy signal."
              : analyticsConfigured
                ? "May we use Google Analytics cookies to count visits and calculator actions? Your calculator inputs and saved scenario names are not sent. Calculators work with either choice."
                : "Saved scenarios and settings stay in this browser. No tracking cookies."}{" "}
            <Link href="/privacy">Privacy details</Link>
          </p>
          <div className="actions">
            {!blocked && (
              <button className="button secondary" type="button" onClick={() => choose("declined")}>
                {analyticsConfigured ? "Decline analytics" : "OK"}
              </button>
            )}
            {!blocked && analyticsConfigured && (
              <button className="button secondary" type="button" onClick={() => choose("accepted")}>
                Allow analytics
              </button>
            )}
            {open && (
              <button className="plain-button" type="button" onClick={close}>
                Close settings
              </button>
            )}
          </div>
        </dialog>
      )}
    </>
  );
}
