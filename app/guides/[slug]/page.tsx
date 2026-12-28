import Link from "next/link";
import { notFound } from "next/navigation";
import { guides, type Guide } from "@/lib/guides";
import { author } from "@/lib/author";
import { GuideImage } from "@/components/guide-image";
import { ElectricityRateComparison } from "@/components/electricity-rate-comparison";
import { tools, longDate } from "@/lib/catalog";
import { guideExample } from "@/lib/guide-examples";
import { pageMetadata, JsonLd, siteOrigin, authorRef, publisherRef } from "@/lib/seo";
import { isLive } from "@/lib/public-pages";

// A link to a page that isn't live yet stays hidden until it is.
const leadsSomewhere = ({ href }: { href: string }) =>
  href.startsWith("/reference/") || isLive(href.split("#")[0]);

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = guides.find((g) => g.slug === slug);
  return guide
    ? pageMetadata(guide.title, guide.description, `/guides/${slug}`, {
        type: "article",
        image: guide.image,
      })
    : {};
}

// A file on this site is a plain link; everything else is an in-site page.
function GuideLink({ href, label }: { href: string; label: string }) {
  return href.startsWith("/reference/") ? (
    <a className="text-link" href={href} download>
      {label} ↓
    </a>
  ) : (
    <Link className="text-link" href={href}>
      {label} ↗
    </Link>
  );
}

const isAmount = (cell: string) => /^[−+$¢%\d.,]+$/.test(cell);
const isWordy = (rows: string[][]) =>
  rows.some((row) => row.length > 3 && row.some((cell) => cell.length > 60));

function SourceLinks({
  guide,
  indexes,
  label,
}: {
  guide: Guide;
  indexes: number[];
  label: string;
}) {
  return (
    <p className="small">
      {label}{" "}
      {indexes.map((index, position) => (
        <span key={index}>
          {position > 0 && " · "}
          <a href={guide.sources[index].url}>{guide.sources[index].title}</a>
        </span>
      ))}
    </p>
  );
}

