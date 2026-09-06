# Calculator implementation research

Reviewed and retrieved September 5, 2026. The user PDF is product source material. The formulas below follow its calculator specifications; clarifications are explicitly identified as modeling decisions.

## Verified primary source registry

1. **EIA Electric Power Monthly, Table 5.6.A**: https://www.eia.gov/electricity/monthly/ ; downloadable table https://www.eia.gov/electricity/monthly/xls/table_5_06_a.xlsx . June 2026 residential data, released August 26, 2026, retrieved September 5, 2026. The official XLSX was downloaded and parsed; its first two rows and residential column confirm period and units. U.S. total is **18.34 cents/kWh**, California 34.74, Texas 15.94, New York 29.49. The snapshot in `data/eia-residential-electricity-rates.json` contains all 50 states, DC, and U.S. total with metadata. These are preliminary monthly averages, not household tariffs. Raw source workbook is `work/eia-table-5-6-a.xlsx`. The PDF's 18.44-cent rate is an illustrative fixture, not the latest U.S. benchmark. Keep that fixture unchanged; make the application's EIA option use verified snapshot values. Set stale threshold at 120 days after release as an editorial maintenance policy and show the period at all times.
2. **EIA Measuring Electricity**: https://www.eia.gov/energyexplained/electricity/measuring-electricity.php . No publication date displayed; retrieved September 5, 2026. One kW equals 1,000 W; kWh measures energy over time. Supports wattage-to-energy formulas. The PDF-linked DOE energy-use page returned 404 on this audit; use this EIA source and FTC instead of shipping that broken source link.
3. **FTC, How To Use the EnergyGuide Label To Shop for Home Appliances**: https://consumer.ftc.gov/articles/how-use-energyguide-label-shop-home-appliances . August 2022, retrieved September 5, 2026. Label operating costs are estimates using typical usage and a national energy price; actual operation and local rate change the cost. Use annual kWh, then multiply by the user's rate; do not reuse the label's printed dollars as the user's local cost.
4. **HUD USER Worst Case, definitions**: https://www.huduser.gov/portal/worstcase.html . Undated live data definitions, retrieved September 5, 2026. Moderate cost burden is 30–50% of income; severe burden exceeds 50%. Affordable rental-unit definition uses gross rent (contract rent plus utilities). A consumer tool's 30% gross-income comparison is a budgeting benchmark, not tenant eligibility, landlord approval, or a legal maximum. Do not confuse it with public-assistance rules using adjusted income.
5. **AAA Your Driving Costs 2025 fact sheet**: https://newsroom.aaa.com/asset/2025-your-driving-cost-fact-sheet/ ; PDF https://newsroom.aaa.com/wp-content/uploads/2025/09/UPDATE-AAA-Fact-Sheet-Your-Driving-Cost-9.2025-1.pdf . Published September 16, 2025, retrieved September 5, 2026. Maintenance/repair/tires reference is **11.04 cents/mile ($0.1104)**. Method averages five years/75,000 miles for new vehicles; covers scheduled maintenance, an extended warranty, wear items, and replacement tires. It is an editable benchmark, not a prediction of an older car's repairs. AAA's categories include fuel, maintenance, insurance, taxes/registration, depreciation, finance. Reference these categories; do not insert AAA's aggregate cost into a commute engine that already counts them.
6. **IRS Standard mileage rates**: https://www.irs.gov/tax-professionals/standard-mileage-rates . Live table, retrieved September 5, 2026. IRS rates are for specified tax uses, not measured personal commute spending. No IRS numerical default is needed in this application. Avoid duplicating this volatile rate in content just to explain that distinction.

## Defaults and confidence

Use PDF golden examples as **editable example inputs**, with clear copy that they are examples, not national averages. Fees, benefits, time value, finance, and optional costs start at zero unless loading the worked example. The only sourced numeric reference defaults are the EIA state rate, optional AAA maintenance rate, and the 30% housing benchmark. A 25–30% range is an editorial comparison range, not a HUD standard; label that fact. Work weeks=48 and gas=$3.50 are examples, not current market assertions.

Input-confidence scoring must reflect explicit input-source selections, not the fact a field has a number. Proposed bounded implementation: one source selector per meaningful input group with levels `example/default`, `personal estimate`, `quote/bill/measurement`. Weighted contributions 0.25, 0.65, 1.0 times the group weight, summed to 100. Equal group weights are fine if disclosed. Missing optional fields must not increase score. Car groups: repair quote 25; current sale value 15; running costs 20; replacement quote/insurance 20; resale and useful-life assumptions 20. Rent: income 25; take-home and commitments 25; recurring housing 20; lease move-in fees 30. Electricity: rate 30; consumption/model 50; usage schedule 20 (annual label fills consumption+schedule). Commute: distance/time/schedule 30; MPG/gas 25; parking/tolls 25; wear/benefit 20. This is an editorial input-quality rubric, not accuracy probability or statistical confidence.

## 1. Car repair versus replace

Let Y be years and G gas dollars/gallon.

