"use client";
import { useId } from "react";

import type { FieldSpec } from "@/lib/form-specs";
export function Choice({
  label,
  value,
  options,
  onChange,
  id: givenId,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
  id?: string;
}) {
  const generated = useId(),
    id = givenId ?? generated;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        className="choice-trigger"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option value={o.value} key={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
export function Field({
  spec,
  value,
  error,
  onChange,
  onBlur,
  path,
  describedBy,
}: {
  spec: FieldSpec;
  value: unknown;
  error?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Validation path this input answers to; defaults to the spec key. */
  path?: string;
  /** Id of another element that describes this input, such as a source note. */
  describedBy?: string;
}) {
  const id = useId(),
    s = spec;
  if (s.options)
    return (
      <Choice
        id={id}
        label={s.label}
        options={s.options}
        value={String(value)}
        onChange={onChange}
      />
    );
  return (
    <div className={"field" + (error ? " field-error" : "")}>
      <label htmlFor={id}>
        {s.label}
        {s.optional && <span> (optional)</span>}
      </label>
      <div className="input-wrap">
        <input
          id={id}
          name={s.key}
          data-field={path ?? s.key}
          type={s.type ?? "number"}
          inputMode={s.type ? "text" : s.step === "1" ? "numeric" : "decimal"}
          value={
            value === null
              ? ""
              : typeof value === "string" || typeof value === "number"
                ? String(value)
                : ""
          }
          min={s.type ? undefined : (s.min ?? 0)}
          max={s.type ? undefined : s.max}
          step={s.type ? undefined : (s.step ?? "any")}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={
            [s.hint || error ? id + "-help" : "", describedBy ?? ""].filter(Boolean).join(" ") ||
            undefined
          }
        />
        {s.unit && (
          <span className="field-unit" aria-hidden="true">
            {s.unit}
          </span>
        )}
      </div>
      {(s.hint || error) && (
        <p id={id + "-help"} className={error ? "error-text" : "field-hint"}>
          {error ?? s.hint}
        </p>
      )}
    </div>
  );
}
