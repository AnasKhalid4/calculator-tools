import Link from "next/link";
import { notFound } from "next/navigation";
import { editorialPages } from "@/lib/editorial";
import { sourceRegistry } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { ClearStorage } from "@/components/local-data";
import { ContactDetails } from "@/components/contact-details";
export function generateStaticParams() {
  return [...Object.keys(editorialPages), "sources"].map((page) => ({ page }));
}
export async function generateMetadata({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const item = editorialPages[page];
  return page === "sources"
    ? pageMetadata(
        "Source registry",
        "Primary sources, periods, and limitations behind the calculator reference data.",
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
        <h1>{page === "sources" ? "The sources behind the numbers." : item.title}</h1>
        <p>
          {page === "sources"
            ? "Official references, useful context, and the limits of each benchmark."
            : item.description}
        </p>
      </header>
      <div className="editorial-layout">
        <article className="editorial-copy">
          {page === "sources" ? (
            <>
              {sourceRegistry.map((s) => (
                <section className="source-entry" key={s.url}>
                  <p className="eyebrow">{s.org}</p>
                  <h2>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.title} ↗
                    </a>
                  </h2>
                  <p>{s.why}</p>
                  <p className="small">
                    Used for: {s.used}
                    <br />
                    Source period: {s.period}
                    <br />
                    Last checked:{" "}
                    <time dateTime={s.checked}>
                      {new Intl.DateTimeFormat("en-US", {
                        dateStyle: "long",
                        timeZone: "UTC",
                      }).format(new Date(s.checked + "T12:00:00Z"))}
                    </time>
                  </p>
                </section>
              ))}
              <h2>Reference data and example inputs</h2>
              <p>
                EIA rates are bundled with the site so a network problem does not prevent a
                calculation. The monthly snapshot records the source period, publication date,
                retrieval date, and units. All other prefilled amounts are illustrative unless
                explicitly sourced.
              </p>
              <p>
                The electricity calculator opens with the U.S. EIA residential average from that
                snapshot, labelled with its data month. Guides that use a different rate in a worked
                example state that rate beside the example.
              </p>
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
          <p className="review-date">
            Reviewed September{" "}
            {[
              "about",
              "contact",
              "corrections-policy",
              "privacy",
              "accessibility",
              "editorial-policy",
            ].includes(page)
              ? "8"
              : "5"}
            , 2026.
          </p>
        </article>
        <nav className="editorial-nav" aria-label="Trust and policies">
          <Link href="/about">About the project</Link>
          <Link href="/methodology">Calculation methodology</Link>
          <Link href="/sources">Source registry</Link>
          <Link href="/editorial-policy">Editorial policy</Link>
          <Link href="/corrections-policy">Corrections policy</Link>
          <Link href="/privacy">Privacy & local data</Link>
          <Link href="/accessibility">Accessibility</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </div>
    </main>
  );
}