```
oldFuel = annualMiles / oldMPG * G
newFuel = annualMiles / newMPG * G
keep = repair + otherNearTerm + Y*(oldMaintenance + oldInsurance + oldFuel)
       + otherKeepFinancingCharges - oldResidual
replace = purchase + acquisitionFees + newInterestThroughHorizon - currentSale
          + Y*(newMaintenance + newInsurance + newFuel) - newResidual
advantageToRepair = replace - keep
monthlyDifference = abs(advantageToRepair)/(Y*12)
repairPercent = currentSale > 0 ? repair/currentSale*100 : null
```

These PDF totals are **net comparison costs**. Current vehicle sale value is credited on the replacement side. Do not also count current value on the keep side: that would double-count it. Adding current value to BOTH totals yields an economic ownership-cost presentation without changing the difference, but changes the PDF golden headline totals. Negative net comparison costs are mathematically possible because residual value can exceed the listed expenditures; explain rather than silently clamp.

Loan: P is financed principal, r=APR/1200, n=term months. Payment=P/n at APR=0; otherwise `P*r*(1+r)^n/((1+r)^n-1)`. Full interest=`payment*n-P`. **Modeling clarification:** for a shorter comparison, add only interest incurred through min(horizonMonths,n); do not add full-term interest. Each monthly step: interest=balance*r, principalPaid=payment-interest, balance-=principalPaid. Do not add payment totals, principal, or down payment to an ownership formula that already contains the full purchase price. Down payment determines principal. A displayed payment-equivalent ratio is secondary, never a substitute for purchase cost.

Horizon must be positive and integer months (or integer years). MPG must be positive even if miles are zero; all source money/miles values finite and nonnegative. Zero current value makes repair/value percentage unavailable, not Infinity. Zero APR and zero principal must succeed. Term must be positive integer. Reject principal exceeding acquisition cost unless explicitly supporting rolled-in debt. Estimated usable years shorter than horizon must show a warning that additional replacement/transportation is not modeled. Near ties should read approximately equal (define comparison tolerance as $1, a display policy); preserve precise signed difference.

**Golden:** PDF inputs yield old fuel 1,680; new fuel 1,312.50; keep 13,640; replace 17,237.50; repair advantage 3,597.50; monthly difference 99.930555... . Adding another $2,000 repair reduces advantage to $1,597.50. A $20,000 loan at 6%/60 months: payment 386.656030588558; interest through 36 months 2,643.685393196940; balance 8,724.068292008839; total 60-month interest 3,199.361835313502. At $12,000/0%/24 months: payment $500, interest $0, 12-month balance $6,000.

## 2. Rent affordability and move-in cash

```
grossMonthly = annual/12 OR monthly OR hourly*hoursPerWeek*weeksPerYear/12
nonRentHousing = utilities + rentersInsurance + parking + otherHousing
benchmarkHousing = grossMonthly * benchmarkPercent/100
benchmarkRentRaw = benchmarkHousing - nonRentHousing
cashFlowRentRaw = takeHome - debt - nonHousingEssentials - savings - nonRentHousing
remainingAfterRent = cashFlowRentRaw - proposedRent
housingShare = grossMonthly > 0 ? (proposedRent+nonRentHousing)/grossMonthly*100 : null
```

If take-home is absent, cash-flow ceiling is unavailable: never assume gross equals net. Preserve negative cash-flow remaining amounts as shortfalls. Rent-ceiling display may floor at $0 but must also expose the shortfall. All zero expenses are valid. For gross=0, avoid percentage division, show unavailable/insufficient income rather than infinity.

Move-in = rent due + security + lastMonthRent + screening + administrative + holding + petDeposit + petFee + firstPetRent + parkingDeposit + utilityDeposits + moving + upfrontInsurance + other - credits. Do not add full monthly rent again if rent due is prorated or custom. Group deposits and fees without losing their distinct raw values. A holding payment credited to security/rent must appear as a credit or already-paid amount, not twice. If credits exceed charges, show $0 cash due and remaining credit separately; retain signed net in the output for transparency. Deposits are cash needed, not automatically an irreversible expense. Refundability is entered/labeled, not inferred from jurisdiction.

Proration: full=monthlyRent; custom=entered amount; actual calendar=`monthlyRent/daysInMonth*chargeableDays`; 30-day=`monthlyRent/30*(31-min(startDay,30))`. Actual calendar dates can default to move-in day through month-end inclusive: daysInMonth-startDay+1. Use UTC/calendar component arithmetic to avoid time-zone/DST errors. Validate actual date (February 30 invalid). Implemented 30-day mode counts move-in day through day 30 inclusive, with day 31 treated as day 30. This is an explicit modeling convention, not a legal or landlord rule; custom amount is available for other lease methods. Show day count and denominator.

**Golden:** annual 72,000 → monthly 6,000 → 30% housing 1,800. With nonrent=250, rent-only 1,550. Takehome=4,800, debt=400, essentials=1,850, savings=600, nonrent=250 → cash-flow ceiling 1,700. At rent=1,800, remaining=-100. PDF move-in charges 900+1800+50+200+1800+300+150+500=5,700, or 3.166666... months of $1,800 rent. $1,800 actual calendar rent: Feb 15–29, 2028 = $931.034482758621; Feb 15–28, 2027 = $900; April 16–30=$900; July 16–31=$929.032258064516. Hourly 30*40*50/12=$5,000 monthly.

