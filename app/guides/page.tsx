import Link from "next/link";
import { guidesByGroup } from "@/lib/guide-groups";
import { GuideImage } from "@/components/guide-image";
import { pageMetadata, JsonLd, siteOrigin } from "@/lib/seo";

export const metadata = pageMetadata(
  "Cost Guides: Driving, Rent, Home Energy & Pay",
  "Fifteen guides that answer one money question each: driving or flying, rent and move-in cash, dryers and heaters, car repairs, pay and commuting.",
  "/guides",
);

// Guides sit under the same four groups as the tools, newest first within each group.
const grouped = guidesByGroup();

export default function GuidesPage() {
  return (
    <main id="main" tabIndex={-1} className="shell editorial-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Guides</span>
      </nav>
      <header className="page-heading">
        <h1>Guides for your next cost decision</h1>
        <p>
          Each one answers a single question, with tables you can look yourself up in and links to
          the official figures.
        </p>
      </header>
      {grouped.map(({ group, list }, groupIndex) => (
        <section
          className="guide-group"
          id={group.id}
          key={group.id}
          aria-labelledby={`${group.id}-guides`}
        >
          <h2 className="tool-group-title" id={`${group.id}-guides`}>
            {group.title}
          </h2>
          <div className="guide-grid">
            {list.map((guide, index) => (
              <article key={guide.slug}>
                <GuideImage
                  image={guide.image}
                  variant="card"
                  eager={groupIndex === 0 && index < 2}
                  priority={groupIndex === 0 && index === 0}
                />
                <h3 id={`${guide.slug}-heading`}>
                  <Link href={`/guides/${guide.slug}`}>{guide.heading}</Link>
                </h3>
                <p>{guide.description}</p>
                <Link
                  className="button primary guide-read-button"
                  href={`/guides/${guide.slug}`}
                  aria-labelledby={`${guide.slug}-read ${guide.slug}-heading`}
                >
                  <span id={`${guide.slug}-read`}>Read the guide</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </section>
      ))}
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteOrigin + "/" },
            { "@type": "ListItem", position: 2, name: "Guides", item: siteOrigin + "/guides" },
          ],
        }}
      />
    </main>
  );
}
