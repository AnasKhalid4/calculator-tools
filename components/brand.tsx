import { CarFront, House, PlugZap, Route, ArrowUpRight } from "lucide-react";
import type { ToolId } from "@/lib/catalog";
export function ToolIcon({ id, size = 28 }: { id: ToolId; size?: number }) {
  const Icon = { car: CarFront, rent: House, electricity: PlugZap, commute: Route }[id];
  return <Icon size={size} strokeWidth={1.4} aria-hidden="true" />;
}
export function Arrow() {
  return <ArrowUpRight size={19} strokeWidth={1.6} aria-hidden="true" />;
}
export function TrustRow() {
  return (
    <div className="trust-row">
      <span>Free to use</span>
      <span>No account required</span>
      <span>Inputs stay in your browser</span>
    </div>
  );
}