## 3. Appliance electricity

Store rate with explicit unit; UI cents must divide by 100 exactly once. Engine dollars/kWh.

```
explicit monthly kWh = watts/1000 * hoursPerDay * daysPerMonth * quantity
explicit annual kWh = monthlyKWh*12
weekly annual kWh = watts/1000 * hoursPerDay * daysPerWeek*(365.2425/7)*quantity
weekly monthly kWh = annualKWh/12
EnergyGuide annual kWh = annualKWhPerAppliance*quantity
cost = kWh*rate
```

The PDF EnergyGuide formula omits quantity in its written equation while the input list requires it; **apply quantity**. The 365.2425-day constant is a long-run Gregorian-year conversion, a modeling convention. An explicit 30-day monthly schedule is exactly 360 modeled days/year; don't mix it with weekly annualization. Validate hours 0–24, days/month 0–31, days/week 0–7, quantity positive integer, rates/watts/annual kWh nonnegative and finite. Zero usage/rate produces $0. All-zero household totals produce 0% row shares, not NaN. Compare=(current-alternative), positive means savings; percentage unavailable when current cost=0. Rate changes must apply to every appliance and comparison. Do not invent appliance wattage presets: sample mode can call them editable examples. For cycling equipment prefer annual label kWh or measured average power.

**Golden:** 1,500 W*5 h*30 d at 18.44 cents gives 225 kWh/month, $41.49/month, $497.88/year. Annual label 550 kWh at same rate gives $101.42/year, $8.451666.../month. Quantity=2 doubles all values. Weekly vector: 100 W, 8 h/day, 5 d/week, quantity 2, $0.20/kWh → 417.42 kWh/year, 34.785 kWh/month, $83.484/year, $6.957/month.

## 4. Commute/RTO

```
D = officeDaysPerWeek * workingWeeksPerYear
miles = oneWayMiles*2*D
fuel = miles/MPG*gasPrice
parking = parkingPerDay*D
tolls = tollsPerDay*D
maintenance = miles*maintenancePerMile
grossDirect = fuel+parking+tolls+maintenance
netDirect = grossDirect-annualEmployerBenefit
annualHours = oneWayMinutes*2*D/60
timeValue = annualHours*hourlyTimeValue
combinedImpact = netDirect+timeValue
```

Separate cash spending from time valuation. This commute model does **not** include fixed insurance, ownership depreciation, financing, or taxes; say so. Maintenance is a reserve estimate, not a bill paid that day. Employer input must explicitly say **annual**. Recommended reimbursement model: applied benefit=min(entered annual benefit,grossDirect), outOfPocket=max(0,netDirect), unused benefit=max(0,benefit-grossDirect); show these separately. If following PDF's signed raw subtraction, label negative result net credit, never negative physical spending. Do not grant a reimbursement benefit for a zero-cost/zero-day scenario. For public transit compare annual fares and the explicitly applicable benefit, with its own travel-time input.

Validate days 0–5 integers, weeks 0–52, MPG>0, all finite nonnegative costs/distance/time. Zero days and zero miles valid; a user can still have parking/tolls with zero modeled mileage, so do not erase those fields. Zero personal time value leaves direct cash cost unchanged. For every 0–5-day comparison recalculate all dependent values rather than scaling a result with a fixed employer credit. Employer benefit basis may differ by schedule; state assumption. PDF golden uses $0.10 maintenance; the separate optional AAA reference is $0.1104.

**Golden:** PDF baseline gives 144 office days, 4,320 miles, fuel 504, parking 1,440, tolls 576, wear 432, direct 2,952/year and 246/month, time 168 h, time value 5,040, combined 7,992. Each extra weekly office day adds 48 office days, 1,440 mi, $984 cash, 56 h, $1,680 time value. At 5 days: $4,920 cash, 280 h, combined $13,320. 3 vs 5 saves $1,968 cash, 2,880 miles, 112 h and $5,328 combined. At AAA wear rate, 3-day direct becomes $2,996.928 before display rounding.

## Independent test artifacts and acceptance traps

`work/golden-vectors-independent.json` was computed with Python Decimal at 45-digit precision from explicitly entered constants, independently of application implementation. The extraction/calculation program is `work/extract-research-data.py`. Avoid intermediate rounding; assert full-precision formulas with small absolute tolerances, and separately assert USD two-decimal display.

Property checks: higher repair cannot decrease keep cost; higher electricity watts/rate/quantity cannot lower cost; higher income with same costs cannot lower benchmark; additional commute days cannot reduce gross direct costs. Validation checks should explicitly reject NaN, Infinity, empty required fields accidentally coerced to zero, invalid dates, zero denominators, fractional quantity, negatives, and malformed restored scenarios. Treat user date, rate unit, mode discriminator and saved-scenario schema version as part of calculation correctness. Do not let hidden stale fields from an alternate mode contribute to current output.
