"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
export function QaObserver() {
  const path = usePathname();
  const [report, setReport] = useState<string>("");
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("qa")) return;
    let canceled = false;
    let running = false;
    const lifecycle = new AbortController();
    async function audit() {
      if (running) return { status: "already_running" };
      running = true;
      try {
        const { default: axe } = await import("axe-core");
        const r = await axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          },
        });
        const output = {
          url: window.location.pathname,
          violations: r.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            description: v.description,
            nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
          })),
          passes: r.passes.length,
          incomplete: r.incomplete.map((v) => ({ id: v.id, nodes: v.nodes.length })),
          timestamp: new Date().toISOString(),
        };
        if (!canceled) setReport(JSON.stringify(output));
        return output;
      } catch (e) {
        const output = { error: String(e) };
        if (!canceled) setReport(JSON.stringify(output));
        return output;
      } finally {
        running = false;
      }
    }
    const context = (
      document as Document & {
        modelContext?: {
          registerTool: (tool: unknown, options: { signal: AbortSignal }) => unknown;
        };
      }
    ).modelContext;
    if (context)
      try {
        Promise.resolve(
          context.registerTool(
            {
              name: "audit_accessibility",
              title: "Audit the current page accessibility",
              description:
                "Run axe on the current rendered page and return WCAG findings. Available only with the explicit qa query flag.",
              inputSchema: { type: "object", properties: {}, additionalProperties: false },
              annotations: { readOnlyHint: true },
              execute: audit,
            },
            { signal: lifecycle.signal },
          ),
        ).catch(() => {});
      } catch {
        /* QA registration must not affect the site. */
      }
    const timer = setTimeout(audit, 1800);
    return () => {
      canceled = true;
      clearTimeout(timer);
      lifecycle.abort();
    };
  }, [path]);
  return report ? (
    <script id="qa-report" type="application/json">
      {report}
    </script>
  ) : null;
}
