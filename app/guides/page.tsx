import Link from "next/link";
import { guides } from "@/lib/guides";
import { tools, toolGroups } from "@/lib/catalog";
import { GuideImage } from "@/components/guide-image";
import { ElectricityRateCover } from "@/components/electricity-rate-table";
import { pageMetadata, JsonLd, siteOrigin } from "@/lib/seo";

export const metadata = pageMetadata(
  "Decision Guides: Driving, Rent, Energy & Commute Costs",
  "Split gas money, plan apartment move-in cash, weigh a car repair, compare a raise with commuting and read appliance energy labels. Checked examples, inspectable math.",
  "/guides",
);

// Guides sit under the same four groups as the tools, newest first within each group.
const groupOf = (tool: string) => tools.find((t) => t.id === tool)!.group;
const grouped = toolGroups
  .map((group) => ({
    group,
    list: guides
      .filter((g) => groupOf(g.tool) === group.id)
      .map((guide, order) => ({ guide, order }))
      .sort((a, b) => b.guide.published.localeCompare(a.guide.published) || a.order - b.order)
      .map((x) => x.guide),
  }))
  .filter((x) => x.list.length > 0);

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
                {guide.slug === "electricity-rates-by-state-2026" && !guide.image ? (
                  <ElectricityRateCover />
                ) : (
                  <GuideImage
                    image={guide.image}
                    variant="card"
                    eager={groupIndex === 0 && index < 2}
                    priority={groupIndex === 0 && index === 0}
                  />
                )}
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
