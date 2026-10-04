"use client";
// The trip gas cost calculator. Its engine, defaults and EIA snapshot load only on its own page:
// the shared Calculator receives them here instead of importing them.
import { Calculator, FormGroups } from "./calculator";
import { Choice, Field } from "./field";
import type { CalculatorModule, FieldsProps } from "@/lib/calculator-module";
import { tripSchema } from "@/lib/validation/trip-schema";
import {
  areaLabel,
  areaName,
  gasArea,
  gasRegionMapUrl,
  regionStates,
  gasReleased,
  gasSnapshot,
  gasWeek,
  normalizeTrip,
  perGallon,
  tripFieldLabel,
  tripGroups,
  tripQualityGroups,
  tripResult,
  tripToolDefault,
} from "@/lib/trip-tool";

const priceOptions = [
  ...gasSnapshot.prices.map((a) => ({
    value: a.id,
    label: `${areaLabel(a)}: ${perGallon(a.value)}`,
  })),
  { value: "own", label: "I’ll enter my own price" },
];

function TripFields(props: FieldsProps) {
  const { raw, update, errors, blur } = props;
  const area = gasArea(raw.priceArea);
  // A price that no longer matches the chosen area's average is the visitor's own.
  const shown = area && area.value === Number(raw.gas) ? area.id : "own";
  return (
    <>
      <FormGroups {...props} groups={[tripGroups.drive]} />
      <section className="form-group">
        <h2>Gas price</h2>
        <p className="group-description">
          The calculator opens on EIA’s U.S. average for the week of {gasWeek}. Choose one of EIA’s
          regional averages, or one of the nine states and ten cities it reports, or type the price
          you expect to pay.
        </p>
        <div className="field-grid">
          <Choice
            label="Price source"
            value={shown}
            options={priceOptions}
            onChange={(v) => {
              update("priceArea", v);
              const chosen = gasArea(v);
              if (chosen) update("gas", chosen.value);
            }}
          />
          <Field
            spec={{
              key: "gas",
              label: "Gas price per gallon",
              unit: "$ / gal",
              max: 100,
              hint: "EIA’s averages are for regular gasoline. If your car takes premium or diesel, type that price.",
            }}
            describedBy="trip-gas-source"
            value={raw.gas}
            error={errors.gas}
            onChange={(v) => {
              update("gas", v);
              update("priceArea", "own");
            }}
            onBlur={() => blur("gas")}
          />
        </div>
        <p className="source-note" id="trip-gas-source">
          {area && regionStates[area.id] && (
            <>
              EIA’s {areaName(area)} region covers {regionStates[area.id]}.{" "}
            </>
          )}
          EIA regular gasoline, weekly retail average for the week of {gasWeek} (released{" "}
          {gasReleased}), all taxes included. An area average, not a station price. State not
          listed? Use your region;{" "}
          <a href={gasRegionMapUrl} target="_blank" rel="noreferrer">
            see EIA’s map of states in each region ↗
          </a>
          .{" "}
          <a href={gasSnapshot.sourceUrl} target="_blank" rel="noreferrer">
            View source ↗
          </a>
        </p>
      </section>
      <FormGroups {...props} groups={[tripGroups.payers]} />
    </>
  );
}

const tripModule: CalculatorModule = {
  defaults: tripToolDefault,
  schema: tripSchema,
  result: tripResult,
  normalize: normalizeTrip,
  fieldLabel: tripFieldLabel,
  qualityGroups: tripQualityGroups,
  Fields: TripFields,
  // The gas price changes weekly, so only the car's MPG is remembered.
  preferenceKeys: ["mpg"],
  preferenceLabel: "Save my car’s MPG on this device when I calculate.",
  preferenceHint:
    "Miles, people and full results are saved only when you explicitly save a scenario.",
  scenarioExample: "For example: Weekend trip, 3 people.",
  headlineDigits: 2,
};

export function TripCalculator() {
  return <Calculator id="trip" module={tripModule} />;
}
