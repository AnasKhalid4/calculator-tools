import Link from "next/link";
import { notFound } from "next/navigation";
import { editorialPages } from "@/lib/editorial";
import { toolSources } from "@/lib/sources";
import { guides } from "@/lib/guides";
import { longDate, tools } from "@/lib/catalog";
import { toolContent } from "@/lib/content";
import { TrustNav } from "@/components/trust-nav";
import { pageMetadata } from "@/lib/seo";
import { ClearStorage } from "@/components/local-data";
import { ContactDetails } from "@/components/contact-details";
// The sources of the live calculators only.
function calculatorSources() {
  const inUse = new Set<string>(tools.flatMap((t) => toolContent[t.id].sources));
  return Object.entries(toolSources)
    .filter(([key]) => inUse.has(key))
    .map(([, source]) => source);
}
export function generateStaticParams() {
  return [...Object.keys(editorialPages), "sources"].map((page) => ({ page }));
}
export async function generateMetadata({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const item = editorialPages[page];
  return page === "sources"
    ? pageMetadata(
        "Sources Behind the Calculators and Guides",
        "Every official source used on RealCostTools: what each one is used for, the period it covers and the date it was last checked.",
        "/sources",
      )
    : item
      ? pageMetadata(item.title, item.description, "/" + page)
      : {};
}
export default async function EditorialPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params,
    item = editorialPages[page];
  if (!item && page !== "sources") notFound();
  return (
    <main className="shell editorial-page" id="main" tabIndex={-1}>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>{page.replaceAll("-", " ")}</span>
      </nav>
      <header className="page-heading">
        <p className="eyebrow">INDEPENDENCE & TRANSPARENCY</p>
        <h1>{page === "sources" ? "Sources behind the calculators and guides" : item.title}</h1>
        <p>
          {page === "sources"
            ? "What each calculator and guide relies on, and when it was last checked."
            : item.description}
        </p>
      </header>
      <div className="editorial-layout">
        <article className="editorial-copy">
          {page === "sources" ? (
            <>
              <h2>Calculators</h2>
              {calculatorSources().map((s) => (
                <section className="source-entry" key={s.url}>
                  <p className="eyebrow">{s.org}</p>
                  <h3>
                    <a href={s.url}>{s.title} ↗</a>
                  </h3>
                  <p>{s.why}</p>
                  <p className="small">
                    Used for: {s.used}
                    <br />
                    Period: {s.period}
                    <br />
                    Last checked: <time dateTime={s.checked}>{longDate(s.checked)}</time>
                  </p>
                </section>
              ))}
              <p>
                Prices are saved with the site, so a calculator still works if the source is down.
                The electricity calculator opens on the U.S. average price for the month shown, and
                the trip calculator on the U.S. gas price for the week shown. Every other amount a
                calculator opens with is an example unless the page names a source.
              </p>
              <h2>Guides</h2>
              {guides.map((guide) => (
                <section className="source-entry" key={guide.slug}>
                  <h3>
                    <Link href={`/guides/${guide.slug}`}>{guide.heading}</Link>
                  </h3>
                  <ul className="guide-checklist">
                    {guide.sources.map((source) => (
                      <li key={source.url}>
                        <a href={source.url}>{source.title}</a>
                        <p>{source.context}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </>
          ) : (
            item.sections.map((s) => (
              <section key={s.heading}>
                <h2>{s.heading}</h2>
                {s.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </section>
            ))
          )}
          {page === "privacy" && <ClearStorage />}
          {page === "privacy" && (
            <p className="small">
              Provider information:{" "}
              <a href="https://policies.google.com/privacy" rel="noreferrer" target="_blank">
                Google Privacy Policy
              </a>
              .
            </p>
          )}
          {page === "contact" && <ContactDetails />}
          {page === "corrections-policy" && (
            <Link href="/contact" className="text-link">
              Prepare a correction report ↗
            </Link>
          )}
          {item && (
            <p className="review-date">
              Reviewed <time dateTime={item.reviewed}>{longDate(item.reviewed)}</time>.
            </p>
          )}
        </article>
        <TrustNav />
      </div>
    </main>
  );
}
