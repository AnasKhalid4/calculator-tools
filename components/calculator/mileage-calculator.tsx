"use client";
// The mileage reimbursement calculator. Its engine and IRS rates load only on its own page: the
// shared Calculator receives them here instead of importing them.
import { Calculator, FieldGrid, FormGroups } from "./calculator";
import type { CalculatorModule, FieldsProps } from "@/lib/calculator-module";
import { mileageSchema } from "@/lib/validation/mileage-schema";
import {
  irsPeriods,
  irsRate,
  irsUrl,
  mileageFieldLabel,
  mileageForm,
  mileageQualityGroups,
  mileageResult,
  mileageToolDefault,
  normalizeMileage,
  perMile,
  periodName,
} from "@/lib/mileage-tool";

function MileageFields(props: FieldsProps) {
  const { raw, update } = props;
  const period = irsPeriods.some((p) => p.id === raw.period)
    ? String(raw.period)
    : irsPeriods[0].id;
  const change = (key: string, value: unknown) => {
    update(key, value);
    // The box shows the IRS rate for the dates until someone types a rate of their own.
    if (key === "period" && raw.rateSource === "irs") update("rate", irsRate(String(value)));
    if (key === "rateSource" && value === "irs") update("rate", irsRate(period));
    if (key === "rate") update("rateSource", "own");
  };
  return (
    <>
      <FieldGrid {...props} update={change} fields={mileageForm.main} />
      <p className="source-note">
        IRS business rate for {periodName(period)}: {perMile(irsRate(period))} a mile.{" "}
        <a href={irsUrl(period)} target="_blank" rel="noreferrer">
          Source ↗
        </a>
      </p>
    </>
  );
}
const MileageMoreFields = (props: FieldsProps) => (
  <FormGroups {...props} groups={mileageForm.more} />
);

const mileageModule: CalculatorModule = {
  defaults: mileageToolDefault,
  schema: mileageSchema,
  result: mileageResult,
  normalize: normalizeMileage,
  fieldLabel: mileageFieldLabel,
  qualityGroups: mileageQualityGroups,
  Fields: MileageFields,
  MoreFields: MileageMoreFields,
  // The gas price changes weekly, so only the car's MPG is remembered.
  preferenceKeys: ["mpg"],
  preferenceLabel: "Save my car’s MPG on this device when I calculate.",
  preferenceHint: "Your miles, rate and results are saved only when you save a scenario.",
  scenarioExample: "For example: October client visits.",
  headlineDigits: 2,
};

export function MileageCalculator() {
  return <Calculator id="mileage" module={mileageModule} />;
}
