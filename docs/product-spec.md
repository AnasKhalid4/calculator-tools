# Product specification

Reviewed September 5, 2026. The PDF is the product brief; implementation decisions and verified source values below clarify its requirements. The release is a local website, with public operator configuration and deployment still to be completed.

## Product promise

Help U.S. users compare the cost of everyday decisions with transparent assumptions and useful next steps. The four calculators share an editorial interface, source explanations, local scenario storage, and a common result structure. No login or database is needed for core use.

Forms begin with a short set of visible inputs and disclose advanced fields progressively. A deliberate Calculate action commits an estimate. Editing afterward marks the result as needing an update. Invalid submission preserves the last valid result and focuses an error summary. Every result includes a headline, context, a breakdown, visible math, limitations, input-quality explanation, and a relevant next tool.

Input quality has three equally weighted source groups: examples score 25, personal estimates 65, and checked bills/quotes/measurements 100. The average is an editorial quality indicator, not a statistical confidence interval or probability of correctness.

## Calculators

| Tool                           | Main decision and output                                                                                                                          | Model boundaries                                                                                                                                                               |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Car repair vs. replace         | Compare keeping and replacing over the same 1–10-year period; show signed repair advantage, monthly equivalent, costs, financing, and sensitivity | Constant annual running costs; ending values explicitly subtracted; no inflation/discounting; current car has no outstanding principal; mechanical safety is outside the model |
| Rent affordability and move-in | Compare a total-housing benchmark and optional actual take-home cash flow; itemize cash due before move-in                                        | 30% is a benchmark, not qualification or a legal limit; no tax estimate; deposits remain distinct from fees; credits cannot create negative cash due                           |
| Appliance electricity          | Convert power and schedule or annual-label kWh to household energy cost; rank appliances and compare an alternative                               | Up to 20 appliances; one modeled variable rate; no fixed charges, tiers, taxes or time-of-use tariff; alternatives exclude purchase cost                                       |
| Commute and RTO                | Compare direct annual cost and time separately, 1–5-day schedules, zero-day remote work, transit, and an offer                                    | Wear is an allowance; no fixed car ownership costs; benefit is a capped annual driving reimbursement; offer changes days on the same route                                     |

### Car

Keep cost is repair plus known near-term repairs plus annual maintenance, insurance and fuel over the horizon, plus other keep-side financing charges, less ending vehicle value. Replacement cost is purchase and acquisition fees plus loan interest through the horizon, less gross current-car sale value, plus running costs, less replacement ending value. Purchase principal is counted once. Down payment changes financed principal, not acquisition cost. A loan is fixed APR with monthly amortization and no extra payments.

The starting example yields keep cost $13,640, replacement cost $17,237.50 and a $3,597.50 repair advantage over three years. A shorter expected usable life triggers a limitation because additional transportation is not modeled. Repair/value and payment-equivalent ratios are context, never automatic verdicts. Gross sale value must not be reduced by an old principal payoff; existing debt requires a fuller model.

### Rent

Annual, monthly, and hourly income are supported. Gross-based rent-only room subtracts tenant-paid utilities, renters insurance, parking, and other entered housing expenses from the selected total-housing benchmark. Optional take-home pay enables a separate cash-flow ceiling after debt, essentials, savings, and non-rent housing. Blank take-home differs from entered zero. Shortfalls are preserved.

Move-in cash totals rent due, deposits, fees, last month's rent, first pet rent, setup/moving, and other amounts, less applicable credits. Excess credits produce $0 due and a separate unused-credit value. Actual-calendar proration includes move-in day through month-end. The 30-day convention includes move-in day through day 30, treating day 31 as day 30; users can choose a custom rent amount for another lease convention.

The default quick form has $1,800 full rent and $1,800 security, giving $3,600 move-in cash. The separate PDF golden fixture uses $900 custom rent, $1,800 security, $1,800 last month, $50 application, $200 administration, $300 pet deposit, $150 utilities, and $500 moving: $5,700. Do not confuse a regression fixture with every starting form value.

### Electricity

Monthly wattage mode uses watts / 1,000 × hours/day × days/month × quantity, then repeats that schedule 12 times. Weekly mode annualizes using days/week × 365.2425 / 7. Annual-label mode multiplies each appliance's label kWh by quantity. Rate input is explicitly cents/kWh and is divided by 100 for dollars.

The heater example gives 225 kWh/month and $41.49/month at 18.44 cents/kWh. Annual-label usage of 550 kWh gives $101.42/year at that example rate. EIA reference selection uses the checked snapshot, including a U.S. June 2026 average of 18.34 cents/kWh. Household totals sum unrounded values and rank by cost. Alternative comparison applies to the first appliance and respects its quantity. A current utility bill or measured usage is usually more relevant than a state average or nameplate assumption.

### Commute

Annual office days are weekly office days × working weeks. Distance and travel minutes are one-way inputs doubled once. Direct cost combines fuel, daily parking, round-trip daily tolls, and per-mile wear, minus an annual driving benefit capped at modeled expenses. The same stated benefit is used in each schedule comparison; unused benefit is not income. Time is shown separately, with an optional user-assigned hourly value.

The three-day example is $2,952/year, $246/month, and 168 travel hours. With a $30/hour personal value, combined impact is $7,992. Five days produces $4,920 and 280 hours. Zero office days produces zero modeled trip cost and time. Transit fares annualize over 12 months and assume no benefit. Offer comparison uses an annual after-tax increase and office days for the same route; a different location belongs in a separately saved scenario.

## Shared behavior and privacy

Users can save, load, remove, undo removal, and compare two scenarios for the same tool. Saving commits the last calculated values, not unsubmitted edits. Up to 50 schema-validated scenarios live in browser storage. Corrupt or incompatible records are rejected; storage failure must leave calculations usable. Recent tools record only tool IDs. Remembered preference values are opt-in.

Copy summary has a fallback when clipboard access fails. Print styles present the calculated result. No financial values are encoded into URLs. The Contact form prepares a local draft and does not send a message. Analytics and advertising remain disabled, with no remote provider attached.

## Pages and acceptance

Home and the tools directory link to all four calculators. Each tool has a dedicated methodology route, and the site includes Sources, About, Contact, Editorial Policy, Corrections Policy, Privacy, Terms, Disclaimer, Accessibility, and useful 404/error states. Tool articles follow the calculator, with worked examples using the production engine.

The visual direction uses deep green, warm neutral surfaces, clear typography, square geometry, visible boundaries, and sparse illustration. Forms and result tables remain usable at narrow widths. WCAG 2.2 AA is a design target; only checks documented in the final audit may be claimed as verified.

Acceptance covers independent numeric fixtures, boundary/invalid values, hidden-mode normalization, restore validation, keyboard and error focus, save/compare/copy flows, responsive overflow, accessibility scans, HTTP statuses, metadata, structured data, and a production build. Public publication requires real operator/contact/domain configuration and a separate deployment validation. Exact executed results and remaining limits are recorded in `final-audit.md`.
