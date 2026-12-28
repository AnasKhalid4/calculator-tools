import type { ReactNode } from "react";
import type { ZodType } from "zod";
import type { ResultView } from "./results";
// What the shared calculator needs from a tool. The four original tools build theirs from the
// shared maps in components/calculator/calculator.tsx; tools added from week 01 on pass their own
// from a small client wrapper, so their engine loads only on their own page.
export type RawInput = Record<string, unknown>;
export type FieldsProps = {
  raw: RawInput;
  update: (key: string, value: unknown) => void;
  errors: Record<string, string>;
  blur: (key: string) => void;
};
export type CalculatorModule = {
  defaults: unknown;
  schema: ZodType;
  result: (input: unknown) => ResultView;
  normalize: (raw: RawInput) => Record<string, unknown>;
  fieldLabel: (path: PropertyKey[]) => string;
  qualityGroups: string[];
  /** The few inputs that matter most, shown first. On a phone the result follows them. */
  Fields: (props: FieldsProps) => ReactNode;
  /** Every other input, shown after the result on a phone. */
  MoreFields?: (props: FieldsProps) => ReactNode;
  /** Inputs "Remember useful preferences" may store on this device. */
  preferenceKeys?: string[];
  /** Decimals for the headline amount (default 0). */
  headlineDigits?: number;
  /** "Remember useful preferences" checkbox text. */
  preferenceLabel?: string;
  /** Note under that checkbox. */
  preferenceHint?: string;
  /** Example under the "Scenario name" field. */
  scenarioExample?: string;
};
