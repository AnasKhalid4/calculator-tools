"use client";
import { useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
const hydrationSubscribe = () => () => {};
const currentDay = () => new Date().toISOString().slice(0, 10);
import { z } from "zod";
import snapshot from "@/data/eia-residential-electricity-rates.json";
import { Field, Choice } from "./field";
import type { ApplianceInput } from "@/lib/validation/schemas";
import type { FieldsProps } from "@/lib/calculator-module";
import type { FieldSpec } from "@/lib/form-specs";
import { eiaPeriodLabel } from "@/lib/eia-period";
const snapshotSchema = z.object({
  source: z.string(),
  sourceUrl: z.url(),
  sourcePeriod: z.string(),
  lastUpdated: z.string(),
  retrievedAt: z.string(),
  rates: z.array(
    z.object({ state: z.string(), code: z.string(), value: z.number().nonnegative() }),
  ),
});
export function EnergyFields({ raw, update, errors, blur }: FieldsProps) {
  const today = useSyncExternalStore(hydrationSubscribe, currentDay, () => snapshot.retrievedAt);
  const { data: rates = snapshot, isError } = useQuery({
    queryKey: ["eia-rates"],
    queryFn: async () => {
      const response = await fetch("/reference/eia-residential-electricity-rates.json");
      if (!response.ok) throw new Error("Reference snapshot unavailable");
      return snapshotSchema.parse(await response.json());
    },
  });
  const appliances = raw.appliances as ApplianceInput[];
  const fromState = raw.rateSource === "state";
  // One choice covers both schema fields: whose price it is, and which state's.
  function choosePrice(value: string) {
    if (value === "bill") {
      update("rateSource", "bill");
      return;
    }
    update("rateSource", "state");
    update("state", value);
    const found = rates.rates.find((s) => s.code === value);
    if (found) update("rate", found.value);
  }
  function setAppliance(index: number, key: string, value: string) {
    update(
      "appliances",
      appliances.map((a, i) =>
        i === index
          ? {
              ...a,
              [key]: ["id", "name", "mode", "schedule"].includes(key)
                ? value
                : value === ""
                  ? ""
                  : Number(value),
            }
          : a,
      ),
    );
  }
  return (
    <>
      <div className="field-grid">
        <Choice
          label="Electricity price from"
          value={fromState ? String(raw.state) : "bill"}
          onChange={choosePrice}
          options={[
            { value: "bill", label: "My own bill" },
            ...rates.rates.map((s) => ({
              value: s.code,
              label: s.code === "US" ? "U.S. average" : s.state,
            })),
          ]}
        />
        <Field
          spec={{ key: "rate", label: "Electricity rate", unit: "¢ / kWh", max: 1000 }}
          value={raw.rate}
          error={errors.rate}
          describedBy="energy-rate-note"
          onChange={(v) => {
            update("rate", v);
            update("rateSource", "bill");
          }}
          onBlur={() => blur("rate")}
        />
      </div>
      <p className="source-note" id="energy-rate-note">
        {fromState ? (
          <>
            EIA average for homes, {eiaPeriodLabel}.{" "}
            {rates.rates.find((s) => s.code === raw.state)?.value !== Number(raw.rate) &&
              "Your saved rate differs; pick the state again to update it. "}
            Your utility’s price can differ.{" "}
            <a href={rates.sourceUrl} target="_blank" rel="noreferrer">
              Source ↗
            </a>
          </>
        ) : (
          "For $0.20 per kWh, type 20. Leave out fixed monthly charges."
        )}
      </p>
      {isError && (
        <p className="notice">
          The newest state prices couldn’t load, so the ones saved with this page are shown. You can
          also type the rate from your bill.
        </p>
      )}
      {new Date(today).getTime() - new Date(rates.lastUpdated).getTime() > 120 * 86400000 && (
        <p className="notice">
          These state prices are more than 120 days old. The rate on your bill is a better choice.
        </p>
      )}
      {appliances.map((a, index) => {
        const path = (key: string) => `appliances.${index}.${key}`;
        const input = (key: keyof ApplianceInput, spec: Omit<FieldSpec, "key">) => (
          <Field
            spec={{ key, ...spec }}
            value={a[key]}
            path={path(key)}
            error={errors[path(key)]}
            onChange={(v) => setAppliance(index, key, v)}
            onBlur={() => blur(path(key))}
          />
        );
        return (
          <fieldset className="appliance-entry" key={a.id}>
            <legend>{appliances.length > 1 ? `Appliance ${index + 1}` : "Your appliance"}</legend>
            {appliances.length > 1 && (
              <button
                type="button"
                className="plain-button"
                onClick={() =>
                  update(
                    "appliances",
                    appliances.filter((_, i) => i !== index),
                  )
                }
              >
                Remove appliance {index + 1}
              </button>
            )}
            <div className="field-grid">
              <Choice
                label="What you know"
                value={a.mode}
                onChange={(v) => setAppliance(index, "mode", v)}
                options={[
                  { value: "watts", label: "Watts and hours" },
                  { value: "annual", label: "kWh a year, from a label" },
                ]}
              />
              {a.mode === "watts" ? (
                <>
                  {input("watts", { label: "Power consumption", unit: "watts", max: 100000 })}
                  {input("hours", { label: "Hours used per day", unit: "hours", max: 24 })}
                  <Choice
                    label="Days counted"
                    value={a.schedule}
                    onChange={(v) => setAppliance(index, "schedule", v)}
                    options={[
                      { value: "monthly", label: "Days per month" },
                      { value: "weekly", label: "Days per week" },
                    ]}
                  />
                  {a.schedule === "monthly"
                    ? input("days", { label: "Days used per month", unit: "days", max: 31 })
                    : input("daysWeek", { label: "Days used per week", unit: "days", max: 7 })}
                </>
              ) : (
                input("annualKwh", {
                  label: "Annual electricity from label",
                  unit: "kWh / year",
                  hint: "The kWh on the EnergyGuide label, not its dollar cost.",
                })
              )}
              {input("quantity", {
                label: "How many you have",
                unit: "units",
                min: 1,
                max: 1000,
                step: "1",
              })}
              {input("name", { label: "Appliance name", type: "text" })}
            </div>
          </fieldset>
        );
      })}
      <button
        type="button"
        className="button secondary add-appliance"
        disabled={appliances.length >= 20}
        onClick={() =>
          update("appliances", [
            ...appliances,
            {
              id: crypto.randomUUID(),
              name: "New appliance",
              mode: "watts",
              watts: 0,
              hours: 0,
              days: 30,
              daysWeek: 7,
              schedule: "monthly",
              annualKwh: 0,
              quantity: 1,
            },
          ])
        }
      >
        + Add another appliance
      </button>
    </>
  );
}

export function EnergyMoreFields({ raw, update, errors, blur }: FieldsProps) {
  return (
    <details className="form-details">
      <summary>Compare an alternative (optional)</summary>
      <p className="group-description">
        Compare your first appliance with another model, using yearly kWh and the same rate. To
        compare whole homes, save two scenarios.
      </p>
      <Field
        spec={{
          key: "alternativeAnnualKwh",
          label: "Alternative appliance annual electricity",
          unit: "kWh / year",
          optional: true,
          hint: "Leave blank to skip.",
        }}
        onBlur={() => blur("alternativeAnnualKwh")}
        value={raw.alternativeAnnualKwh}
        onChange={(v) => update("alternativeAnnualKwh", v)}
        error={errors.alternativeAnnualKwh}
      />
    </details>
  );
}
