"use client";
import { track } from "@/lib/analytics";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { z } from "zod";
import { ArrowUpRight, Copy, Bookmark, RotateCcw, Printer } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableCaption,
} from "@/components/ui/table";
import { tools, type ToolId } from "@/lib/catalog";
import { defaults } from "@/lib/defaults";
import { schemas } from "@/lib/validation/schemas";
import { formGroups } from "@/lib/form-specs";
import { resultFor, comparisonText, resultSummary, type ResultView } from "@/lib/results";
import { writeSaved, recordRecent, type SavedScenario } from "@/lib/storage";
import { Field, Choice } from "./field";
import { EnergyFields, type RawInput } from "./energy-fields";
import { ResultPanel } from "./result-panel";
import { useSavedScenarios } from "../local-state";
import { normalizeInput as normalize } from "@/lib/validation/normalize";
import { fieldErrors, fieldLabel } from "@/lib/validation/messages";
const qualityGroups: Record<ToolId, string[]> = {
  car: [
    "Repair quote & current value",
    "Operating costs & replacement quote",
    "Usable life & future resale",
  ],
  rent: ["Income & monthly commitments", "Monthly housing costs", "Lease deposits & move-in fees"],
  electricity: ["Electricity rate", "Consumption measurement or label", "Usage schedule"],
  commute: [
    "Distance, time & schedule",
    "Fuel, parking & tolls",
    "Wear allowance & employer benefit",
  ],
};
const qualityOptions = [
  { value: "example", label: "Example / unverified" },
  { value: "estimate", label: "My informed estimate" },
  { value: "verified", label: "Checked against my quote, bill or records" },
];
function errorsFor(id: ToolId, raw: RawInput) {
  const p = schemas[id].safeParse(normalize(id, raw));
  return p.success ? {} : fieldErrors(p.error.issues);
}
// Open a collapsed section if needed, then move focus to the field an error refers to.
function focusField(form: HTMLFormElement | null, path: string) {
  const input = form?.querySelector<HTMLElement>(`[data-field="${CSS.escape(path)}"]`);
  if (!input) return;
  const details = input.closest("details");
  if (details) details.open = true;
  input.focus();
}
export function Calculator({ id }: { id: ToolId }) {
  const [raw, setRaw] = useState<RawInput>(
    () => structuredClone(defaults[id]) as unknown as RawInput,
  );
  const [committed, setCommitted] = useState<unknown>(defaults[id]);
  const [result, setResult] = useState<ResultView>(() => resultFor(id, defaults[id]));
  const [isExample, setExample] = useState(true),
    [dirty, setDirty] = useState(false),
    [errors, setErrors] = useState<Record<string, string>>({});
  const [quality, setQuality] = useState<Record<string, string>>({}),
    [committedQuality, setCommittedQuality] = useState<Record<string, string>>({});
  const { items: saved, available } = useSavedScenarios();
  const [name, setName] = useState(""),
    [message, setMessage] = useState(""),
    [copyText, setCopyText] = useState("");
  const [compare, setCompare] = useState<string[]>([]),
    [lastDeleted, setLastDeleted] = useState<SavedScenario | null>(null),
    [remember, setRemember] = useState(false);
  const resultRef = useRef<HTMLElement>(null),
    errorRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const lastCompletion = useRef<string | null>(null);

  function update(key: string, value: unknown) {
    if (!started.current) {
      started.current = true;
      track("calculator_start", id);
    }
    setRaw((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      if (key === "appliances") {
        const currentErrors = errorsFor(id, { ...raw, [key]: value });
        for (const k of Object.keys(next))
          if (k.startsWith("appliances.") && !currentErrors[k]) delete next[k];
      }
      return next;
    });
  }
  function blur(key: string) {
    const next = errorsFor(id, raw);
    setErrors((prev) => {
      const e = { ...prev };
      if (next[key]) e[key] = next[key];
      else delete e[key];
      return e;
    });
  }
  function commit(input: unknown, sourceQuality = quality) {
    const next = resultFor(id, input);
    setCommitted(input);
    setResult(next);
    setCommittedQuality(sourceQuality);
    setExample(false);
    setDirty(false);
    setErrors({});
    recordRecent(id);
    return next;
  }
  function calculate(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const p = schemas[id].safeParse(normalize(id, raw));
    if (!p.success) {
      track("calculation_error", id);
      // Commit the error markup before focusing it. A scheduled animation frame
      // can run before React has attached the summary ref in a concurrent render.
      flushSync(() => {
        setErrors(errorsFor(id, raw));
        setMessage("Check the highlighted fields. Your entries have been kept.");
      });
      event.currentTarget.querySelectorAll("details").forEach((details) => {
        if (details.querySelector('[aria-invalid="true"]')) details.open = true;
      });
      errorRef.current?.focus();
      return;
    }
    const next = commit(p.data);
    // Count user work, not initial examples, loads, or repeated unchanged submissions.
    const fingerprint = JSON.stringify(p.data);
    if (started.current && fingerprint !== lastCompletion.current) {
      track(next.incompleteReason ? "calculation_incomplete" : "calculation_complete", id);
      lastCompletion.current = fingerprint;
    }
    setMessage("Estimate updated.");
    if (remember) {
      try {
        const data = p.data as unknown as RawInput;
        const preferences = Object.fromEntries(
          ["gas", "weeks", "rate", "utilities"]
            .filter((k) => typeof data[k] === "number")
            .map((k) => [k, data[k]]),
        );
        localStorage.setItem("us-decision-tools:preferences:v1", JSON.stringify(preferences));
      } catch {
        setMessage("Estimate updated. Browser preferences could not be saved.");
      }
    }
    if (window.matchMedia("(max-width: 800px)").matches)
      requestAnimationFrame(() => {
        resultRef.current?.focus();
        resultRef.current?.scrollIntoView({
          block: "start",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      });
  }
  function load(s: SavedScenario) {
    lastCompletion.current = JSON.stringify(s.input);
    setRaw(structuredClone(s.input) as RawInput);
    setQuality(s.quality);
    commit(s.input, s.quality);
    setName(s.name);
    setMessage(`Loaded “${s.name}”.`);
  }
  function save() {
    if (dirty) {
      setMessage("Calculate your changed inputs before saving this scenario.");
      return;
    }
    if (!name.trim()) {
      setMessage("Give this scenario a name before saving.");
      return;
    }
    const s: SavedScenario = {
      id: crypto.randomUUID(),
      tool: id,
      name: name.trim().slice(0, 80),
      createdAt: new Date().toISOString(),
      input: committed,
      quality: committedQuality,
    };
    const next = [...saved, s].slice(-50);
    if (writeSaved(next)) {
      track("scenario_save", id);
      setMessage(`Saved “${s.name}” on this device.`);
    } else {
      setMessage("Browser storage is unavailable. You can still copy or print your result.");
    }
  }
  function remove(s: SavedScenario) {
    const next = saved.filter((x) => x.id !== s.id);
    if (writeSaved(next)) {
      setLastDeleted(s);
      setCompare((prev) => prev.filter((x) => x !== s.id));
      setMessage(`Removed “${s.name}”. Undo is available.`);
    } else setMessage("Could not update browser storage.");
  }
  const summary = () => resultSummary(tools.find((t) => t.id === id)!.title, result, isExample);
  async function copy() {
    track("copy_summary", id);
    const text = summary();
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Summary copied.");
    } catch {
      setCopyText(text);
      setMessage("Automatic copying is unavailable. Select and copy the summary below.");
    }
  }
  function loadPreferences() {
    try {
      const p = JSON.parse(
        localStorage.getItem("us-decision-tools:preferences:v1") ?? "{}",
      ) as Record<string, unknown>;
      const safe = Object.fromEntries(
        ["gas", "weeks", "rate", "utilities"]
          .filter(
            (k) =>
              k in raw && typeof p[k] === "number" && Number.isFinite(p[k]) && Number(p[k]) >= 0,
          )
          .map((k) => [k, p[k]]),
      );
      setRaw((prev) => ({ ...prev, ...safe }));
      if (Object.keys(safe).length && !started.current) {
        started.current = true;
        track("calculator_start", id);
      }
      setDirty(true);
      setMessage(
        Object.keys(safe).length
          ? "Remembered preferences loaded. Calculate to update."
          : "No saved preferences for this tool.",
      );
    } catch {
      setMessage("Saved preferences are unavailable.");
    }
  }
  useEffect(() => {
    const context = (
      document as Document & {
        modelContext?: {
          registerTool: (tool: unknown, options: { signal: AbortSignal }) => unknown;
        };
      }
    ).modelContext;
    if (!context) return;
    const lifecycle = new AbortController();
    try {
      Promise.resolve(
        context.registerTool(
          {
            name: `calculate_${id}`,
            title: `Calculate ${tools.find((t) => t.id === id)!.title}`,
            description:
              "Validate complete calculator inputs and update the visible result. Calculations stay in this browser; no scenario is saved.",
            inputSchema: z.toJSONSchema(schemas[id], { unrepresentable: "any" }),
            annotations: { readOnlyHint: false },
            execute: (input: unknown) => {
              const parsed = schemas[id].parse(input);
              const next = resultFor(id, parsed);
              flushSync(() => {
                setRaw(parsed as unknown as RawInput);
                setCommitted(parsed);
                setResult(next);
                setCommittedQuality({});
                setExample(false);
                setDirty(false);
                setErrors({});
              });
              return {
                primary: next.primary,
                label: next.label,
                unit: next.unit,
                metrics: next.metrics,
              };
            },
          },
          { signal: lifecycle.signal },
        ),
      ).catch(() => {});
    } catch {
      /* Unsupported implementations must not affect calculator use. */
    }
    return () => lifecycle.abort();
  }, [id]);
  useEffect(() => {
    if (compare.length === 2) track("scenario_compare", id);
  }, [compare, id]);
  const selected = saved.filter((s) => compare.includes(s.id) && s.tool === id).slice(0, 2);
  const groups = id === "electricity" ? [] : formGroups[id];
  return (
    <div className="calculator-area">
      <div className="calculator-grid">
        <form className="calculator-form" noValidate onSubmit={calculate}>
          <div className="form-topline">
            <span className="eyebrow">YOUR NUMBERS</span>
            <button
              className="plain-button"
              type="button"
              onClick={() => {
                started.current = false;
                lastCompletion.current = null;
                setRaw(structuredClone(defaults[id]) as unknown as RawInput);
                setQuality({});
                setCommittedQuality({});
                setCommitted(defaults[id]);
                setResult(resultFor(id, defaults[id]));
                setExample(true);
                setDirty(false);
                setErrors({});
                setMessage("Example inputs restored.");
              }}
            >
              <RotateCcw size={14} /> Reset example
            </button>
          </div>
          {Object.keys(errors).length > 0 && (
            <div className="error-summary" role="alert" tabIndex={-1} ref={errorRef}>
              <strong>
                Check {Object.keys(errors).length}{" "}
                {Object.keys(errors).length === 1 ? "field" : "fields"} before calculating.
              </strong>
              <ul>
                {Object.entries(errors).map(([k, v]) => (
                  <li key={k}>
                    <button
                      type="button"
                      className="plain-button"
                      onClick={(e) => focusField(e.currentTarget.closest("form"), k)}
                    >
                      {fieldLabel(id, k.split("."))}
                    </button>
                    : {v}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {id === "electricity" ? (
            <EnergyFields raw={raw} update={update} errors={errors} blur={blur} />
          ) : (
            groups.map((g) => {
              const fields = (
                <>
                  <p className="group-description">{g.description}</p>
                  <div className="field-grid">
                    {g.fields
                      .filter(
                        (s) =>
                          !(
                            id === "car" &&
                            raw.financing === "cash" &&
                            ["downPayment", "apr", "term"].includes(s.key)
                          ),
                      )
                      .filter(
                        (s) =>
                          !(
                            id === "rent" &&
                            ((["moveDate"].includes(s.key) &&
                              !["calendar", "thirty"].includes(String(raw.proration))) ||
                              (s.key === "customRent" && raw.proration !== "custom") ||
                              (["hours", "weeks"].includes(s.key) && raw.incomePeriod !== "hourly"))
                          ),
                      )
                      .map((s) => (
                        <Field
                          spec={s}
                          value={raw[s.key]}
                          error={errors[s.key]}
                          key={s.key}
                          onChange={(v) => update(s.key, v)}
                          onBlur={() => blur(s.key)}
                        />
                      ))}
                  </div>
                </>
              );
              return g.advanced ? (
                <details className="form-details" key={g.title}>
                  <summary>{g.title}</summary>
                  {fields}
                </details>
              ) : (
                <section className="form-group" key={g.title}>
                  <h2>{g.title}</h2>
                  {fields}
                </section>
              );
            })
          )}
          <div className="calculate-row">
            <button className="button primary calculate-button" type="submit">
              Calculate my estimate <ArrowUpRight size={20} />
            </button>
            <span>Local calculations. No sign-up.</span>
          </div>
          {/* Optional refinements sit below the button so the result is one step closer. */}
          <details className="form-details">
            <summary>How well do you know these inputs?</summary>
            <p className="group-description">
              Identify where your numbers came from. This measures input quality, not the chance of
              a correct prediction.
            </p>
            <div className="field-grid single">
              {qualityGroups[id].map((label) => (
                <Choice
                  key={label}
                  label={label}
                  value={quality[label] ?? "example"}
                  options={qualityOptions}
                  onChange={(value) => {
                    setQuality((prev) => ({ ...prev, [label]: value }));
                    setDirty(true);
                  }}
                />
              ))}
            </div>
          </details>
          <details className="form-details">
            <summary>Remember useful preferences (optional)</summary>
            <label className="check-label" htmlFor="remember-preferences">
              <Checkbox
                id="remember-preferences"
                checked={remember}
                onCheckedChange={(v) => setRemember(Boolean(v))}
              />{" "}
              Save gas price, rate, work weeks, or utilities on this device when I calculate.
            </label>
            <p className="field-hint">
              Income, debt, vehicle values, and full results are saved only when you explicitly save
              a scenario.
            </p>
            <button type="button" className="plain-button" onClick={loadPreferences}>
              Use remembered preferences
            </button>
          </details>
        </form>
        <ResultPanel
          ref={resultRef}
          result={result}
          id={id}
          example={isExample}
          dirty={dirty}
          quality={qualityGroups[id].map((label) => committedQuality[label] ?? "example")}
        />
      </div>
      <section className="result-actions" aria-labelledby="save-heading">
        <div className="action-intro">
          <p className="eyebrow">KEEP THE COMPARISON GOING</p>
          <h2 id="save-heading">A second option changes the picture.</h2>
          <p className="muted">
            Save your current estimate, adjust a few numbers, and compare. Scenarios stay on this
            device.
          </p>
        </div>
        <div className="actions">
          <button className="button secondary" onClick={copy}>
            <Copy size={17} />
            Copy summary
          </button>
          <button
            className="button secondary"
            onClick={() => {
              track("print_result", id);
              window.print();
            }}
          >
            <Printer size={17} />
            Print result
          </button>
        </div>
        <div className="save-row">
          <Field
            spec={{
              key: "name",
              label: "Scenario name",
              type: "text",
              hint: "For example: Apartment A or Three days downtown.",
            }}
            value={name}
            onChange={setName}
          />
          <button className="button" onClick={save} disabled={!available || dirty}>
            <Bookmark size={17} />
            Save scenario
          </button>
        </div>
        <output className="status-message" aria-live="polite">
          {message}
        </output>
        {!available && (
          <p className="notice">
            Local storage is unavailable. Calculations, copying, and printing still work.
          </p>
        )}
        {copyText && (
          <textarea
            className="copy-fallback"
            aria-label="Summary to copy"
            readOnly
            value={copyText}
            onFocus={(e) => e.target.select()}
          />
        )}
        {saved.filter((s) => s.tool === id).length > 0 && (
          <div className="saved-list">
            <h3>Saved on this device</h3>
            <p className="small muted">
              Select up to two scenarios to compare.{" "}
              {id === "car" ? "Use matching comparison periods for a fair comparison." : ""}
            </p>
            {saved
              .filter((s) => s.tool === id)
              .map((s) => (
                <div className="saved-row" key={s.id}>
                  <label className="check-label">
                    <Checkbox
                      aria-label={`Compare ${s.name}`}
                      checked={compare.includes(s.id)}
                      disabled={!compare.includes(s.id) && compare.length >= 2}
                      onCheckedChange={(checked) =>
                        setCompare((prev) =>
                          checked ? [...prev, s.id] : prev.filter((x) => x !== s.id),
                        )
                      }
                    />
                    <span>
                      {s.name}
                      <small>{new Date(s.createdAt).toLocaleDateString("en-US")}</small>
                    </span>
                  </label>
                  <div className="actions">
                    <button className="plain-button" onClick={() => load(s)}>
                      Load
                    </button>
                    <button className="plain-button" onClick={() => remove(s)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
        {lastDeleted && (
          <button
            className="plain-button"
            onClick={() => {
              const next = [...saved, lastDeleted];
              if (writeSaved(next)) {
                setLastDeleted(null);
                setMessage("Scenario restored.");
              }
            }}
          >
            Undo removal
          </button>
        )}
        {selected.length === 2 && (
          <div className="scenario-comparison">
            <h3>Your scenarios, side by side</h3>
            <Table>
              <TableCaption>
                Compare the values with the same time period and assumptions.
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Result</TableHead>
                  {selected.map((s) => (
                    <TableHead key={s.id}>{s.name}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>{result.comparisonLabel}</TableCell>
                  {selected.map((s) => (
                    <TableCell key={s.id}>{comparisonText(resultFor(id, s.input))}</TableCell>
                  ))}
                </TableRow>
                {result.metrics.map((metric, index) => (
                  <TableRow key={metric.label}>
                    <TableCell>{metric.label}</TableCell>
                    {selected.map((s) => (
                      <TableCell key={s.id}>
                        {resultFor(id, s.input).metrics[index]?.value ?? "—"}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}
