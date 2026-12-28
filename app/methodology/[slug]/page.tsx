import Link from "next/link";
import { notFound } from "next/navigation";
import { tools, longDate } from "@/lib/catalog";
import { toolContent } from "@/lib/content";
import { toolSources } from "@/lib/sources";
import { pageMetadata } from "@/lib/seo";
export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.methodology }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params,
    t = tools.find((t) => t.methodology === slug);
  return t
    ? pageMetadata(
        t.title + " methodology",
        "The formulas, assumptions, and source references for the " +
          t.title.toLowerCase() +
          " calculator.",
        "/methodology/" + slug,
      )
    : {};
}
export default async function ModelPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params,
    t = tools.find((t) => t.methodology === slug);
  if (!t) notFound();
  const c = toolContent[t.id];
  return (
    <main className="shell editorial-page" id="main" tabIndex={-1}>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/methodology">Methodology</Link>
        <span>/</span>
        <span>{t.title}</span>
      </nav>
      <header className="page-heading">
        <p className="eyebrow">THE MODEL / {t.number}</p>
        <h1>
          {t.title}:<br />
          how the math works.
        </h1>
        <p>{c.intro}</p>
      </header>
      <div className="editorial-layout">
        <article className="editorial-copy">
          <section>
            <h2>Formulas</h2>
            {c.formula.map((p) => (
              <p className="formula" key={p}>
                {p}
              </p>
            ))}
          </section>
          <section>
            <h2>Scope, assumptions, and limitations</h2>
            {c.assumptions.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
          <section>
            <h2>Confidence and precision</h2>
            <p>
              Calculations retain precision until display formatting. The input-quality indicator is
              based on your classification of the source groups, not whether a field happens to
              contain a value. It does not measure the probability that a future outcome will match
              the estimate.
            </p>
            <p>
              Example inputs are for learning the tool. Replace them with your own values, and
              compare a less favorable scenario to understand sensitivity.
            </p>
          </section>
          <section>
            <h2>Primary sources</h2>
            {c.sources.map((key) => {
              const source = toolSources[key];
              return (
                <p key={key}>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.org}: {source.title} ↗
                  </a>
                  <br />
                  <span className="small">
                    {source.period} · Checked {longDate(source.checked)}
                  </span>
                </p>
              );
            })}
          </section>
          <p className="review-date">
            Methodology version {t.methodologyVersion} · Reviewed {longDate(t.methodologyReviewed)}.
          </p>
        </article>
        <aside className="related-tool">
          <p className="eyebrow">PUT THE MODEL TO WORK</p>
          <h2>Try it with your numbers.</h2>
          <Link className="button" href={"/tools/" + t.slug}>
            {/* The catalog title keeps this anchor identical to the guides' calculator links. */}
            Use the {t.title} calculator ↗
          </Link>
        </aside>
      </div>
    </main>
  );
}
