"use client";
import { useMemo, useSyncExternalStore } from "react";
import { decodeScenarios, STORAGE_KEY } from "@/lib/storage";
const unavailable = "__storage_unavailable__";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("decision-storage", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("decision-storage", callback);
  };
}
function read(key: string) {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return unavailable;
  }
}
export function useSavedScenarios() {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(STORAGE_KEY),
    () => "",
  );
  const items = useMemo(() => decodeScenarios(raw), [raw]);
  return { items, available: raw !== unavailable };
}
export function useRecentTools() {
  const raw = useSyncExternalStore(
    subscribe,
    () => read("us-decision-tools:recent:v1"),
    () => "",
  );
  return raw;
}
