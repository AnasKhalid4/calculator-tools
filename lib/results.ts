import { calculateCar } from "./calculations/car";
import { calculateRent } from "./calculations/rent";
import { calculateElectricity } from "./calculations/electricity";
import { calculateCommute } from "./calculations/commute";
import type { ToolId } from "./catalog";
import { schemas } from "./validation/schemas";
export const money = (n: number, digits = 0) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Object.is(n, -0) ? 0 : n);
export const number = (n: number, digits = 1) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(n);
export type Metric = { label: string; value: string };
export type ResultView = {
  primary: number | null;
  incompleteReason?: string;
  label: string;
  unit: string;
  interpretation: string;
  metrics: Metric[];
  breakdown: Metric[];
  math: string[];
  warnings: string[];
  insightTitle: string;
  insights: Metric[];
  table?: { caption: string; headers: string[]; rows: string[][]; selected?: number };
  comparisonValue: number | null;
  comparisonLabel: string;
};
const m = (label: string, value: string): Metric => ({ label, value });
export function comparisonText(result: ResultView) {
  return result.comparisonValue === null
    ? "Incomplete — shorten the comparison period"
    : money(result.comparisonValue, 2);
}
export function resultSummary(title: string, result: ResultView, example: boolean) {
  const headline =
    result.primary === null
      ? result.label
      : `${result.label}: ${money(result.primary, 2)} ${result.unit}`;
  return `${title}\n${headline}\n${result.interpretation}\n${result.metrics.map((metric) => metric.label + ": " + metric.value).join("\n")}\nPlanning estimate. Review the inputs, assumptions, and methodology. ${example ? "Illustrative example." : ""}`;
}
export function resultFor(id: ToolId, input: unknown): ResultView {
  if (id === "car") {
    const d = schemas.car.parse(input),
      r = calculateCar(d),
      option =
        Math.abs(r.difference) < 1
          ? "The costs are approximately equal"
          : r.difference > 0
            ? "Repairing is estimated to cost less"
            : "Replacing is estimated to cost less";
    const incompleteReason = r.comparisonValid
      ? undefined
      : `Your current car is expected to last ${d.life} ${d.life === 1 ? "year" : "years"}, but this comparison covers ${d.years} years. Transportation after the car stops being usable is not included. Shorten the comparison period to ${d.life} ${d.life === 1 ? "year" : "years"} or less, or use a model that includes later transportation. No cheaper option can be identified from this incomplete comparison.`;
    return {
      primary: r.comparisonValid ? Math.abs(r.difference) : null,
      incompleteReason,
      label: r.comparisonValid ? option : "Comparison incomplete",
      unit: `over ${d.years} years`,
      interpretation:
        incompleteReason ??
        (Math.abs(r.difference) < 1
          ? "These inputs put the options within $1. Small changes in repairs or resale values could change the result."
          : `Based on your inputs, ${r.difference > 0 ? "keeping your current car" : "buying the replacement"} has the lower net comparison cost. This is a financial estimate, not a diagnosis or a safety assessment.`),
      metrics: [
        m("Repair & keep", r.comparisonValid ? money(r.keep) : "Incomplete — see breakdown"),
        m("Replace", money(r.replace)),
        m(
          "Monthly equivalent difference",
          r.comparisonValid ? money(r.monthlyDifference, 2) : "Unavailable",
        ),
        m(
          "Repair / current value",
          r.repairPercent === null
            ? "Ratio unavailable at this scale"
            : number(r.repairPercent) + "%",
        ),
      ],
      breakdown: [
        m("Keep: immediate repairs", money(d.repair + d.otherRepairs, 2)),
        m("Keep: maintenance & insurance", money((d.oldMaintenance + d.oldInsurance) * d.years, 2)),
        m("Keep: fuel over comparison", money(r.oldFuel * d.years, 2)),
        m("Keep: other financing charges", money(d.oldInterest, 2)),
        m("Keep: ending value credit", money(-d.oldResidual, 2)),
        m("Replace: purchase & fees", money(d.purchase + d.fees, 2)),
        m("Replace: current-car sale credit", money(-d.sale, 2)),
        m(
          "Replace: maintenance & insurance",
          money((d.newMaintenance + d.newInsurance) * d.years, 2),
        ),
        m("Replace: fuel over comparison", money(r.newFuel * d.years, 2)),
        m("Replace: interest through horizon", money(r.finance.interest, 2)),
        m("Replace: ending value credit", money(-d.newResidual, 2)),
        ...(d.financing === "loan"
          ? [
              m("Amount financed", money(r.principal, 2)),
              m("Loan payment (context only)", money(r.finance.payment, 2)),
              m("Loan balance at horizon (context only)", money(r.finance.balance, 2)),
            ]
          : []),
        ...(r.paymentEquivalent === null
          ? []
          : [
              m(
                "Repair equivalent in replacement payments",
                number(r.paymentEquivalent) + " months",
              ),
            ]),
      ],
      math: [
        `Current annual fuel = ${number(d.miles)} mi ÷ ${d.oldMpg} MPG × ${money(d.gas, 2)} = ${money(r.oldFuel, 2)}.`,
        `Replacement annual fuel = ${number(d.miles)} mi ÷ ${d.newMpg} MPG × ${money(d.gas, 2)} = ${money(r.newFuel, 2)}.`,
        `Keep = repairs + ${d.years} × (maintenance + insurance + fuel) + interest − ending value = ${money(r.keep, 2)}.`,
        `Replace = price + fees + interest − sale proceeds + ${d.years} × running costs − ending value = ${money(r.replace, 2)}.`,
        r.comparisonValid
          ? `Repair advantage = ${money(r.replace, 2)} − ${money(r.keep, 2)} = ${money(r.difference, 2)}.`
          : "The keep-cost formula above assumes operation for the full comparison period. It omits transportation after your expected usable life. No repair advantage is reported.",
      ],
      warnings: [
        ...(r.lifeWarning
          ? [
              "Your expected usable time is shorter than this comparison. Costs after the car stops being usable are not modeled. Shorten the period or plan additional transportation.",
            ]
          : []),
        ...(r.keep < 0 || r.replace < 0
          ? [
              "A net comparison cost is negative because resale credits exceed the expenses entered. Review residual values. These are not cash-flow totals.",
            ]
          : []),
        "Safety, reliability, recurring breakdowns, warranty, and transportation needs matter beyond these dollars.",
      ],
      insightTitle: r.comparisonValid
        ? "What would change this result?"
        : "Complete the comparison first",
      insights: r.comparisonValid
        ? [
            m("Another $2,000 repair", `${money(r.extraRepairDifference, 2)} repair advantage`),
            m(
              "Replacement insurance +$500/year",
              `${money(r.extraInsuranceDifference, 2)} repair advantage`,
            ),
            m(
              `Replacement ending value −${money(r.residualReduction, 2)}`,
              `${money(r.lowerNewResidualDifference, 2)} repair advantage`,
            ),
            m("Replacement gets 5 more MPG", `${money(r.betterMpgDifference, 2)} repair advantage`),
          ]
        : [
            m(
              "Sensitivity analysis",
              "Unavailable until the comparison period fits the car’s expected usable life.",
            ),
          ],
      comparisonValue: r.comparisonValid ? r.difference : null,
      comparisonLabel: "Repair advantage over selected horizon",
    };
  }
  if (id === "rent") {
    const d = schemas.rent.parse(input),
      r = calculateRent(d);
    return {
      primary: r.rentBenchmark,
      label: `Rent that keeps housing at ${number(d.benchmark)}% of gross income`,
      unit: "per month",
      interpretation: `At ${d.benchmark}% of gross income, total housing is ${money(r.benchmark)}/month. After ${money(r.housing)} in other housing costs, this leaves ${money(r.rentBenchmark)} for rent. A benchmark is not a landlord guarantee.`,
      metrics: [
        m("Cash needed before move-in", money(r.moveIn)),
        m("25% comparison rent amount", money(r.conservative)),
        m("Cash-flow rent ceiling", r.cashFlow === null ? "Add take-home pay" : money(r.cashFlow)),
        m(
          "Remaining after proposed rent",
          r.remaining === null ? "Add take-home pay" : money(r.remaining),
        ),
      ],
      breakdown: [
        m("Gross monthly income", money(r.gross, 2)),
        m("30% total-housing benchmark", money(r.standard, 2)),
        m(
          "Proposed total housing / gross income",
          r.housingShare === null
            ? "Ratio unavailable at this scale"
            : number(r.housingShare) + "%",
        ),
        m("Rent due at move-in", money(r.due.amount, 2)),
        m("Refundable security, pet & parking deposits", money(r.deposits, 2)),
        m("Non-refundable / holding fees", money(r.fees, 2)),
        m("Last month’s rent paid upfront", money(d.lastMonth, 2)),
        m("First-month pet rent", money(d.petRent, 2)),
        m("Moving, setup & other costs", money(r.setup, 2)),
        m("Credits applied", money(-Math.min(d.credits, r.subtotal), 2)),
        m("Total move-in cash", money(r.moveIn, 2)),
        m("Move-in cash / monthly rent", number(r.multiple, 2) + "×"),
      ],
      math: [
        `Gross monthly income = ${money(r.gross, 2)}.`,
        `Rent-only benchmark = ${money(r.gross, 2)} × ${d.benchmark}% − ${money(r.housing, 2)} = ${money(r.rentBenchmark, 2)} (minimum $0).`,
        r.due.days === null
          ? `Rent due uses the ${d.proration === "full" ? "full-month" : "custom"} amount: ${money(r.due.amount, 2)}.`
          : `Proration = ${money(d.rent, 2)} ÷ ${r.due.monthDays} days × ${r.due.days} chargeable days = ${money(r.due.amount, 2)}. Move-in day is included.`,
        `Move-in cash = ${money(r.subtotal, 2)} costs − ${money(Math.min(d.credits, r.subtotal), 2)} credits = ${money(r.moveIn, 2)}.`,
        `Cash-flow ceiling = take-home − debt − essentials − savings − non-rent housing costs. No tax rate is assumed.`,
      ],
      warnings: [
        ...(r.remaining !== null && r.remaining < 0
          ? [
              `This budget has a ${money(Math.abs(r.remaining))} monthly shortfall after the proposed rent.`,
            ]
          : []),
        ...(r.unusedCredit > 0
          ? [
              `${money(r.unusedCredit)} in credits exceed modeled upfront costs. No cash refund is assumed.`,
            ]
          : []),
        ...(r.benchmarkOverage > 0
          ? ["Non-rent housing costs alone exceed the selected benchmark."]
          : []),
        "The 25% comparison is an editorial budgeting reference. Enter lease fees as quoted; no state deposit law is assumed.",
      ],
      insightTitle: "Two numbers to take apartment hunting",
      insights: [
        m("Monthly housing, including other costs", money(d.rent + r.housing)),
        m("Cash needed to get the keys", money(r.moveIn)),
      ],
      comparisonValue: r.moveIn,
      comparisonLabel: "Total move-in cash",
    };
  }
  if (id === "electricity") {
    const d = schemas.electricity.parse(input),
      r = calculateElectricity(d);
    return {
      primary: r.monthlyCost,
      label: "Estimated appliance energy cost",
      unit: "per month",
      interpretation: `Your ${d.appliances.length === 1 ? "appliance uses" : `${d.appliances.length} appliances use`} about ${number(r.monthlyKwh, 2)} kWh per month at ${number(d.rate, 2)}¢/kWh. This models the appliances entered, not your entire utility bill.`,
      metrics: [
        m("Annual energy cost", money(r.annualCost, 2)),
        m("Monthly electricity", number(r.monthlyKwh, 2) + " kWh"),
        m("Largest modeled energy user", r.rows[0].name),
        m("Annual electricity", number(r.annualKwh, 2) + " kWh"),
      ],
      breakdown: r.rows.map((a) =>
        m(a.name, `${money(a.monthlyCost, 2)}/mo · ${number(a.share)}% of use`),
      ),
      math: d.appliances.map((a) =>
        a.mode === "annual"
          ? `${a.name}: ${number(a.annualKwh)} annual kWh × ${a.quantity} quantity × ${number(d.rate, 2)}¢ ÷ 100 = ${money(calculateElectricity({ ...d, appliances: [a] }).annualCost, 2)}/year.`
          : `${a.name}: ${number(a.watts)} W ÷ 1,000 × ${a.hours} hours × ${a.schedule === "monthly" ? `${a.days} days/month × 12` : `${a.daysWeek} days/week × 365.2425 ÷ 7`} × ${a.quantity} = ${number(calculateElectricity({ ...d, appliances: [a] }).annualKwh, 2)} kWh/year.`,
      ),
      warnings: [
        "Wattage assumes constant draw during entered hours. For refrigerators and other cycling appliances, use measured consumption or the EnergyGuide annual kWh.",
        ...(d.rateSource === "state"
          ? [
              "The state average is a benchmark, not your utility tariff. The rate on your own bill gives a better estimate.",
            ]
          : []),
        "Fixed utility charges, demand charges, time-of-use changes, and unmodeled taxes are excluded.",
      ],
      insightTitle: r.comparison ? "Current vs. alternative appliance" : "Your modeled household",
      insights: r.comparison
        ? [
            m("Current first appliance / year", money(r.comparison.current, 2)),
            m("Alternative / year, same quantity", money(r.comparison.alternative, 2)),
            m("Annual savings with alternative", money(r.comparison.annualSavings, 2)),
            m("Monthly savings with alternative", money(r.comparison.monthlySavings, 2)),
            m(
              "Percentage savings",
              r.comparison.percent === null
                ? "Percentage unavailable at this scale"
                : number(r.comparison.percent) + "%",
            ),
          ]
        : [
            m("Largest user’s monthly cost", money(r.rows[0].monthlyCost, 2)),
            m("Largest user’s share", number(r.rows[0].share) + "%"),
          ],
      table: {
        caption: "Appliances sorted by monthly cost",
        headers: ["Appliance", "kWh / mo", "Cost / mo"],
        rows: r.rows.map((a) => [a.name, number(a.monthlyKwh, 2), money(a.monthlyCost, 2)]),
      },
      comparisonValue: r.annualCost,
      comparisonLabel: "Annual modeled energy cost",
    };
  }
  const d = schemas.commute.parse(input),
    r = calculateCommute(d);
  return {
    primary: r.direct,
    label: `Your ${d.days}-day office commute`,
    unit: "in direct costs per year",
    interpretation: `That’s ${money(r.monthly)}/month and ${number(r.hours)} hours a year getting to and from work.${d.timeValue === 0 ? "" : " Your assigned time value is shown separately from money spent."}`,
    metrics: [
      m("Monthly direct cost", money(r.monthly, 2)),
      m("Hours commuting / year", number(r.hours) + " hours"),
      m("Annual commute miles", number(r.miles) + " mi"),
      m(
        "Direct cost + assigned time value",
        d.timeValue === 0 ? "Add a time value (optional)" : money(r.combined),
      ),
    ],
    breakdown: [
      m("Fuel", money(r.fuel, 2)),
      m("Parking", money(r.parking, 2)),
      m("Tolls", money(r.tolls, 2)),
      m("Maintenance & wear allowance", money(r.wear, 2)),
      m("Employer reimbursement applied", money(-r.benefit, 2)),
      m("Direct annual cost", money(r.direct, 2)),
      m("Time value (separate from cash)", money(r.timeCost, 2)),
    ],
    math: [
      `Office days = ${d.days} × ${d.weeks} weeks = ${number(r.officeDays)} days/year.`,
      `Distance = ${d.distance} one-way miles × 2 × ${number(r.officeDays)} = ${number(r.miles)} miles/year.`,
      `Fuel = ${number(r.miles)} miles ÷ ${d.mpg} MPG × ${money(d.gas, 2)} = ${money(r.fuel, 2)}.`,
      `Time = ${d.minutes} one-way minutes × 2 × ${number(r.officeDays)} ÷ 60 = ${number(r.hours)} hours/year.`,
      `Direct cost = fuel + parking + tolls + wear − reimbursement = ${money(r.direct, 2)}.`,
      `Assigned time value = ${number(r.hours)} hours × ${money(d.timeValue, 2)} = ${money(r.timeCost, 2)}.`,
    ],
    warnings: [
      ...(r.unusedBenefit > 0
        ? [
            `${money(r.unusedBenefit)} of the benefit exceeds modeled expenses and is not treated as a cash payment.`,
          ]
        : []),
      "Maintenance is an allowance, not a bill paid each trip. Fixed insurance, financing, and depreciation are excluded; use the car tool for full ownership comparisons.",
      "The IRS business mileage rate is not used as your commuting expense.",
    ],
    insightTitle: "Compared with five office days",
    insights: [
      m("Direct costs saved / year", money(r.cashSaved)),
      m("Time saved / year", number(r.hoursSaved) + " hours"),
      m("Commute miles avoided / year", number(r.milesSaved) + " mi"),
      ...(r.transit
        ? [
            m("Transit fare / year", money(r.transit.annual)),
            m("Direct savings using transit", money(r.transit.savings)),
            m("Annual transit time", number(r.transit.hours) + " hours"),
          ]
        : []),
      ...(r.offer
        ? [
            m("Offer: additional annual commuting cost", money(r.offer.extraCommute)),
            m("Offer: extra take-home after commute change", money(r.offer.net)),
            m("Offer: additional commute time", number(r.offer.extraHours) + " hours"),
          ]
        : []),
    ],
    table: {
      caption: "How office days change annual costs",
      headers: ["Days / week", "Direct cost", "Hours"],
      rows: r.scenarios.map((a) => [String(a.days), money(a.direct), number(a.hours)]),
      selected: d.days - 1,
    },
    comparisonValue: r.direct,
    comparisonLabel: "Annual direct commute cost",
  };
}