function Example({ id }: { id: NonNullable<Guide["exampleId"]> }) {
  const example = guideExample(id);
  return (
    <>
      <div className="guide-table-scroll">
        <table className="guide-example-table">
          <caption>{example.caption}</caption>
          <tbody>
            {example.rows.map(([label, value]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {example.notes.map((note) => (
        <p className="small" key={note}>
          {note}
        </p>
      ))}
    </>
  );
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) notFound();
  const tool = tools.find((t) => t.id === guide.tool)!;
  const url = `${siteOrigin}/guides/${guide.slug}`;
  // A guide can't have been modified before it was published.
  const modified = guide.reviewed > guide.published ? guide.reviewed : guide.published;
  // The state electricity guide has its own rate comparison on the page.
  const comparesRates = guide.sections.some((section) => section.id === "compare-rates");
  return (
    <main id="main" tabIndex={-1} className="shell editorial-page decision-guide">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/guides">Guides</Link>
        <span>/</span>
        <span>{tool.title}</span>
      </nav>
      <header className="page-heading">
        <h1>{guide.heading}</h1>
        <p className="guide-byline">
          By{" "}
          <Link href={author.path} rel="author">
            {author.name}
          </Link>{" "}
          · Updated <time dateTime={modified}>{longDate(modified)}</time>
        </p>
        <p>{guide.intro}</p>
        {guide.introSourceIndexes && (
          <SourceLinks guide={guide} indexes={guide.introSourceIndexes} label="Source:" />
        )}
        {guide.quickAnswer && (
          <section className="quick-answer" aria-labelledby="quick-answer-heading">
            <h2 id="quick-answer-heading">Quick answer</h2>
            <ul>
              {guide.quickAnswer.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        )}
        <Link
          className="button primary"
          href={comparesRates ? "#compare-rates" : `/tools/${tool.slug}#calculator`}
        >
          {guide.cta}
        </Link>
        {guide.ctaNote && <p className="small">{guide.ctaNote}</p>}
      </header>
      <div className="editorial-layout">
        <article className="editorial-copy">
          <GuideImage image={guide.image} variant="hero" priority />
          {guide.sections.map((section) => (
            <section id={section.id} key={section.id}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.example && guide.exampleId && <Example id={guide.exampleId} />}
              {section.table && (
                <>
                  <section
                    className="guide-table-scroll"
                    aria-label={section.table.caption}
                    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard users must be able to scroll the overflowing table.
                    tabIndex={0}
                  >
                    <table
                      className={
                        "guide-example-table guide-explanation-table" +
                        (isWordy(section.table.rows) ? " wordy" : "")
                      }
                    >
                      <caption>{section.table.caption}</caption>
                      <thead>
                        <tr>
                          {section.table.headers.map((header) => (
                            <th scope="col" key={header}>
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map(([label, ...cells]) => (
                          <tr key={label}>
                            <th scope="row">{label}</th>
                            {cells.map((cell, index) => (
                              <td key={index} className={isAmount(cell) ? "amount" : undefined}>
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                  {section.table.notes.map((note) => (
                    <p className="small" key={note}>
                      {note}
                    </p>
                  ))}
                </>
              )}
              {section.id === "compare-rates" && <ElectricityRateComparison />}
              {section.checklist && (
                <ul className="guide-checklist">
                  {section.checklist.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {section.links?.filter(leadsSomewhere).map((link) => (
                <p key={link.href}>
                  <GuideLink {...link} />
                </p>
              ))}
              {section.sourceIndexes && (
                <SourceLinks guide={guide} indexes={section.sourceIndexes} label="Sources:" />
              )}
            </section>
          ))}
          <section id="sources">
            <h2>Sources and how this was made</h2>
            <ul className="guide-checklist">
              {guide.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url}>{source.title}</a>
                  <p>{source.context}</p>
                </li>
              ))}
            </ul>
            <p>
              {author.name} publishes this guide, with AI used for research and drafting. The dollar
              amounts come from the same formulas as our calculators, and automated tests check
              them. The{" "}
              <Link href={`/methodology/${tool.methodology}`}>
                {tool.title.toLowerCase()} methodology
              </Link>{" "}
              explains the math. This is general information, not financial or legal advice.
            </p>
            <p className="review-date">
              Published <time dateTime={guide.published}>{longDate(guide.published)}</time>. Last
              reviewed <time dateTime={guide.reviewed}>{longDate(guide.reviewed)}</time>. Found a
              mistake? <Link href="/corrections-policy">Tell us</Link> ·{" "}
              <Link href="/editorial-policy">Editorial policy</Link>
            </p>
          </section>
        </article>
        <nav className="editorial-nav" aria-label="Guide contents">
          {guide.sections.map((section) => (
            <a href={`#${section.id}`} key={section.id}>
              {section.heading}
            </a>
          ))}
          <a href="#sources">Sources</a>
          <Link href={`/tools/${tool.slug}`}>{tool.title} calculator</Link>
          <Link href="/guides">All guides</Link>
        </nav>
      </div>
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.heading,
          description: guide.description,
          image: [siteOrigin + guide.image.src],
          datePublished: `${guide.published}T00:00:00Z`,
          dateModified: `${modified}T00:00:00Z`,
          author: authorRef,
          publisher: publisherRef,
          mainEntityOfPage: url,
          url,
          inLanguage: "en-US",
          isAccessibleForFree: true,
          citation: guide.sources.map((s) => s.url),
        }}
      />
      {guide.dataset && (
        <JsonLd
          value={{
            "@context": "https://schema.org",
            "@type": "Dataset",
            name: guide.dataset.name,
            description: guide.dataset.description,
            url,
            license: `${url}#${guide.dataset.termsId}`,
            isAccessibleForFree: true,
            inLanguage: "en-US",
            temporalCoverage: guide.dataset.period,
            spatialCoverage: "United States",
            variableMeasured: guide.dataset.columns,
            isBasedOn: guide.dataset.basedOn,
            dateModified: modified,
            creator: publisherRef,
            distribution: [
              {
                "@type": "DataDownload",
                encodingFormat: "text/csv",
                contentUrl: siteOrigin + guide.dataset.csv,
              },
            ],
          }}
        />
      )}
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteOrigin + "/" },
            { "@type": "ListItem", position: 2, name: "Guides", item: siteOrigin + "/guides" },
            { "@type": "ListItem", position: 3, name: guide.heading, item: url },
          ],
        }}
      />
    </main>
  );
}
