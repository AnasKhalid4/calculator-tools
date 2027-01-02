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
import { allTools, type ToolId, type CoreToolId } from "@/lib/catalog";
import { defaults } from "@/lib/defaults";
import { schemas } from "@/lib/validation/schemas";
import { forms, type FieldSpec, type GroupSpec } from "@/lib/form-specs";
import { resultFor, comparisonText, resultSummary, type ResultView } from "@/lib/results";
import { writeSaved, recordRecent, type SavedScenario } from "@/lib/storage";
import { Field, Choice } from "./field";
import { EnergyFields, EnergyMoreFields } from "./energy-fields";
import type { CalculatorModule, FieldsProps, RawInput } from "@/lib/calculator-module";
import { ResultPanel } from "./result-panel";
import { useSavedScenarios } from "../local-state";
import { normalizeInput as normalize } from "@/lib/validation/normalize";
import { fieldErrors, fieldLabel } from "@/lib/validation/messages";
const qualityGroups: Record<CoreToolId, string[]> = {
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
function errorsFor(tool: CalculatorModule, raw: RawInput) {
  const p = tool.schema.safeParse(tool.normalize(raw));
  return p.success ? {} : fieldErrors(p.error.issues);
}
const showAll = () => false;
type Hidden = (key: string) => boolean;
/** A grid of inputs built from a spec. `hidden` leaves out inputs that don't apply. */
export function FieldGrid({
  fields,
  raw,
  update,
  errors,
  blur,
  hidden = showAll,
}: FieldsProps & { fields: FieldSpec[]; hidden?: Hidden }) {
  return (
    <div className="field-grid">
      {fields
        .filter((s) => !hidden(s.key))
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
  );
}
/** Titled groups of inputs. Advanced groups start closed. */
export function FormGroups({
  groups,
  ...props
}: FieldsProps & { groups: GroupSpec[]; hidden?: Hidden }) {
  return groups.map((g) => {
    const fields = (
      <>
        {g.description && <p className="group-description">{g.description}</p>}
        <FieldGrid {...props} fields={g.fields} />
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
  });
}
// Inputs of the original tools that don't apply in the current mode.
function coreHidden(id: CoreToolId, raw: RawInput) {
  return (key: string) =>
    (id === "car" && raw.financing === "cash" && ["downPayment", "apr", "term"].includes(key)) ||
    (id === "rent" &&
      ((key === "moveDate" && !["calendar", "thirty"].includes(String(raw.proration))) ||
        (key === "customRent" && raw.proration !== "custom") ||
        (["hours", "weeks"].includes(key) && raw.incomePeriod !== "hourly")));
}
const coreModules: Partial<Record<CoreToolId, CalculatorModule>> = {};
function coreModule(id: CoreToolId): CalculatorModule {
  return (coreModules[id] ??= {
    defaults: defaults[id],
    schema: schemas[id],
    result: (input) => resultFor(id, input),
    normalize: (raw) => normalize(id, raw),
    fieldLabel: (path) => fieldLabel(id, path),
    qualityGroups: qualityGroups[id],
    Fields:
      id === "electricity"
        ? EnergyFields
        : (props) => (
            <FieldGrid {...props} fields={forms[id].main} hidden={coreHidden(id, props.raw)} />
          ),
    MoreFields:
      id === "electricity"
        ? EnergyMoreFields
        : (props) => (
            <FormGroups {...props} groups={forms[id].more} hidden={coreHidden(id, props.raw)} />
          ),
    preferenceKeys: ["gas", "weeks", "rate", "utilities"],
    headlineDigits: id === "electricity" ? 2 : 0,
  });
}
// Open a collapsed section if needed, then move focus to the field an error refers to.
function focusField(form: HTMLFormElement | null, path: string) {
  const input = form?.querySelector<HTMLElement>(`[data-field="${CSS.escape(path)}"]`);
  if (!input) return;
  const details = input.closest("details");
  if (details) details.open = true;
  input.focus();
}
export function Calculator({ id, module }: { id: ToolId; module?: CalculatorModule }) {
  const tool = module ?? coreModule(id as CoreToolId);
  const preferenceKeys = tool.preferenceKeys ?? [];
  const [raw, setRaw] = useState<RawInput>(
    () => structuredClone(tool.defaults) as unknown as RawInput,
  );
  const [committed, setCommitted] = useState<unknown>(tool.defaults);
  const [result, setResult] = useState<ResultView>(() => tool.result(tool.defaults));
  const [isExample, setExample] = useState(true),
    [dirty, setDirty] = useState(false),
    [errors, setErrors] = useState<Record<string, string>>({}),
    // The list of problems waits for a Calculate tap. Showing it when a field loses focus would
    // push the button away from under that same tap.
    [submitFailed, setSubmitFailed] = useState(false);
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
        const currentErrors = errorsFor(tool, { ...raw, [key]: value });
        for (const k of Object.keys(next))
          if (k.startsWith("appliances.") && !currentErrors[k]) delete next[k];
      }
      return next;
    });
  }
  // A message under a field pushes everything below it down. If it appeared while a tap or click on
  // Calculate was still under way, the button would move out from under it. So it waits.
  const latestRaw = useRef(raw),
    pressing = useRef(false),
    waiting = useRef(new Map<string, number>());
  useEffect(() => {
    latestRaw.current = raw;
  }, [raw]);
  useEffect(() => {
    const timers = waiting.current;
    const down = () => (pressing.current = true),
      up = () => (pressing.current = false);
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", up, true);
    return () => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);
  function blur(key: string) {
    const show = () => {
      if (pressing.current) {
        waiting.current.set(key, window.setTimeout(show, 100));
        return;
      }
      const next = errorsFor(tool, latestRaw.current);
      setErrors((prev) => {
        const e = { ...prev };
        if (next[key]) e[key] = next[key];
        else delete e[key];
        return e;
      });
    };
    window.clearTimeout(waiting.current.get(key));
    waiting.current.set(key, window.setTimeout(show, 200));
  }
  function commit(input: unknown, sourceQuality = quality) {
    const next = tool.result(input);
    setCommitted(input);
    setResult(next);
    setCommittedQuality(sourceQuality);
    setExample(false);
    setDirty(false);
    setErrors({});
    setSubmitFailed(false);
    recordRecent(id);
    return next;
  }
  function calculate(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const p = tool.schema.safeParse(tool.normalize(raw));
    if (!p.success) {
      track("calculation_error", id);
      // Commit the error markup before focusing it. A scheduled animation frame
      // can run before React has attached the summary ref in a concurrent render.
      flushSync(() => {
        setErrors(errorsFor(tool, raw));
        setSubmitFailed(true);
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
          preferenceKeys.filter((k) => typeof data[k] === "number").map((k) => [k, data[k]]),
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
  const summary = () => resultSummary(allTools.find((t) => t.id === id)!.title, result, isExample);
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
        preferenceKeys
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
    const catalogEntry = allTools.find((t) => t.id === id)!;
    const lifecycle = new AbortController();
    try {
      Promise.resolve(
        context.registerTool(
          {
            name: `calculate_${id}`,
            title: `${catalogEntry.title} calculator`,
            description: `${catalogEntry.question} ${catalogEntry.description} ${id === "split" ? "Monthly U.S. dollars and bedroom square feet. Use null for omitted areas or incomes and zero for unused charges." : "U.S. dollars, miles and gallons."} Send every input; the result is returned and shown on the page. Nothing is saved or sent to a server.`,
            inputSchema: z.toJSONSchema(tool.schema, { unrepresentable: "any" }),
            annotations: { readOnlyHint: false },
            execute: (input: unknown) => {
              const parsed = tool.schema.parse(input);
              const next = tool.result(parsed);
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
  }, [id, tool]);
  useEffect(() => {
    if (compare.length === 2) track("scenario_compare", id);
  }, [compare, id]);
  // Saved scenarios for this tool whose inputs still pass its checks.
  const mine = saved.filter((s) => s.tool === id && tool.schema.safeParse(s.input).success);
  const selected = mine.filter((s) => compare.includes(s.id)).slice(0, 2);
  return (
    <div className="calculator-area">
      <form className="calculator-grid" noValidate onSubmit={calculate}>
        <div className="calculator-form">
          <div className="form-topline">
            <h2>{isExample && !dirty ? "Example numbers: type your own" : "Your numbers"}</h2>
            <button
              className="plain-button"
              type="button"
              onClick={() => {
                started.current = false;
                lastCompletion.current = null;
                setRaw(structuredClone(tool.defaults) as unknown as RawInput);
                setQuality({});
                setCommittedQuality({});
                setCommitted(tool.defaults);
                setResult(tool.result(tool.defaults));
                setExample(true);
                setDirty(false);
                setErrors({});
                setSubmitFailed(false);
                setMessage("Example inputs restored.");
              }}
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
          {submitFailed && Object.keys(errors).length > 0 && (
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
                      {tool.fieldLabel(k.split("."))}
                    </button>
                    : {v}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <tool.Fields raw={raw} update={update} errors={errors} blur={blur} />
          <div className="calculate-row">
            <button className="button primary calculate-button" type="submit">
              Calculate my estimate <ArrowUpRight size={20} />
            </button>
            <span>Free. No sign-up. Your numbers stay in your browser.</span>
          </div>
        </div>
        {/* On a phone this comes straight after the main inputs; on a wide screen it sits beside
            the whole form. */}
        <ResultPanel
          ref={resultRef}
          result={result}
          id={id}
          example={isExample}
          dirty={dirty}
          quality={tool.qualityGroups.map((label) => committedQuality[label] ?? "example")}
          headlineDigits={tool.headlineDigits ?? 0}
        />
        <div className="calculator-more">
          {tool.MoreFields && (
            <>
              <tool.MoreFields raw={raw} update={update} errors={errors} blur={blur} />
              <div className="calculate-row">
                <button className="button secondary calculate-button" type="submit">
                  Update my estimate <ArrowUpRight size={20} />
                </button>
              </div>
            </>
          )}
          <details className="form-details">
            <summary>How well do you know these inputs?</summary>
            <p className="group-description">
              Say where your numbers came from. This rates the inputs, not the chance that the
              estimate is right.
            </p>
            <div className="field-grid single">
              {tool.qualityGroups.map((label) => (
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
              {tool.preferenceLabel ??
                "Save gas price, rate, work weeks, or utilities on this device when I calculate."}
            </label>
            <p className="field-hint">
              {tool.preferenceHint ??
                "Income, debt, vehicle values, and full results are saved only when you explicitly save a scenario."}
            </p>
            <button type="button" className="plain-button" onClick={loadPreferences}>
              Use remembered preferences
            </button>
          </details>
        </div>
      </form>
      <section className="result-actions" aria-labelledby="save-heading">
        <div className="action-intro">
          <h2 id="save-heading">Save this result, or compare two</h2>
          <p className="muted">
            Save your current estimate, adjust a few numbers, and compare. Scenarios stay on this
            device.
          </p>
        </div>
        {id === "split" && <p className="muted">The summary gives equal shares only. Printing or saving can include pay. Use a private device and a label without names.</p>}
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
              hint: tool.scenarioExample ?? "For example: Apartment A or Three days downtown.",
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
        {mine.length > 0 && (
          <div className="saved-list">
            <h3>Saved on this device</h3>
            <p className="small muted">
              Select up to two scenarios to compare.{" "}
              {id === "car" ? "Use matching comparison periods for a fair comparison." : ""}
            </p>
            {mine.map((s) => (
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
                    <TableCell key={s.id}>{comparisonText(tool.result(s.input))}</TableCell>
                  ))}
                </TableRow>
                {result.metrics.map((metric, index) => (
                  <TableRow key={metric.label}>
                    <TableCell>{metric.label}</TableCell>
                    {selected.map((s) => (
                      <TableCell key={s.id}>
                        {tool.result(s.input).metrics[index]?.value ?? "—"}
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
