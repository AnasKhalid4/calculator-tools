import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Providers } from "@/components/providers";
import { QaObserver } from "@/components/qa-observer";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { BrandLogo } from "@/components/brand";
import { pageMetadata } from "@/lib/seo";
import { pageGuardScript } from "@/lib/page-guard";
export const metadata: Metadata = {
  ...pageMetadata(
    "RealCostTools — Free U.S. Cost Calculators",
    "Free, transparent U.S. calculators for driving, housing, home energy and work costs.",
    "/",
  ),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
    ],
    apple: { url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" },
  },
  manifest: "/site.webmanifest",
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
              <BrandLogo />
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
                <Link className="footer-brand" href="/" aria-label="RealCostTools home">
                  <BrandLogo loading="lazy" />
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
              <span>© {new Date().getUTCFullYear()} RealCostTools</span>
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
        <script dangerouslySetInnerHTML={{ __html: pageGuardScript }} />
      </body>
    </html>
  );
}
