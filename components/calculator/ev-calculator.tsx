"use client";
// The EV charging cost calculator. Its engine and price snapshots load only on its own page: the
// shared Calculator receives them here instead of importing them.
import { Calculator, FieldGrid, FormGroups } from "./calculator";
import { Choice, Field } from "./field";
import type { CalculatorModule, FieldsProps } from "@/lib/calculator-module";
import { evSchema } from "@/lib/validation/ev-schema";
import {
  electricityUrl,
  evFieldLabel,
  evForm,
  evQualityGroups,
  evResult,
  evToolDefault,
  gasAreaText,
  gasFor,
  homePrice,
  homePrices,
  normalizeEv,
  placeName,
} from "@/lib/ev-tool";
import { gasSnapshot, gasWeek } from "@/lib/trip-tool";
import { eiaPeriodLabel } from "@/lib/eia-period";

const priceOptions = [
  ...homePrices.map((r) => ({
    value: r.code,
    label: `${r.code === "US" ? "U.S. average" : r.state}: ${r.value}¢`,
  })),
  { value: "own", label: "My own price" },
];

function EvFields(props: FieldsProps) {
  const { raw, update, errors, blur } = props;
  const place = String(raw.state);
  // A price that no longer matches the state's average is the visitor's own.
  const rateIsEia = raw.rateSource === "eia" && homePrice(place)?.value === Number(raw.rate);
  const gasIsEia = raw.gasSource === "eia" && gasFor(place).value === Number(raw.gas);
  return (
    <>
      <div className="field-grid">
        <Choice
          label="Electricity price from"
          value={rateIsEia ? place : "own"}
          options={priceOptions}
          onChange={(code) => {
            const chosen = homePrice(code);
            if (!chosen) return update("rateSource", "own");
            update("state", code);
            update("rateSource", "eia");
            update("rate", chosen.value);
            // The state sets the gas price too, unless the visitor typed one.
            if (gasIsEia) update("gas", gasFor(code).value);
          }}
        />
        <Field
          spec={{ key: "rate", label: "Electricity rate", unit: "¢ / kWh", max: 200 }}
          describedBy="ev-price-source"
          value={raw.rate}
          error={errors.rate}
          onChange={(v) => {
            update("rate", v);
            update("rateSource", "own");
          }}
          onBlur={() => blur("rate")}
        />
      </div>
      <FieldGrid {...props} fields={evForm.main.filter((f) => f.key !== "mpg")} />
      <div className="field-grid">
        <Field
          spec={evForm.main.find((f) => f.key === "mpg")!}
          value={raw.mpg}
          error={errors.mpg}
          onChange={(v) => update("mpg", v)}
          onBlur={() => blur("mpg")}
        />
        <Field
          spec={{ key: "gas", label: "Gas price per gallon", unit: "$ / gal", max: 100 }}
          describedBy="ev-price-source"
          value={raw.gas}
          error={errors.gas}
          onChange={(v) => {
            update("gas", v);
            update("gasSource", "own");
          }}
          onBlur={() => blur("gas")}
        />
      </div>
      <p className="source-note" id="ev-price-source">
        {rateIsEia
          ? `Electricity: EIA average for homes in ${placeName(place)}, ${eiaPeriodLabel}.`
          : "Electricity: your own price. For $0.19 per kWh, type 19."}{" "}
        {gasIsEia
          ? `Gas: EIA average for ${gasAreaText(place)}, week of ${gasWeek}.`
          : "Gas: your own price."}{" "}
        <a href={electricityUrl} target="_blank" rel="noreferrer">
          Electricity source ↗
        </a>{" "}
        ·{" "}
        <a href={gasSnapshot.sourceUrl} target="_blank" rel="noreferrer">
          Gas source ↗
        </a>
      </p>
    </>
  );
}
const EvMoreFields = (props: FieldsProps) => <FormGroups {...props} groups={evForm.more} />;

const evModule: CalculatorModule = {
  defaults: evToolDefault,
  schema: evSchema,
  result: evResult,
  normalize: normalizeEv,
  fieldLabel: evFieldLabel,
  qualityGroups: evQualityGroups,
  Fields: EvFields,
  MoreFields: EvMoreFields,
  preferenceKeys: ["rate"],
  preferenceLabel: "Save my electricity rate on this device when I calculate.",
  preferenceHint: "Your miles, car and results are saved only when you save a scenario.",
  scenarioExample: "For example: Night rate, 1,200 miles.",
  headlineDigits: 2,
};

export function EvCalculator() {
  return <Calculator id="ev" module={evModule} />;
}
