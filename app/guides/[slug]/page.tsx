import Link from "next/link";
import { notFound } from "next/navigation";
import { guides } from "@/lib/guides";
import { tools } from "@/lib/catalog";
import { guideExample } from "@/lib/guide-examples";
import { pageMetadata, JsonLd, siteOrigin } from "@/lib/seo";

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
  const example = guideExample(guide.tool);
  const url = `${siteOrigin}/guides/${guide.slug}`;
  const published = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(guide.published + "T12:00:00Z"),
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
        <Link className="button primary" href={`/tools/${tool.slug}#calculator`}>
          {guide.cta}
        </Link>
      </header>
      <div className="editorial-layout">
        <article className="editorial-copy">
          {guide.sections.map((section) => (
            <section id={section.id} key={section.id}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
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
                  {section.sourceIndexes.map((index) => (
                    <a key={index} href={guide.sources[index].url}>
                      {guide.sources[index].title}
                    </a>
                  ))}
                </p>
              )}
            </section>
          ))}
          <section id="worked-example">
            <h2>A worked example with inspectable inputs</h2>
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
              Illustrative figures, not market averages. The underlying costs are calculated with
              the same engine as the tool; additional derived measures are labeled.
            </p>
            <Link className="text-link" href={`/tools/${tool.slug}#calculator`}>
              {guide.cta} ↗
            </Link>
          </section>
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
              Published <time dateTime={guide.published}>{published}</time>. Sources checked
              September 8, 2026. <Link href="/editorial-policy">Editorial policy</Link> ·{" "}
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
          <a href="#worked-example">Worked example</a>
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
          datePublished: `${guide.published}T00:00:00Z`,
          dateModified: `${guide.published}T00:00:00Z`,
          mainEntityOfPage: url,
          url,
          inLanguage: "en-US",
          isAccessibleForFree: true,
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
