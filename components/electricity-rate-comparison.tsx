"use client";

import { useState } from "react";
import { compareElectricityRates, rateComparison } from "@/lib/electricity-rate-comparison";

const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const choices = [...rateComparison.rows].sort((a, b) => a.state.localeCompare(b.state));

export function ElectricityRateComparison() {
  const [selected, setSelected] = useState("U.S. benchmark");
  const [usage, setUsage] = useState("1000");
  const [previous, setPrevious] = useState("17.47");
  const [current, setCurrent] = useState("18.34");
  const [result, setResult] = useState<ReturnType<typeof compareElectricityRates> | null>(null);
  const [error, setError] = useState("");
  function clear() {
    setResult(null);
    setError("");
  }
  return (
    <div className="rate-comparison-panel">
      <p className="small" id="rate-comparison-help">
        Start with a dated benchmark or enter the consumption-dependent rates from your bills. The
        initial 1,000 kWh is an example. Inputs stay in this page and are not sent to a server.
      </p>
      <form
        aria-label="Compare electricity rates"
        aria-describedby="rate-comparison-help"
        onSubmit={(e) => {
          e.preventDefault();
          if (
            [usage, previous, current].some((v) => v.trim() === "" || !Number.isFinite(Number(v)))
          ) {
            setError("Enter usage and both rates before comparing.");
            setResult(null);
            return;
          }
          try {
            setResult(compareElectricityRates(Number(usage), Number(previous), Number(current)));
            setError("");
          } catch {
            setResult(null);
            setError("Use 0–1,000,000 kWh and rates between 0 and 1,000 cents/kWh.");
          }
        }}
      >
        <label className="rate-field">
          Rate source
          <select
            value={selected}
            onChange={(e) => {
              const state = e.target.value;
              setSelected(state);
              clear();
              const row = choices.find((r) => r.state === state);
              if (row) {
                setPrevious(String(row.previous));
                setCurrent(String(row.current));
              }
            }}
          >
            <option value="custom">My bill rates</option>
            {choices.map((r) => (
              <option key={r.state} value={r.state}>
                {r.state} — June benchmarks
              </option>
            ))}
          </select>
        </label>
        <div className="rate-input-grid">
          <label className="rate-field">
            Monthly electricity use (kWh)
            <input
              type="number"
              inputMode="decimal"
              min="0"
              max="1000000"
              step="any"
              required
              value={usage}
              onChange={(e) => {
                setUsage(e.target.value);
                clear();
              }}
            />
          </label>
          <label className="rate-field">
            Earlier rate (¢/kWh)
            <input
              type="number"
              inputMode="decimal"
              min="0"
              max="1000"
              step="any"
              required
              value={previous}
              onChange={(e) => {
                setPrevious(e.target.value);
                setSelected("custom");
                clear();
              }}
            />
          </label>
          <label className="rate-field">
            Later rate (¢/kWh)
            <input
              type="number"
              inputMode="decimal"
              min="0"
              max="1000"
              step="any"
              required
              value={current}
              onChange={(e) => {
                setCurrent(e.target.value);
                setSelected("custom");
                clear();
              }}
            />
          </label>
        </div>
        <p className="small">
          {selected === "custom"
            ? "Custom rates: enter 20 for $0.20/kWh. Fixed charges stay outside this comparison."
            : `${selected}: June 2025 compared with June 2026; EIA release August 26, 2026. These averages do not identify your utility tariff.`}
        </p>
        <button className="button primary" type="submit">
          Compare at the same usage
        </button>
      </form>
      <div aria-live="polite" aria-atomic="true">
        {error && <p role="alert">{error}</p>}
        {result && (
          <div className="rate-result">
            <p className="eyebrow">
              {selected === "custom"
                ? "YOUR ENTERED RATE SCENARIO"
                : "STATE / NATIONAL BENCHMARK SCENARIO"}
            </p>
            <p className="rate-result-number">
              {money(Math.abs(result.change))}{" "}
              {result.change > 0 ? "more" : result.change < 0 ? "less" : "change"} per month
            </p>
            <p>
              At {Number(usage).toLocaleString("en-US")} kWh: {money(result.earlier)} at the earlier
              rate and {money(result.later)} at the later rate.
            </p>
            <p className="small">
              {money(Math.abs(result.annualChange))}{" "}
              {result.annualChange > 0 ? "more" : result.annualChange < 0 ? "less" : "change"} over
              12 identical months. This assumes unchanged usage and both rates held constant for the
              comparison. It excludes separately billed fixed charges and any components outside the
              entered rates.
            </p>
          </div>
        )}
      </div>
      <noscript>
        <p>
          JavaScript enables the comparison form. You can still use the tables below and calculate
          monthly change = kWh × (later cents − earlier cents) ÷ 100.
        </p>
      </noscript>
    </div>
  );
}
