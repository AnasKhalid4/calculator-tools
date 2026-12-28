import type { NextConfig } from "next";
import { mergedGuides } from "./lib/merged-guides.mjs";
const securityHeaders = [
  // Compatible with streamed React scripts and future certified advertising CMPs.
  // This baseline does not claim to replace a nonce-based script policy.
  {
    key: "Content-Security-Policy",
    value:
      "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests",
  },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];
const nextConfig: NextConfig = {
  // Serve metadata in <head> for every user agent. By default metadata is streamed into
  // <body> for all but a list of "HTML-limited" bots, and that list excludes Googlebot;
  // Google accepts rel="canonical" only in <head>.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [
      ...Object.entries(mergedGuides).map(([from, to]) => ({
        source: `/guides/${from}`,
        destination: `/guides/${to}`,
        permanent: true,
      })),
      // The June 2026 download, replaced by a table that stays current.
      {
        source: "/reference/electricity-rate-comparison-june-2026.csv",
        destination: "/reference/electricity-cost-by-state.csv",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      { source: "/", headers: securityHeaders },
      { source: "/:path*", headers: securityHeaders },
    ];
  },
};
export default nextConfig;
