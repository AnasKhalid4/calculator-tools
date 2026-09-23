"use client";
import { useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
const hydrationSubscribe = () => () => {};
const currentDay = () => new Date().toISOString().slice(0, 10);
import { z } from "zod";
import snapshot from "@/data/eia-residential-electricity-rates.json";
import { Field, Choice } from "./field";
import type { ApplianceInput } from "@/lib/validation/schemas";
export type RawInput = Record<string, unknown>;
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
export function EnergyFields({
  raw,
  update,
  errors,
  blur,
}: {
  raw: RawInput;
  update: (key: string, value: unknown) => void;
  errors: Record<string, string>;
  blur: (key: string) => void;
}) {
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
  function rateChoice(key: string, value: string) {
    update(key, value);
    if (key === "state" || value === "state") {
      const found = rates.rates.find((s) => s.code === (key === "state" ? value : raw.state));
      if (found) update("rate", found.value);
    }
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
      <section className="form-group">
        <h2>Your electricity rate</h2>
        <p className="group-description">
          Your own utility bill gives the most useful estimate. The calculator opens with the dated
          EIA U.S. residential average; choose your state or type the rate from your bill.
        </p>
        <div className="field-grid">
          <Choice
            label="Where is your rate from?"
            value={String(raw.rateSource)}
            onChange={(v) => rateChoice("rateSource", v)}
            options={[
              { value: "bill", label: "My electricity bill" },
              { value: "state", label: "State average (EIA)" },
            ]}
          />
          {raw.rateSource === "state" ? (
            <Choice
              label="State or U.S. benchmark"
              value={String(raw.state)}
              onChange={(v) => rateChoice("state", v)}
              options={rates.rates.map((s) => ({ value: s.code, label: s.state }))}
            />
          ) : null}
          <Field
            spec={{
              key: "rate",
              label: "Electricity rate",
              unit: "¢ / kWh",
              max: 1000,
              hint: "Enter cents: 15 means $0.15/kWh.",
            }}
            value={raw.rate}
            error={errors.rate}
            onChange={(v) => {
              update("rate", v);
              update("rateSource", "bill");
            }}
            onBlur={() => blur("rate")}
          />
        </div>
        {raw.rateSource === "state" && (
          <p className="source-note">
            Current EIA reference snapshot · {rates.sourcePeriod} · Released {rates.lastUpdated} ·
            Retrieved {rates.retrievedAt}.{" "}
            <a href={rates.sourceUrl} target="_blank" rel="noreferrer">
              View source ↗
            </a>
            <br />
            Current benchmark for {String(raw.state)}:{" "}
            {rates.rates.find((s) => s.code === raw.state)?.value}¢/kWh. Your entered or saved rate
            may differ. Choose the state again to use the current benchmark. An average, not your
            utility tariff.
          </p>
        )}
        {isError && (
          <p className="notice">
            The latest reference file couldn’t load. The bundled EIA snapshot is still available, or
            enter your bill rate.
          </p>
        )}
        {new Date(today).getTime() - new Date(rates.lastUpdated).getTime() > 120 * 86400000 && (
          <p className="notice">
            This reference snapshot is more than 120 days old. Prefer your current utility bill.
          </p>
        )}
      </section>
      <section className="form-group">
        <h2>Your appliances</h2>
        <p className="group-description">
          Use annual kWh for cycling appliances. All example values are editable.
        </p>
        {appliances.map((a, index) => (
          <div className="appliance-entry" key={a.id}>
            <div className="appliance-heading">
              <h3>Appliance {index + 1}</h3>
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
            </div>
            <div className="field-grid">
              <Field
                spec={{ key: "name", label: "Appliance name", type: "text" }}
                value={a.name}
                onChange={(v) => setAppliance(index, "name", v)}
                path={`appliances.${index}.name`}
                error={errors[`appliances.${index}.name`]}
                onBlur={() => blur(`appliances.${index}.name`)}
              />
              <Choice
                label={`Appliance ${index + 1}: usage model`}
                value={a.mode}
                onChange={(v) => setAppliance(index, "mode", v)}
                options={[
                  { value: "watts", label: "Wattage and hours" },
                  { value: "annual", label: "EnergyGuide / annual kWh" },
                ]}
              />
              {a.mode === "watts" ? (
                <>
                  <Field
                    spec={{ key: "watts", label: "Power consumption", unit: "W", max: 100000 }}
                    value={a.watts}
                    onChange={(v) => setAppliance(index, "watts", v)}
                    path={`appliances.${index}.watts`}
                    error={errors[`appliances.${index}.watts`]}
                    onBlur={() => blur(`appliances.${index}.watts`)}
                  />
                  <Field
                    spec={{ key: "hours", label: "Hours used per day", unit: "hours", max: 24 }}
                    value={a.hours}
                    onChange={(v) => setAppliance(index, "hours", v)}
                    path={`appliances.${index}.hours`}
                    error={errors[`appliances.${index}.hours`]}
                    onBlur={() => blur(`appliances.${index}.hours`)}
                  />
                  <Choice
                    label={`Appliance ${index + 1}: schedule`}
                    value={a.schedule}
                    onChange={(v) => setAppliance(index, "schedule", v)}
                    options={[
                      { value: "monthly", label: "Days per month" },
                      { value: "weekly", label: "Days per week" },
                    ]}
                  />
                  <Field
                    spec={
                      a.schedule === "monthly"
                        ? { key: "days", label: "Days used per month", unit: "days", max: 31 }
                        : { key: "daysWeek", label: "Days used per week", unit: "days", max: 7 }
                    }
                    onBlur={() =>
                      blur(
                        "appliances." +
                          index +
                          "." +
                          (a.schedule === "monthly" ? "days" : "daysWeek"),
                      )
                    }
                    value={a.schedule === "monthly" ? a.days : a.daysWeek}
                    onChange={(v) =>
                      setAppliance(index, a.schedule === "monthly" ? "days" : "daysWeek", v)
                    }
                    path={`appliances.${index}.${a.schedule === "monthly" ? "days" : "daysWeek"}`}
                    error={
                      errors[
                        `appliances.${index}.${a.schedule === "monthly" ? "days" : "daysWeek"}`
                      ]
                    }
                  />
                </>
              ) : (
                <Field
                  spec={{
                    key: "annualKwh",
                    label: "Annual electricity from label",
                    unit: "kWh / year",
                    hint: "Use annual kWh, not the label’s estimated dollar cost.",
                  }}
                  value={a.annualKwh}
                  onChange={(v) => setAppliance(index, "annualKwh", v)}
                  path={`appliances.${index}.annualKwh`}
                  error={errors[`appliances.${index}.annualKwh`]}
                  onBlur={() => blur(`appliances.${index}.annualKwh`)}
                />
              )}
              <Field
                spec={{
                  key: "quantity",
                  label: "Quantity of this appliance",
                  unit: "units",
                  min: 1,
                  max: 1000,
                  step: "1",
                }}
                value={a.quantity}
                onChange={(v) => setAppliance(index, "quantity", v)}
                path={`appliances.${index}.quantity`}
                error={errors[`appliances.${index}.quantity`]}
                onBlur={() => blur(`appliances.${index}.quantity`)}
              />
            </div>
          </div>
        ))}
        <button
          type="button"
          className="button secondary"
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
      </section>
      <details className="form-details">
        <summary>Compare an alternative (optional)</summary>
        <p className="group-description">
          Compare the first appliance with an alternative using annual kWh. The quantity and rate
          stay the same. To compare whole households, save two scenarios.
        </p>
        <Field
          spec={{
            key: "alternativeAnnualKwh",
            label: "Alternative appliance annual electricity",
            unit: "kWh / year",
            optional: true,
            hint: "Leave blank to skip; use 0 to model no energy use.",
          }}
          onBlur={() => blur("alternativeAnnualKwh")}
          value={raw.alternativeAnnualKwh}
          onChange={(v) => update("alternativeAnnualKwh", v)}
          error={errors.alternativeAnnualKwh}
        />
      </details>
    </>
  );
}
