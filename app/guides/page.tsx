import Link from "next/link";
import { guides } from "@/lib/guides";
import { pageMetadata, JsonLd, siteOrigin } from "@/lib/seo";

export const metadata = pageMetadata(
  "Decision Guides: Rent, Commute, Car Repair & Energy",
  "Plan apartment move-in cash, compare a raise with commuting, evaluate car repairs and use appliance energy labels. Read checked examples and inspect the math.",
  "/guides",
);

export default function GuidesPage() {
  return (
    <main id="main" tabIndex={-1} className="shell editorial-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Guides</span>
      </nav>
      <header className="page-heading">
        <p className="eyebrow">THE DECISION BEHIND THE NUMBER</p>
        <h1>Guides for your next cost decision.</h1>
        <p>
          Gather the right inputs, follow a worked example and see what the calculation leaves out.
        </p>
      </header>
      <div className="guide-grid">
        {guides.map((guide) => (
          <article key={guide.slug}>
            <h2>
              <Link href={`/guides/${guide.slug}`}>{guide.heading}</Link>
            </h2>
            <p>{guide.description}</p>
            <Link className="text-link" href={`/guides/${guide.slug}`}>
              Read the guide ↗
            </Link>
          </article>
        ))}
      </div>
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
