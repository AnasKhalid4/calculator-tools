import Link from "next/link";
import { RecentCalculations } from "@/components/local-data";
import { JsonLd, siteOrigin, pageMetadata, organizationId, personId } from "@/lib/seo";
import { author } from "@/lib/author";
import { ToolCards } from "@/components/tool-directory";
import { TrustRow, Arrow } from "@/components/brand";
import { GuideLinks } from "@/components/guide-links";
export const metadata = pageMetadata(
  "RealCostTools | Transparent Decision Calculators",
  "Know the real cost before you decide. Compare apartment move-in cash, car repair or replacement, commuting and appliance costs with transparent U.S. calculators.",
  "/",
);
export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <div className="shell">
        <section className="home-intro">
          <div>
            <p className="eyebrow">FREE U.S. COST CALCULATORS</p>
            <h1>
              Know the real cost
              <br />
              before you <em>decide.</em>
            </h1>
            <p className="intro-copy">
              Plan apartment move-in cash. Compare car, trip, commute and electricity costs. Convert
              your pay.
              <br className="desktop-break" /> Your numbers. U.S. dollars. A clearer next step.
            </p>
            <TrustRow />
          </div>
          {/* eslint-disable-next-line next/no-img-element -- Pre-optimized responsive WebP assets are served directly by Nitro. */}
          <img
            className="home-hero-image"
            src="/images/home-hero-section.webp"
            srcSet="/images/home-hero-section-480.webp 480w, /images/home-hero-section-800.webp 800w, /images/home-hero-section-1200.webp 1200w, /images/home-hero-section.webp 1672w"
            sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 900px) min(640px, calc(100vw - 64px)), (max-width: 1100px) calc((100vw - 96px) / 2), (max-width: 1424px) calc((100vw - 128px) / 2), 648px"
            width={1672}
            height={941}
            alt="Illustration of apartment moving boxes and keys, a car and commute route, and home electricity costs."
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </section>
        <section aria-labelledby="calculators-heading">
          <div className="section-head">
            <div>
              <p className="eyebrow">THE CALCULATORS</p>
              <h2 id="calculators-heading">Pick the cost you’re deciding on</h2>
              <p className="section-head-text">
                Free calculators for driving, housing, home energy and work. Each one shows the math
                behind your result.
              </p>
            </div>
            <Link className="text-link" href="/tools">
              Browse by area <Arrow />
            </Link>
          </div>
          <ToolCards />
        </section>
        <RecentCalculations />
        <GuideLinks />
        <section className="transparency">
          <div>
            <p className="eyebrow">NOT A BLACK BOX</p>
            <h2>
              Numbers you
              <br />
              can inspect.
            </h2>
            <Link className="text-link" href="/methodology">
              See how the math works <Arrow />
            </Link>
          </div>
          <div className="principles">
            <div>
              <span>01</span>
              <h3>The whole picture</h3>
              <p>
                Look beyond the sticker price. See recurring costs, upfront expenses, and the
                assumptions behind both.
              </p>
            </div>
            <div>
              <span>02</span>
              <h3>Your inputs, your control</h3>
              <p>
                Adjust what matters. Compare another scenario. Save it on this device, without an
                account.
              </p>
            </div>
            <div>
              <span>03</span>
              <h3>Clarity over certainty</h3>
              <p>
                Every formula is explained. Benchmarks are labeled. An estimate helps you decide; it
                doesn’t decide for you.
              </p>
            </div>
          </div>
        </section>
      </div>
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "RealCostTools",
          url: siteOrigin,
          description:
            "Free U.S. cost calculators for driving, housing and rent, home energy, and work.",
          inLanguage: "en-US",
          publisher: {
            "@type": "Organization",
            "@id": organizationId,
            name: "RealCostTools",
            url: siteOrigin,
            founder: {
              "@type": "Person",
              "@id": personId,
              name: author.name,
              url: siteOrigin + author.path,
            },
            logo: {
              "@type": "ImageObject",
              url: `${siteOrigin}/images/real-cost-tools-logo.webp`,
              width: 192,
              height: 192,
            },
          },
        }}
      />
    </main>
  );
}
