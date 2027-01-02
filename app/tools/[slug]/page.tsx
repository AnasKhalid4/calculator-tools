import { AdSlot } from "@/components/ad-slot";
import Link from "next/link";
import { RelatedToolLink } from "@/components/related-tool-link";
import { notFound } from "next/navigation";
import { tools, longDate, type CoreToolId, type ToolId } from "@/lib/catalog";
import { toolContent } from "@/lib/content";
import { toolSources } from "@/lib/sources";
import { pageMetadata, siteOrigin, JsonLd, authorRef, publisherRef } from "@/lib/seo";
import { modifiedOn } from "@/lib/public-pages";
import { defaults } from "@/lib/defaults";
import { resultFor, money } from "@/lib/results";
import { calculateCar } from "@/lib/calculations/car";
import { Calculator } from "@/components/calculator/calculator";
import { TripCalculator } from "@/components/calculator/trip-calculator";
import { tripResult, tripToolDefault } from "@/lib/trip-tool";
import { SalaryCalculator } from "@/components/calculator/salary-calculator";
import { payResult, payToolDefault } from "@/lib/salary-tool";
import { MileageCalculator } from "@/components/calculator/mileage-calculator";
import { mileageResult, mileageToolDefault } from "@/lib/mileage-tool";
import { SplitCalculator } from "@/components/calculator/split-calculator";
import { splitDefault, splitResult } from "@/lib/split-tool";
import { EvCalculator } from "@/components/calculator/ev-calculator";
import { evResult, evToolDefault } from "@/lib/ev-tool";
import { TrustRow, ToolIcon, Arrow } from "@/components/brand";
import { searchContent } from "@/lib/search-content";
import { CostExamples } from "@/components/cost-examples";
import { guideForTool, moreGuidesForTool } from "@/lib/guides";
// Calculators with their own engine: the component, and the example the page opens with.
const ownModules = {
  trip: { Calculator: TripCalculator, example: () => tripResult(tripToolDefault) },
  salary: { Calculator: SalaryCalculator, example: () => payResult(payToolDefault) },
  mileage: { Calculator: MileageCalculator, example: () => mileageResult(mileageToolDefault) },
  split: { Calculator: SplitCalculator, example: () => splitResult(splitDefault) },
  ev: { Calculator: EvCalculator, example: () => evResult(evToolDefault) },
};
// One-line links to a neighbouring calculator. A calculator that isn't live yet gets no link.
const alsoUseful: { on: ToolId[]; to: ToolId; text: string }[] = [
  {
    on: ["commute", "rent"],
    to: "salary",
    text: "Paid by the hour or on salary? Convert your pay first",
  },
  { on: ["trip", "commute"], to: "mileage", text: "Driving for work? Check your mileage pay" },
  { on: ["rent"], to: "split", text: "Moving in together? Compare each roommate’s monthly share" },
  { on: ["trip", "electricity"], to: "ev", text: "Drive an electric car? Price the charging" },
  {
    on: ["commute", "car"],
    to: "trip",
    text: "Taking a road trip instead? Split its gas cost per person",
  },
];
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
    own = t.id in ownModules ? ownModules[t.id as keyof typeof ownModules] : null,
    example = own ? own.example() : resultFor(t.id as CoreToolId, defaults[t.id as CoreToolId]),
    related = tools.find((x) => x.id === content.related)!,
    guide = guideForTool(t.id),
    faq = [...search.faq, ...content.faq],
    path = "/tools/" + t.slug;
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
        {own ? <own.Calculator key={t.id} /> : <Calculator id={t.id} key={t.id} />}
      </div>
      <nav className="page-jumps" aria-label="On this page">
        <a href="#examples">Cost examples</a>
        {repairCost && <a href="#repair-cost">Repair cost over time</a>}
        <a href="#questions">Common questions</a>
        <a href="#how-to">How to use it</a>
        <a href="#formulas">Formulas</a>
        <a href="#sources">Sources</a>
      </nav>
      <div className="tool-reading">
        <article>
          <h2 id="examples" tabIndex={-1}>
            Cost examples
          </h2>
          <CostExamples id={t.id} />
          <section className="worked-example">
            <h3>The example this page opens with, step by step</h3>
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
              Worked out by the calculator above, from its opening numbers.
            </p>
          </section>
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
                  That already subtracts the {money(defaults.car.oldResidual, 2)} the car should be
                  worth at the end. It doesn’t cover getting around once the car stops being usable.
                  The <a href="#examples">example above</a> shows whether replacing it costs less.
                </p>
                <p className="small muted">
                  Worked out by the calculator above, from its opening numbers.
                </p>
              </section>
            </>
          )}
          <h2 id="questions" tabIndex={-1}>
            Common questions
          </h2>
          {/* Always open: some search and AI systems skip text that waits behind a click. */}
          <div className="faq">
            {faq.map((f) => (
              <div className="faq-item" key={f.q}>
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
          <h2 id="how-to" tabIndex={-1}>
            How to use this calculator
          </h2>
          <ol className="calculator-steps">
            {search.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <h2>{content.guideTitle}</h2>
          {content.guide.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {t.id === "commute" && (
            <p>
              If your employer pays you back for driving, enter it as a reimbursement. Paying for
              transit or parking from your pay before tax works differently:{" "}
              <Link href="/guides/commuter-benefit-pretax-savings">
                see what commuter benefits save you
              </Link>
              .
            </p>
          )}
          <h2 id="formulas" tabIndex={-1}>
            Formulas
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
          <h2 id="sources" tabIndex={-1}>
            Sources
          </h2>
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
            {alsoUseful
              .filter((link) => link.on.includes(t.id))
              .map((link) => {
                const to = tools.find((x) => x.id === link.to);
                return (
                  to && (
                    <p key={to.id}>
                      <Link className="text-link" href={"/tools/" + to.slug}>
                        {link.text} <Arrow />
                      </Link>
                    </p>
                  )
                );
              })}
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
          "@type": "WebApplication",
          name: search.heading,
          description: search.description,
          inLanguage: "en-US",
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          browserRequirements: "Requires JavaScript",
          url: siteOrigin + path,
          isAccessibleForFree: true,
          dateModified: modifiedOn(path),
          author: authorRef,
          publisher: publisherRef,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          url: siteOrigin + path,
          mainEntity: faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { name: "Home", url: siteOrigin },
            { name: "Tools", url: siteOrigin + "/tools" },
            { name: t.title, url: siteOrigin + path },
          ].map((v, i) => ({ "@type": "ListItem", position: i + 1, name: v.name, item: v.url })),
        }}
      />
    </main>
  );
}
