import Link from "next/link";
import { notFound } from "next/navigation";
import { guides } from "@/lib/guides";
import { GuideImage } from "@/components/guide-image";
import { ElectricityRateComparison } from "@/components/electricity-rate-comparison";
import { ElectricityRateTable } from "@/components/electricity-rate-table";
import { tools } from "@/lib/catalog";
import { guideExample } from "@/lib/guide-examples";
import { pageMetadata, JsonLd, siteOrigin, productionIndexing } from "@/lib/seo";

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = guides.find((g) => g.slug === slug);
  return guide ? pageMetadata(guide.title, guide.description, `/guides/${slug}`) : {};
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) notFound();
  const tool = tools.find((t) => t.id === guide.tool)!;
  const isRateGuide = guide.slug === "electricity-rates-by-state-2026";
  const example = guideExample(guide.exampleId ?? guide.tool);
  const inlineExample = guide.sections.some((section) => section.example);
  const showDefaultExample = !inlineExample && guide.showDefaultExample !== false;
  const reviewedDate = guide.reviewed ?? "2026-09-08";
  const reviewed = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(reviewedDate + "T12:00:00Z"),
  );
  // An article cannot be modified before it is published. A source-check date that predates
  // publication stays visible in the page copy but must not produce an out-of-order dateModified.
  const modifiedDate = reviewedDate > guide.published ? reviewedDate : guide.published;
  const url = `${siteOrigin}/guides/${guide.slug}`;
  const published = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(guide.published + "T12:00:00Z"),
  );
  const exampleContent = (
    <>
      <div className="guide-table-scroll">
        <table className="guide-example-table">
          <caption>{example.caption}</caption>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Example result</th>
            </tr>
          </thead>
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
        <p key={note}>{note}</p>
      ))}
      <p>
        {isRateGuide
          ? "Consumption is fictional; the two price inputs are sourced EIA state averages. Energy costs use the same engine as the calculator. Differences between outputs are derived."
          : "Illustrative figures, not market averages. The underlying costs are calculated with the same engine as the tool; additional derived measures are labeled."}
      </p>
      <Link className="text-link" href={`/tools/${tool.slug}#calculator`}>
        {guide.cta} ↗
      </Link>
    </>
  );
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
        <p className="eyebrow">A DECISION YOU CAN INSPECT</p>
        <h1>{guide.heading}</h1>
        <p>{guide.intro}</p>
        {guide.introSourceIndexes && (
          <p className="small">
            Sources:{" "}
            {guide.introSourceIndexes.map((index, position) => (
              <span key={index}>
                {position > 0 && " · "}
                <a href={guide.sources[index].url}>{guide.sources[index].title}</a>
              </span>
            ))}
          </p>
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
          href={isRateGuide ? "#compare-rates" : `/tools/${tool.slug}#calculator`}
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
              {section.example && exampleContent}
              {section.table && (
                <>
                  <section
                    className="guide-table-scroll"
                    aria-label={section.table.caption}
                    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard users must be able to scroll the overflowing table.
                    tabIndex={0}
                  >
                    <table className="guide-example-table guide-explanation-table">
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
                              <td key={index}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                  {section.table.notes.map((note) => (
                    <p key={note}>{note}</p>
                  ))}
                </>
              )}
              {isRateGuide && section.id === "state-ranking" && <ElectricityRateTable />}
              {isRateGuide && section.id === "compare-rates" && <ElectricityRateComparison />}
              {section.links?.map((link) => (
                <p key={link.href}>
                  <Link className="text-link" href={link.href}>
                    {link.label} ↗
                  </Link>
                </p>
              ))}
              {section.checklist && (
                <ul className="guide-checklist">
                  {section.checklist.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {section.sourceIndexes && (
                <p className="small">
                  Reference:{" "}
                  {section.sourceIndexes.map((index, position) => (
                    <span key={index}>
                      {position > 0 && " · "}
                      <a href={guide.sources[index].url}>{guide.sources[index].title}</a>
                    </span>
                  ))}
                </p>
              )}
            </section>
          ))}
          {showDefaultExample && (
            <section id="worked-example">
              <h2>A worked example with inspectable inputs</h2>
              {exampleContent}
            </section>
          )}
          <section id="sources">
            <h2>Sources and calculation notes</h2>
            <ul className="guide-checklist">
              {guide.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url}>{source.title}</a>
                  <p>{source.context}</p>
                </li>
              ))}
            </ul>
            <p>
              <Link href={`/methodology/${tool.methodology}`}>
                Read the {tool.title.toLowerCase()} methodology
              </Link>{" "}
              for the model assumptions and excluded costs.
            </p>
            <p className="review-date">
              {isRateGuide && !productionIndexing ? "Prepared " : "Published "}
              <time dateTime={guide.published}>{published}</time>. Sources checked{" "}
              <time dateTime={reviewedDate}>{reviewed}</time>.{" "}
              <Link href="/editorial-policy">Editorial policy</Link> ·{" "}
              <Link href="/corrections-policy">Corrections</Link>
            </p>
          </section>
        </article>
        <nav className="editorial-nav" aria-label="Guide contents">
          {guide.sections.map((section) => (
            <a href={`#${section.id}`} key={section.id}>
              {section.heading}
            </a>
          ))}
          {showDefaultExample && <a href="#worked-example">Worked example</a>}
          <a href="#sources">Sources and methodology</a>
          <Link href={`/tools/${tool.slug}`}>{tool.title} calculator</Link>
          <Link href="/guides">All decision guides</Link>
        </nav>
      </div>
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.heading,
          description: guide.description,
          datePublished:
            isRateGuide && !productionIndexing ? undefined : `${guide.published}T00:00:00Z`,
          dateModified: `${modifiedDate}T00:00:00Z`,
          mainEntityOfPage: url,
          url,
          inLanguage: "en-US",
          isAccessibleForFree: true,
          ...(isRateGuide || guide.author
            ? {
                author: {
                  "@type": "Organization",
                  name: guide.author ?? "RealCostTools",
                  url: `${siteOrigin}/about`,
                },
                citation: guide.sources.map((s) => s.url),
              }
            : {}),
        }}
      />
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
