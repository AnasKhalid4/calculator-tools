import {
  rankedStates,
  rateComparison,
  compareElectricityRates,
} from "@/lib/electricity-rate-comparison";

const money = (n: number) => `${n < 0 ? "−" : "+"}$${Math.abs(n).toFixed(2)}`;
export function ElectricityRateTable() {
  return (
    <>
      <p>
        Compare every state below. The last column holds monthly consumption at an illustrative
        1,000 kWh, so differences reflect price alone. A minus sign means a decrease.
      </p>
      <details className="rate-all-states">
        <summary>View all 50 states, ranked by percentage change</summary>
        <p className="small">
          On a narrow screen, scroll the table sideways. Keyboard users can focus the table and use
          the arrow keys.
        </p>
        <section
          className="guide-table-scroll"
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Enables keyboard scrolling of the wide comparison table.
          tabIndex={0}
          aria-label="All 50 state electricity price changes"
        >
          <table className="guide-example-table rate-state-table">
            <caption>June 2025 to June 2026 · residential · EIA Table 5.6.A</caption>
            <thead>
              <tr>
                <th scope="col">State / rank</th>
                <th scope="col">2025 ¢/kWh</th>
                <th scope="col">2026 ¢/kWh</th>
                <th scope="col">Change</th>
                <th scope="col">Monthly change at 1,000 kWh</th>
              </tr>
            </thead>
            <tbody>
              {rankedStates.map((r, i) => (
                <tr key={r.state}>
                  <th scope="row">
                    {i + 1}. {r.state}
                  </th>
                  <td>{r.previous.toFixed(2)}</td>
                  <td>{r.current.toFixed(2)}</td>
                  <td>
                    {r.percent > 0 ? "+" : ""}
                    {r.percent.toFixed(1)}%
                  </td>
                  <td>{money(compareElectricityRates(1000, r.previous, r.current).change)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </details>
      <p className="small">
        D.C. is outside the 50-state ranking: 22.70 → 24.39¢/kWh, +7.4%; +$16.90 at 1,000 kWh. U.S.
        benchmark: 17.47 → 18.34¢/kWh, +5.0%; +$8.70 at 1,000 kWh.
      </p>
      <p>
        <a href="/reference/electricity-rate-comparison-june-2026.csv" download>
          Download the dated comparison (CSV)
        </a>{" "}
        · <a href={rateComparison.sourceUrl}>Open the original EIA table</a>
      </p>
    </>
  );
}

export function ElectricityRateCover() {
  return (
    <figure className="rate-cover">
      <figcaption>
        Largest residential price increases
        <br />
        <span>June 2026 versus June 2025</span>
      </figcaption>
      <ol>
        {rankedStates.slice(0, 5).map((r) => (
          <li key={r.state}>
            <span>{r.state}</span>
            <span
              className="rate-cover-bar"
              style={{ width: `${(r.percent / 28.7109375) * 100}%` }}
            />
            <strong>+{r.percent.toFixed(1)}%</strong>
          </li>
        ))}
      </ol>
      <p className="small">Derived from EIA Table 5.6.A · August 26, 2026 release</p>
    </figure>
  );
}
