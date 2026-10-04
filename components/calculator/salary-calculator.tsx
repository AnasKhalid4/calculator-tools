"use client";
// The salary ↔ hourly calculator. Its engine and defaults load only on its own page: the shared
// Calculator receives them here instead of importing them.
import { Calculator, FormGroups } from "./calculator";
import type { CalculatorModule, FieldsProps } from "@/lib/calculator-module";
import { paySchema } from "@/lib/validation/pay-schema";
import {
  normalizePay,
  payFieldLabel,
  payGroups,
  payQualityGroups,
  payResult,
  payToolDefault,
  fixedPayWeeksHint,
} from "@/lib/salary-tool";

function PayFields(props: FieldsProps) {
  // Overtime applies to hourly pay only, so the choice shows only for pay per hour.
  const hidden = (key: string) => key === "overtime" && props.raw.period !== "hour";
  // A salary or a fixed paycheck pays the same whatever the paid weeks, so its hint says so.
  const fixed = !["hour", "week"].includes(String(props.raw.period));
  const hours = fixed
    ? {
        ...payGroups.hours,
        fields: payGroups.hours.fields.map((f) =>
          f.key === "weeks" ? { ...f, hint: fixedPayWeeksHint } : f,
        ),
      }
    : payGroups.hours;
  return <FormGroups {...props} groups={[payGroups.pay, hours, payGroups.real]} hidden={hidden} />;
}

const payModule: CalculatorModule = {
  defaults: payToolDefault,
  schema: paySchema,
  result: payResult,
  normalize: normalizePay,
  fieldLabel: payFieldLabel,
  qualityGroups: payQualityGroups,
  Fields: PayFields,
  preferenceKeys: ["hours", "weeks"],
  preferenceLabel: "Save my usual weekly hours and paid weeks on this device when I calculate.",
  preferenceHint: "Your pay and full results are saved only when you explicitly save a scenario.",
  scenarioExample: "For example: Offer A, salaried, 45 hours.",
  headlineDigits: 2,
};

export function SalaryCalculator() {
  return <Calculator id="salary" module={payModule} />;
}
