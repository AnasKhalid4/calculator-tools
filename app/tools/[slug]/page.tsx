import { AdSlot } from "@/components/ad-slot";
import Link from "next/link";
import { RelatedToolLink } from "@/components/related-tool-link";
import { notFound } from "next/navigation";
import { tools, longDate } from "@/lib/catalog";
import { toolContent } from "@/lib/content";
import { toolSources } from "@/lib/sources";
import { pageMetadata, siteOrigin, JsonLd } from "@/lib/seo";
import { defaults } from "@/lib/defaults";
import { resultFor, money } from "@/lib/results";
import { calculateCar } from "@/lib/calculations/car";
import { Calculator } from "@/components/calculator/calculator";
import { TripCalculator } from "@/components/calculator/trip-calculator";
import { tripResult, tripToolDefault } from "@/lib/trip-tool";
import { SalaryCalculator } from "@/components/calculator/salary-calculator";
import { payResult, payToolDefault } from "@/lib/salary-tool";
import { TrustRow, ToolIcon, Arrow } from "@/components/brand";
import { searchContent } from "@/lib/search-content";
import { CostExamples } from "@/components/cost-examples";
import { guideForTool, moreGuidesForTool } from "@/lib/guides";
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
    example =
      t.id === "trip"
        ? tripResult(tripToolDefault)
        : t.id === "salary"
          ? payResult(payToolDefault)
          : resultFor(t.id, defaults[t.id]),
    related = tools.find((x) => x.id === content.related)!,
    guide = guideForTool(t.id);
  // Repair-cost-over-time figures come from the same engine as the interactive result.
  const carKeep = t.id === "car" ? calculateCar(defaults.car) : null;
  const repairCost = search.costOverTime && carKeep?.comparisonValid ? search.costOverTime : null;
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
      <div id="calculator" tabIndex={-1}>
        {t.id === "trip" ? (
          <TripCalculator key={t.id} />
        ) : t.id === "salary" ? (
          <SalaryCalculator key={t.id} />
        ) : (
          <Calculator id={t.id} key={t.id} />
        )}
      </div>
      <nav className="page-jumps" aria-label="On this page">
        <a href="#how-to">How to use it</a>
        {repairCost && <a href="#repair-cost">Repair cost over time</a>}
        <a href="#examples">Cost examples</a>
        <a href="#formulas">Formulas</a>
        <a href="#questions">Common questions</a>
      </nav>
      <div className="tool-reading">
        <article>
          <h2 id="how-to" tabIndex={-1}>
            How to use this calculator
          </h2>
          <ol className="calculator-steps">
            {search.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {repairCost && carKeep && (
            <>
              <h2 id="repair-cost" tabIndex={-1}>
                {repairCost.heading}
              </h2>
              {repairCost.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <section className="worked-example">
                <p>{repairCost.note}</p>
                <p>
                  With a {money(defaults.car.repair, 2)} repair quote,{" "}
                  {money(defaults.car.otherRepairs, 2)} of other repairs you already expect, and a{" "}
                  {defaults.car.years}-year comparison, repairing and keeping this car costs:
                </p>
                <strong>
                  {money(carKeep.keep, 2)} over {defaults.car.years} years
                </strong>
                <p className="math-example">
                  {money(carKeep.keep, 2)} ÷ {defaults.car.years} years ={" "}
                  {money(carKeep.keepPerYear, 2)} a year.
                </p>
                <p className="math-example">
                  {money(carKeep.keep, 2)} ÷ {defaults.car.years * 12} months ={" "}
                  {money(carKeep.keepPerMonth, 2)} a month.
                </p>
                <p>
                  That total already subtracts the {money(defaults.car.oldResidual, 2)} the car is
                  assumed to be worth at the end, and it excludes transportation after your expected
                  usable life. Whether replacing the car costs less over the same years is the{" "}
                  <a href="#examples">worked example below</a>.
                </p>
                <p className="small muted">
                  Generated with the same calculation engine as the interactive result.
                </p>
              </section>
            </>
          )}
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
            {content.sources.map((key) => {
              const source = toolSources[key];
              return (
                <li key={key}>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.org}: {source.title} ↗
                  </a>
                  <span>
                    {source.period} · Checked{" "}
                    <time dateTime={source.checked}>{longDate(source.checked)}</time>
                  </span>
                </li>
              );
            })}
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
            Methodology reviewed {longDate(t.methodologyReviewed)}.{" "}
            <Link href={"/methodology/" + t.methodology}>{t.title} methodology</Link> ·{" "}
            <Link href="/corrections-policy">Report a correction</Link>
          </p>
        </article>
        <aside className="related-tool">
          <section className="related-guide">
            <span className="eyebrow">BEFORE YOU DECIDE</span>
            <h2>{guide.heading}</h2>
            <Link className="text-link" href={`/guides/${guide.slug}`}>
              Read the guide <Arrow />
            </Link>
            {moreGuidesForTool(t.id).map((g) => (
              <p key={g.slug}>
                <Link className="text-link" href={`/guides/${g.slug}`}>
                  {g.heading} <Arrow />
                </Link>
              </p>
            ))}
            {(t.id === "commute" || t.id === "rent") && (
              <p>
                <Link className="text-link" href="/tools/salary-to-hourly">
                  Paid by the hour or on salary? Convert your pay first <Arrow />
                </Link>
              </p>
            )}
            {(t.id === "commute" || t.id === "car") && (
              <p>
                <Link className="text-link" href="/tools/trip-gas-cost">
                  Taking a road trip instead? Split its gas cost per person <Arrow />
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
