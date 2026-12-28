import Link from "next/link";
import { toolGroups, toolsInGroup } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "How the Calculators Work: Formulas and Assumptions",
  "Inspect the formulas, assumptions, source quality rubric, and limitations of every RealCostTools calculator.",
  "/methodology",
);
export default function Methodology() {
  return (
    <main id="main" tabIndex={-1} className="shell editorial-page">
      <header className="page-heading">
        <p className="eyebrow">NUMBERS YOU CAN INSPECT</p>
        <h1>How the calculators work</h1>
        <p>Understand the model, change the assumptions, and see what happens to your decision.</p>
      </header>
      <div className="editorial-layout">
        <article className="editorial-copy">
          <section>
            <h2>Calculation integrity and input quality</h2>
            <p>
              Our engines are deterministic: the same valid inputs produce the same unrounded
              result. Decimal arithmetic is used where costs are added, multiplied, divided, and
              amortized. Only displayed values are rounded. Benchmark fixtures and boundary tests
              check mathematical behavior.
            </p>
            <p>
              Input confidence answers a separate question: how much do you know about the numbers
              you entered? Each tool asks you to classify three groups of inputs as examples,
              informed estimates, or checked against your own bills, quotes, and records.
            </p>
            <p>
              The groups receive 25, 65, or 100 points, and are averaged equally. Scores below 55
              are rough; 55–74 moderate; 75–89 strong; 90–100 very strong. This is an editorial
              quality rubric, not a statistical confidence interval. Future resale and usage can
              still be uncertain after careful checking.
            </p>
          </section>
          <section>
            <h2>Choose a methodology</h2>
            {toolGroups.map((group) =>
              toolsInGroup(group.id).length === 0 ? null : (
                <div key={group.id}>
                  <h3>{group.title}</h3>
                  <div className="methodology-links">
                    {toolsInGroup(group.id).map((t) => (
                      <Link href={"/methodology/" + t.methodology} key={t.id}>
                        <span>{t.number}</span>
                        <strong>{t.title}</strong>
                        <span>Read the model ↗</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ),
            )}
          </section>
          <section>
            <h2>What every model leaves out</h2>
            <p>
              A useful estimate has boundaries. Each tool shows the costs it includes and the
              assumptions it holds constant. We do not infer legal eligibility, mechanical safety,
              tax treatment, future prices, or personal suitability from a formula.
            </p>
            <p>
              Reference numbers are dated and labeled. User-entered prices usually fit your
              situation better than broad averages. Use a second scenario to check whether a
              reasonable change would reverse your conclusion.
            </p>
          </section>
        </article>
        <nav className="editorial-nav" aria-label="Methodology resources">
          <Link href="/sources">Explore the source registry</Link>
          <Link href="/editorial-policy">Read our editorial policy</Link>
          <Link href="/corrections-policy">Report an issue</Link>
        </nav>
      </div>
    </main>
  );
}
