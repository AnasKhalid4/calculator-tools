# Source registry and update policy

Sources were checked September 5, 2026. `lib/content.ts` is the public source registry; `data/eia-residential-electricity-rates.json` holds dated numeric reference data. Competitor research in `research.md` supports product and search-intent decisions, not authoritative financial defaults.

| Organization and document                                                                                                                                                                                                        | Used by                                                 | Publication or data period                                            | Why it is used                                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [EIA, Electric Power Monthly Table 5.6.A](https://www.eia.gov/electricity/monthly/) and [source workbook](https://www.eia.gov/electricity/monthly/xls/table_5_06_a.xlsx)                                                         | Electricity state/national references                   | June 2026 data; released August 26, 2026; retrieved September 5, 2026 | Residential cents/kWh for 50 states, D.C., and U.S. total. Preliminary monthly averages, not tariffs or forecasts.                                  |
| [EIA, Measuring electricity](https://www.eia.gov/energyexplained/electricity/measuring-electricity.php)                                                                                                                          | Electricity methodology                                 | Undated reference; checked September 5, 2026                          | Explains power versus energy and kW/kWh units.                                                                                                      |
| [FTC, How to use the EnergyGuide label](https://consumer.ftc.gov/articles/how-use-energyguide-label-shop-home-appliances)                                                                                                        | Electricity annual-label mode                           | August 2022; checked September 5, 2026                                | Supports using label annual kWh and applying the user's rate; printed dollar costs depend on reference assumptions.                                 |
| [HUD USER, Worst Case Housing Needs definitions](https://www.huduser.gov/portal/worstcase.html)                                                                                                                                  | Rent benchmark context                                  | Undated definitions; checked September 5, 2026                        | Housing-cost burden includes gross rent with utilities. A consumer benchmark is not a legal rent maximum or landlord approval.                      |
| [AAA, Your Driving Costs 2025 fact sheet](https://newsroom.aaa.com/asset/2025-your-driving-cost-fact-sheet/) and [PDF](https://newsroom.aaa.com/wp-content/uploads/2025/09/UPDATE-AAA-Fact-Sheet-Your-Driving-Cost-9.2025-1.pdf) | Car cost categories and optional commute wear reference | September 16, 2025; checked September 5, 2026                         | Separates ownership categories. The maintenance/repair/tires reference is 11.04 cents/mile for modeled new vehicles over five years / 75,000 miles. |
| [IRS, Standard mileage rates](https://www.irs.gov/tax-professionals/standard-mileage-rates)                                                                                                                                      | Commute limitations                                     | Live reference; checked September 5, 2026                             | Explains why a tax mileage rate is not a measurement of personal commuting expense. No IRS numeric rate is used as a calculator default.            |

## Numeric provenance

- **18.34 cents/kWh** is the checked EIA U.S. residential average for June 2026. California is 34.74 and Texas is 15.94 cents/kWh. The snapshot contains 52 unique codes, including DC and US, and excludes territories.
- **18.44 cents/kWh** is an editable example from the supplied product brief. It remains in calculation fixtures and starting example copy; it must never be labeled the current EIA average.
- **$0.117/mile** is the AAA 2026 maintenance, repair, and tire reference. Its vehicle population and time/mileage assumptions differ from many users' cars. It is not a full ownership rate.
- **$0.10/mile** is the illustrative commute wear input. **$3.50/gallon**, **48 work weeks**, car/resale costs, income, rent, and appliance usage examples are not live market averages or surveyed household norms.
- **30%** is the total-housing comparison benchmark. **25%** is an editorial comparison point. Neither guarantees that a rent is affordable for a particular household.
- The input-quality values 25, 65, and 100, the 120-day freshness threshold, and the 365.2425-day weekly annualization convention are disclosed modeling/editorial choices, not claims drawn from an external dataset.

## Electricity snapshot maintenance

The bundled file records `source`, `sourceUrl`, `downloadUrl`, `sourcePeriod`, `lastUpdated`, `retrievedAt`, `sector`, `unit`, limitations, and each state code/value/unit. `lastUpdated` records the source release date; `retrievedAt` records the actual retrieval. Do not conflate either with a page build date.

`npm run update:electricity` refreshes the snapshot from EIA's public pages. It checks all 52 rows, the
month and the units before writing, and leaves the last good files alone if anything is missing.

After updating, review both the data import and public reference copy, displayed source period, source-registry copy, and relevant tests. EIA averages are historical and may be preliminary or revised. An age over 120 days since release is flagged as stale under this site's maintenance policy. Continue allowing a manually entered bill rate when the reference request fails or becomes stale.

The public snapshot is requested from this site; users do not send appliance details to EIA. Fixed bill charges, demand charges, time-of-use schedules, tiers, taxes, and exact local tariff treatment remain outside this single-rate model.

## Editorial changes

When a source changes, verify the original publisher, distinguish publication date from reference period, and record the retrieval/review date. Follow links after moving a reference and remove broken URLs only after finding a supporting replacement. The brief's old DOE energy-use URL did not resolve during research; this implementation uses the supporting EIA and FTC references above.

For a numeric revision, retain a reproducible source artifact or retrieval notes, review the diff, update relevant tests, and explain any material change in the Corrections Policy log. Do not silently replace a historical worked-example rate with a current benchmark: fixtures should stay stable unless their purpose changes explicitly.

The full formula derivations and independent vectors are documented in `calculation-spec.md` and `tests/independent-vectors.json`. A source citation supports its described assumption, not a guarantee that the complete calculator is appropriate to every user's circumstances.
