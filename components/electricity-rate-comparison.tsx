"use client";

import { useState } from "react";
import { compareElectricityRates, rateComparison } from "@/lib/electricity-rate-comparison";

const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const choices = rateComparison.rows;
const start = choices[0];

export function ElectricityRateComparison() {
  const [selected, setSelected] = useState(start.state);
  const [usage, setUsage] = useState("1000");
  const [previous, setPrevious] = useState(String(start.previous));
  const [current, setCurrent] = useState(String(start.current));
  const [result, setResult] = useState<ReturnType<typeof compareElectricityRates> | null>(null);
  const [error, setError] = useState("");
  function clear() {
    setResult(null);
    setError("");
  }
  return (
    <div className="rate-comparison-panel">
      <p className="small" id="rate-comparison-help">
        Pick a state, or type the price per kWh from two of your bills. The 1,000 kWh is an example.
        Nothing you type leaves this page.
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
          State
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
            <option value="custom">My own bills</option>
            {choices.map((r) => (
              <option key={r.state} value={r.state}>
                {r.state}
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
            Earlier price (¢ per kWh)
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
            Later price (¢ per kWh)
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
            ? "For $0.20 per kWh, type 20. Leave fixed monthly charges out."
            : `${selected}: average home prices for ${rateComparison.earlier} and ${rateComparison.later}, from EIA. Your utility may charge more or less.`}
        </p>
        <button className="button primary" type="submit">
          Compare the two prices
        </button>
      </form>
      <div aria-live="polite" aria-atomic="true">
        {error && <p role="alert">{error}</p>}
        {result && (
          <div className="rate-result">
            <p className="eyebrow">
              {selected === "custom" ? "YOUR TWO PRICES" : selected.toUpperCase()}
            </p>
            <p className="rate-result-number">
              {money(Math.abs(result.change))}{" "}
              {result.change > 0 ? "more" : result.change < 0 ? "less" : "change"} per month
            </p>
            <p>
              For {Number(usage).toLocaleString("en-US")} kWh: {money(result.earlier)} at the
              earlier price and {money(result.later)} at the later one.
            </p>
            <p className="small">
              {money(Math.abs(result.annualChange))}{" "}
              {result.annualChange > 0 ? "more" : result.annualChange < 0 ? "less" : "change"} over
              a year of the same use. Fixed monthly charges aren’t included.
            </p>
          </div>
        )}
      </div>
      <noscript>
        <p>
          This form needs JavaScript. By hand: kWh × (later cents − earlier cents) ÷ 100 = the
          change in dollars.
        </p>
      </noscript>
    </div>
  );
}
