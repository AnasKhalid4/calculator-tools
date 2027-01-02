"use client";
import { forwardRef } from "react";
import Link from "next/link";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableCaption,
} from "@/components/ui/table";
import { allTools, type ToolId } from "@/lib/catalog";
import { money } from "@/lib/format";
import type { ResultView, Metric } from "@/lib/results";
export function MetricList({ items }: { items: Metric[] }) {
  return (
    <dl className="metric-list">
      {items.map((m, i) => (
        <div key={m.label + i}>
          <dt>{m.label}</dt>
          <dd>{m.value}</dd>
        </div>
      ))}
    </dl>
  );
}
export const ResultPanel = forwardRef<
  HTMLElement,
  {
    result: ResultView;
    id: ToolId;
    example: boolean;
    dirty: boolean;
    quality: string[];
    headlineDigits?: number;
  }
>(function ResultPanel({ result: r, id, example, dirty, quality, headlineDigits = 0 }, ref) {
  const confidence = Math.round(
    quality.reduce((s, q) => s + ({ example: 25, estimate: 65, verified: 100 }[q] ?? 25), 0) /
      Math.max(1, quality.length),
  );
  const label =
    confidence >= 90
      ? "Very strong inputs"
      : confidence >= 75
        ? "Strong inputs"
        : confidence >= 55
          ? "Moderate inputs"
          : "Rough estimate";
  return (
    <section
      className="result-panel"
      id="result"
      tabIndex={-1}
      ref={ref}
      aria-labelledby="result-heading"
    >
      <div className="result-top">
        <span className="eyebrow">{example ? "ILLUSTRATIVE EXAMPLE" : "YOUR ESTIMATE"}</span>
        <span>{dirty ? "Inputs changed · calculate to update" : "USD"}</span>
      </div>
      <div className="primary-result">
        <h2 id="result-heading">{r.label}</h2>
        {r.primary !== null && <p className="result-number">{money(r.primary, headlineDigits)}</p>}
        <p className="result-unit">{r.unit}</p>
        <p className={r.incompleteReason ? "notice" : "result-meaning"}>{r.interpretation}</p>
      </div>
      <div className="result-metrics">
        {r.metrics.map((m) => (
          <div key={m.label}>
            <span>{m.label}</span>
            <strong>{m.value}</strong>
          </div>
        ))}
      </div>
      {r.table && (
        <div className="result-table">
          <Table scrollLabel={id === "split" ? "Monthly shares by method" : undefined}>
            <TableCaption>{r.table.caption}</TableCaption>
            <TableHeader>
              <TableRow>
                {r.table.headers.map((h) => (
                  <TableHead key={h}>{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {r.table.rows.map((row, i) => (
                <TableRow key={i} className={r.table?.selected === i ? "selected-row" : ""}>
                  {row.map((v, j) => id === "split" && j === 0 ? (
                    <th scope="row" key={j}>{v}</th>
                  ) : (
                    <TableCell key={j}>
                      {v}
                      {j === 0 && r.table?.selected === i
                        ? " " + (r.table.selectedNote ?? "(your schedule)")
                        : ""}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <details className="result-details">
        <summary>{r.breakdownTitle ?? "See the cost breakdown"}</summary>
        <MetricList items={r.breakdown} />
      </details>
      <details className="result-details">
        <summary>Show the math</summary>
        <div className="math-lines">
          {r.math.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </details>
      <details className="result-details">
        <summary>Assumptions & limitations</summary>
        <ul className="limitations">
          {r.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </details>
      <div className="confidence">
        <div>
          <h3>{label}</h3>
          <span>{confidence}/100 input quality</span>
        </div>
        <div className="confidence-track" aria-hidden="true">
          <span style={{ width: `${confidence}%` }} />
        </div>
        <p>
          Confidence describes the quality of your inputs, not the probability this estimate is
          correct. The three source groups are equally weighted: example 25, estimate 65, checked
          100.
        </p>
      </div>
      <div className="result-insight">
        <h3>{r.insightTitle}</h3>
        <MetricList items={r.insights} />
        {id === "car" && !r.incompleteReason && (
          <p className="field-hint">
            Positive repair advantage favors repair; negative favors replacement.
          </p>
        )}
      </div>
      <Link
        className="method-link"
        href={"/methodology/" + allTools.find((t) => t.id === id)!.methodology}
      >
        Read the full methodology ↗
      </Link>
    </section>
  );
});
