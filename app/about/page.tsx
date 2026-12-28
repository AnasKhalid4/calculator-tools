import Link from "next/link";
import { TrustNav } from "@/components/trust-nav";
import { author } from "@/lib/author";
import { longDate } from "@/lib/catalog";
import { contactEmail, contactHref } from "@/lib/public-contact";
import { JsonLd, organizationId, pageMetadata, personId, siteOrigin } from "@/lib/seo";

const reviewed = "2026-12-28";

export const metadata = pageMetadata(
  "About RealCostTools: Who Runs It and How It’s Made",
  "RealCostTools is run by Anas Khalid, a software engineer. How the calculators and guides are made and checked, how AI is used, and how to report a mistake.",
  "/about",
);

export default function AboutPage() {
  return (
    <main className="shell editorial-page" id="main" tabIndex={-1}>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>About</span>
      </nav>
      <header className="page-heading">
        <h1>About RealCostTools</h1>
        <p>
          Free calculators and guides for everyday costs in the United States: driving, rent, home
          energy and pay. One person runs the site, and you can check every number on it.
        </p>
      </header>
      <div className="editorial-layout">
        <article className="editorial-copy">
          <section id="who">
            <h2>Who runs this site</h2>
            <p>
              {author.name} builds and publishes RealCostTools. He’s a software engineer with a
              computer science degree from {author.school}. You can see his other work on{" "}
              <a href={author.portfolio} rel="me">
                his portfolio
              </a>{" "}
              and{" "}
              <a href={author.github} rel="me">
                GitHub
              </a>
              .
            </p>
            <p>
              He isn’t a financial adviser, lawyer, mechanic or tax professional, and the site
              doesn’t pretend otherwise. The pages stick to arithmetic you can repeat and to figures
              from official sources, linked where they’re used.
            </p>
          </section>
          <section id="why">
            <h2>What it’s for</h2>
            <p>
              Many decisions arrive with one loud number: a repair quote, a monthly rent, a salary.
              The costs around it are easier to miss. An apartment needs cash before you get the
              keys. A raise can shrink on a longer commute. A cheap appliance can cost more to run.
            </p>
            <p>The calculators put those costs next to each other before you spend the money.</p>
          </section>
          <section id="how">
            <h2>How the numbers are made</h2>
            <ul className="guide-checklist">
              <li>
                <strong>Calculators.</strong> Every formula is written out on a{" "}
                <Link href="/methodology">methodology page</Link>. Automated tests check the results
                before a change goes live.
              </li>
              <li>
                <strong>Prices.</strong> Gas and electricity prices come from the U.S. Energy
                Information Administration. Each page says which week or month they cover.
              </li>
              <li>
                <strong>Guides.</strong> The tables use the same formulas as the calculators. Laws
                and limits link to the agency or law they come from, with the date we checked it.
              </li>
              <li>
                <strong>Examples.</strong> The amounts a calculator opens with are examples to
                replace with your own. They’re only averages where the page says so.
              </li>
            </ul>
          </section>
          <section id="ai">
            <h2>How AI is used</h2>
            <p>
              AI tools help with research, drafting, code and the illustrations. Figures are
              compared with their sources before a page is published, and {author.name} decides what
              goes live and answers for it.
            </p>
          </section>
          <section id="money">
            <h2>How it’s paid for</h2>
            <p>
              The site is free, needs no account and sells nothing. No company pays to appear in a
              guide or a result. If ads are added later, they’ll be labeled and kept apart from the
              calculators. What you type into a calculator{" "}
              <Link href="/privacy">stays in your browser</Link>.
            </p>
          </section>
          <section id="mistakes">
            <h2>Found a mistake?</h2>
            <p>
              Email <a href={contactHref}>{contactEmail}</a> with the page and what looks wrong.
              Corrections that matter are listed in the{" "}
              <Link href="/corrections-policy">correction log</Link>.
            </p>
          </section>
          <p className="review-date">
            Updated <time dateTime={reviewed}>{longDate(reviewed)}</time>.
          </p>
        </article>
        <TrustNav />
      </div>
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "About RealCostTools",
          url: siteOrigin + "/about",
          inLanguage: "en-US",
          dateModified: reviewed,
          about: { "@type": "Organization", "@id": organizationId, name: "RealCostTools" },
          mainEntity: {
            "@type": "Person",
            "@id": personId,
            name: author.name,
            url: siteOrigin + author.path,
            jobTitle: author.jobTitle,
            alumniOf: { "@type": "CollegeOrUniversity", name: author.school },
            sameAs: [author.portfolio, author.github],
          },
        }}
      />
    </main>
  );
}
