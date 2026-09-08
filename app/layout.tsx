import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Providers } from "@/components/providers";
import { QaObserver } from "@/components/qa-observer";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { pageMetadata } from "@/lib/seo";
export const metadata: Metadata = {
  ...pageMetadata(
    "RealCostTools — Free U.S. Cost Calculators",
    "Free, transparent calculators for car repairs, rent, electricity, and commuting.",
    "/",
  ),
  icons: { icon: "/favicon.svg" },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="site-header">
          <div className="shell header-inner">
            <Link href="/" className="brand" aria-label="RealCostTools home">
              <span className="brand-mark" aria-hidden="true">
                RC<span>↗</span>
              </span>
              <span>
                RealCostTools<span className="brand-sub">THE COST. THE CONTEXT. YOUR CALL.</span>
              </span>
            </Link>
            <nav aria-label="Main navigation">
              <Link href="/tools">The tools</Link>
              <Link href="/guides">Guides</Link>
              <Link href="/methodology">Our methodology</Link>
              <Link href="/about">About</Link>
            </nav>
          </div>
        </header>
        <Providers>
          {children}
          <QaObserver />
        </Providers>
        <footer className="site-footer">
          <div className="shell">
            <div className="footer-top">
              <div>
                <Link className="footer-brand" href="/">
                  RealCostTools
                </Link>
                <p>Clearer numbers. Better-informed decisions.</p>
                <p className="small">Planning estimates, not personal financial advice.</p>
              </div>
              <div className="footer-links">
                <Link href="/tools">All calculators</Link>
                <Link href="/guides">Decision guides</Link>
                <Link href="/methodology">Methodology</Link>
                <Link href="/sources">Sources</Link>
                <Link href="/about">About</Link>
                <Link href="/contact">Contact</Link>
                <Link href="/editorial-policy">Editorial policy</Link>
                <Link href="/corrections-policy">Corrections</Link>
                <Link href="/accessibility">Accessibility</Link>
              </div>
            </div>
            <div className="footer-bottom">
              <span>© 2026 RealCostTools</span>
              <div>
                <Link href="/privacy">Privacy</Link>
                <Link href="/terms">Terms</Link>
                <Link href="/disclaimer">Disclaimer</Link>
                <AnalyticsConsent />
              </div>
              <span>Built around your decisions.</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
