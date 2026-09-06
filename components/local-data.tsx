"use client";
import { useMemo, useState } from "react";
import { useSavedScenarios, useRecentTools } from "./local-state";
import Link from "next/link";
import { clearLocalData } from "@/lib/storage";
import { tools, type ToolId } from "@/lib/catalog";
import { Arrow } from "./brand";
export function RecentCalculations() {
  const recentRaw = useRecentTools();
  const recent = useMemo<ToolId[]>(() => {
    try {
      const p = JSON.parse(recentRaw || "[]");
      return Array.isArray(p)
        ? p.filter((x): x is ToolId => typeof x === "string" && tools.some((t) => t.id === x))
        : [];
    } catch {
      return [];
    }
  }, [recentRaw]);
  const count = useSavedScenarios().items.length;
  if (!recent.length && !count) return null;
  return (
    <section className="recent-section">
      <div className="section-label">
        <span>CONTINUE WHERE YOU LEFT OFF</span>
        <span>ON THIS DEVICE ONLY</span>
      </div>
      <div className="recent-links">
        {recent.map((id) => {
          const t = tools.find((t) => t.id === id)!;
          return (
            <Link key={id} href={"/tools/" + t.slug}>
              {t.title}
              <Arrow />
            </Link>
          );
        })}
      </div>
      {count > 0 && (
        <p className="muted small">
          {count} saved {count === 1 ? "scenario" : "scenarios"} on this device. Open a tool to load
          or compare.
        </p>
      )}
    </section>
  );
}
export function ClearStorage() {
  const [message, setMessage] = useState(""),
    [confirm, setConfirm] = useState(false);
  return (
    <div className="storage-controls">
      <p>
        Remove saved scenarios, recent tool history, and remembered preferences from this browser.
      </p>
      {!confirm ? (
        <button className="button secondary" onClick={() => setConfirm(true)}>
          Clear local calculator data
        </button>
      ) : (
        <div className="actions">
          <button
            className="button"
            onClick={() => {
              setMessage(
                clearLocalData()
                  ? "Calculator data was cleared from this browser."
                  : "Browser storage is unavailable. You can clear it in browser settings.",
              );
              setConfirm(false);
            }}
          >
            Confirm clear data
          </button>
          <button className="button secondary" onClick={() => setConfirm(false)}>
            Cancel
          </button>
        </div>
      )}
      <output>{message}</output>
    </div>
  );
}
