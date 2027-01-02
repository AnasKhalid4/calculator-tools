/* eslint-disable next/no-img-element -- Pre-optimized responsive WebP assets are served directly by Nitro. */
import {
  Users,
  CarFront,
  Clock,
  EvCharger,
  Fuel,
  House,
  PlugZap,
  Receipt,
  Route,
  ArrowUpRight,
} from "lucide-react";
import type { ToolId } from "@/lib/catalog";
export function BrandLogo({ loading = "eager" }: { loading?: "eager" | "lazy" }) {
  return (
    <img
      className="brand-logo"
      src="/images/real-cost-tools-logo.webp"
      srcSet="/images/real-cost-tools-logo-96.webp 96w, /images/real-cost-tools-logo.webp 192w"
      sizes="(max-width: 700px) 44px, 56px"
      width={192}
      height={192}
      alt="RealCostTools logo"
      loading={loading}
      decoding="async"
    />
  );
}
export function ToolIcon({ id, size = 28 }: { id: ToolId; size?: number }) {
  const Icon = {
    car: CarFront,
    rent: House,
    electricity: PlugZap,
    commute: Route,
    trip: Fuel,
    salary: Clock,
    mileage: Receipt,
    split: Users,
    ev: EvCharger,
  }[id];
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
