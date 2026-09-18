import { AdSlot } from "@/components/ad-slot";
import Link from "next/link";
import { RelatedToolLink } from "@/components/related-tool-link";
import { notFound } from "next/navigation";
import { tools } from "@/lib/catalog";
import { toolContent, sourceRegistry } from "@/lib/content";
import { pageMetadata, siteOrigin, JsonLd } from "@/lib/seo";
import { defaults } from "@/lib/defaults";
import { resultFor, money } from "@/lib/results";
import { Calculator } from "@/components/calculator/calculator";
import { TrustRow, ToolIcon, Arrow } from "@/components/brand";
import { searchContent } from "@/lib/search-content";
import { CostExamples } from "@/components/cost-examples";
import { guideForTool } from "@/lib/guides";
export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = tools.find((t) => t.slug === slug);
  return t
    ? pageMetadata(searchContent[t.id].title, searchContent[t.id].description, "/tools/" + slug)
    : {};
}
export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params,
    t = tools.find((t) => t.slug === slug);
  if (!t) notFound();
  const content = toolContent[t.id],
    search = searchContent[t.id],
    example = resultFor(t.id, defaults[t.id]),
    related = tools.find((x) => x.id === content.related)!,
    guide = guideForTool(t.id);
  return (
    <main className="shell tool-page" id="main" tabIndex={-1}>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/tools">Tools</Link>
        <span>/</span>
        <span>{t.title}</span>
      </nav>
      <header className="tool-intro">
        <div>
          <p className="eyebrow">
            {t.number} / {t.category}
          </p>
          <h1>{search.heading}</h1>
          <p>{search.intro}</p>
          <TrustRow />
        </div>
        <ToolIcon id={t.id} size={44} />
      </header>
      <nav className="page-jumps" aria-label="On this page">
        <a href="#calculator">Calculator</a>
        <a href="#examples">Cost examples</a>
        <a href="#formulas">Formulas</a>
        <a href="#questions">Common questions</a>
      </nav>
      <div id="calculator" tabIndex={-1}>
        <Calculator id={t.id} key={t.id} />
      </div>
      <div className="tool-reading">
        <article>
          <h2>How to use this calculator</h2>
          <ol className="calculator-steps">
            {search.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="eyebrow">THE CONTEXT BEHIND THE COST</p>
          <h2>{content.guideTitle}</h2>
          {content.guide.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <h2 id="examples" tabIndex={-1}>
            Cost examples
          </h2>
          <CostExamples id={t.id} />
          <section className="worked-example">
            <h3>A worked example</h3>
            <p>With the illustrative inputs used when this tool first opens:</p>
            <strong>
              {example.label}
              {example.primary === null ? "" : `: ${money(example.primary, 2)} ${example.unit}`}
            </strong>
            {example.math.map((p) => (
              <p className="math-example" key={p}>
                {p}
              </p>
            ))}
            <p className="small muted">
              Generated with the same calculation engine as the interactive result.
            </p>
          </section>
          <h2 id="formulas" tabIndex={-1}>
            Formulas you can inspect
          </h2>
          {content.formula.map((p) => (
            <p className="formula" key={p}>
              {p}
            </p>
          ))}
          <h3>Assumptions and limits</h3>
          <ul>
            {content.assumptions.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <h3>Sources for this tool</h3>
          {t.id === "commute" && (
            <p>
              Employer driving reimbursement reduces modeled driving costs. A pre-tax salary
              reduction works differently.{" "}
              <Link href="/guides/commuter-benefit-pretax-savings">
                Understand commuter benefits and employee tax savings
              </Link>
              .
            </p>
          )}
          <ul className="source-links">
            {content.sourceIndexes.map((i) => (
              <li key={i}>
                <a href={sourceRegistry[i].url} target="_blank" rel="noreferrer">
                  {sourceRegistry[i].org}: {sourceRegistry[i].title} ↗
                </a>
                <span>{sourceRegistry[i].period} · Checked September 5, 2026</span>
              </li>
            ))}
          </ul>
          <h2 id="questions" tabIndex={-1}>
            Common questions
          </h2>
          <div className="faq">
            {[...search.faq, ...content.faq].map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <p className="review-date">
            Methodology reviewed September {t.id === "car" ? "8" : "5"}, 2026.{" "}
            <Link href={"/methodology/" + t.methodology}>{t.title} methodology</Link> ·{" "}
            <Link href="/corrections-policy">Report a correction</Link>
          </p>
        </article>
        <aside className="related-tool">
          <section className="related-guide">
            <span className="eyebrow">BEFORE YOU DECIDE</span>
            <h2>{guide.heading}</h2>
            <Link className="text-link" href={`/guides/${guide.slug}`}>
              Read the worked guide <Arrow />
            </Link>
            {t.id === "rent" && (
              <p>
                <Link className="text-link" href="/guides/seattle-apartment-move-in-costs">
                  Plan Seattle move-in cash and deposit installments <Arrow />
                </Link>
              </p>
            )}
            {t.id === "electricity" && (
              <p>
                <Link className="text-link" href="/guides/appliance-repair-vs-replace">
                  Compare appliance repair and replacement costs <Arrow />
                </Link>
              </p>
            )}
            {t.id === "electricity" && (
              <p>
                <Link className="text-link" href="/guides/space-heater-electricity-cost">
                  Estimate space heater cost and understand thermostat runtime <Arrow />
                </Link>
              </p>
            )}
            {t.id === "electricity" && (
              <p>
                <Link className="text-link" href="/guides/electricity-rates-by-state-2026">
                  Compare state price increases and your bill impact <Arrow />
                </Link>
              </p>
            )}
          </section>
          <span className="eyebrow">THE NEXT USEFUL QUESTION</span>
          <ToolIcon id={related.id} />
          <h2>{content.relatedCopy}</h2>
          <RelatedToolLink from={t.id} to={related.id} href={"/tools/" + related.slug}>
            {searchContent[related.id].heading}
            <Arrow />
          </RelatedToolLink>
        </aside>
      </div>
      <AdSlot placement="after-content" />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: search.heading,
          description: search.description,
          inLanguage: "en-US",
          applicationCategory: "FinanceApplication",
          operatingSystem: "Web browser",
          url: siteOrigin + "/tools/" + t.slug,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { name: "Home", url: siteOrigin },
            { name: "Tools", url: siteOrigin + "/tools" },
            { name: t.title, url: siteOrigin + "/tools/" + t.slug },
          ].map((v, i) => ({ "@type": "ListItem", position: i + 1, name: v.name, item: v.url })),
        }}
      />
    </main>
  );
}
