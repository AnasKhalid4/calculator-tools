"use client";
import { Calculator, FieldGrid } from "./calculator";
import type { CalculatorModule } from "@/lib/calculator-module";
import { splitSchema, people } from "@/lib/validation/split-schema";
import {
  splitDefault,
  normalizeSplit,
  personFields,
  sharedFields,
  splitResult,
} from "@/lib/split-tool";

const labels = [...sharedFields, ...people.flatMap(personFields)];
const splitModule: CalculatorModule = {
  defaults: splitDefault,
  schema: splitSchema,
  result: splitResult,
  normalize: normalizeSplit,
  fieldLabel: (path) => labels.find((f) => f.key === path[0])?.label ?? "Amount",
  qualityGroups: ["Rent and bills", "Room sizes", "Monthly take-home pay", "Personal charges"],
  preferenceKeys: ["utilities"],
  preferenceLabel: "Remember shared monthly bills on this device",
  preferenceHint:
    "Only save a scenario on a private device. It includes entered pay and room sizes.",
  scenarioExample: "Apartment with parking",
  headlineDigits: 2,
  Fields(props) {
    return (
      <>
        <FieldGrid {...props} fields={sharedFields} />
        <p className="group-description">
          Replace the examples, including A’s parking. Clear a room size or pay field to skip that
          comparison. If two people share a room, divide its area between them first.
        </p>
        {people.slice(0, Number(props.raw.count)).map((id) => (
          <fieldset key={id} style={{ minWidth: 0 }}>
            <legend className="eyebrow" style={{ marginBottom: 12 }}>Roommate {id}</legend>
            <FieldGrid {...props} fields={personFields(id)} />
          </fieldset>
        ))}
      </>
    );
  },
};
export function SplitCalculator() {
  return <Calculator id="split" module={splitModule} />;
}
