import type { ToolId } from "./catalog";
import { rentDefault, commuteDefault, carDefault, electricityDefault } from "./defaults";
import { calculateRent } from "./calculations/rent";
import { calculateCommute } from "./calculations/commute";
import { calculateCar } from "./calculations/car";
import { calculateElectricity } from "./calculations/electricity";

// These are illustrative inputs, not averages or personal recommendations.
export const rentGuideInput = {
  ...rentDefault,
  proration: "calendar" as const,
  moveDate: "2026-09-16",
  petRent: 100,
};
export const commuteGuideInput = { ...commuteDefault, offerRaise: 12000, offerDays: 5 };
export const energyGuideInput = {
  ...electricityDefault,
  rate: 20,
  appliances: [
    {
      ...electricityDefault.appliances[0],
      name: "Refrigerators",
      mode: "annual" as const,
      annualKwh: 500,
      quantity: 2,
    },
  ],
  alternativeAnnualKwh: 300,
};

const currency = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n);

export function guideExample(id: ToolId) {
  if (id === "rent") {
    const r = calculateRent(rentGuideInput);
    return {
      caption: "September 16 move-in: $1,800 monthly rent and a $1,800 security deposit",
      rows: [
        ["Prorated rent: $1,800 ÷ 30 × 15 occupied days", currency(r.due.amount)],
        ["Security deposit", currency(r.deposits)],
        ["First-month pet rent", currency(rentGuideInput.petRent)],
        ["Total upfront cash, with no other charges or credits", currency(r.moveIn)],
      ],
      notes: [
        "This example includes the move-in day. Enter the actual rent-due method, fee schedule and applicable credits from your agreement. The $1,800 deposit remains cash tied up; its eventual return is not guaranteed.",
      ],
    };
  }
  if (id === "commute") {
    const r = calculateCommute(commuteGuideInput),
      offer = r.offer!;
    return {
      caption: "Same route, three to five office days: $12,000 extra annual take-home",
      rows: [
        ["Current annual commuting expense", currency(r.direct)],
        ["Additional annual commuting expense", currency(offer.extraCommute)],
        ["Take-home increase remaining after the commute change", currency(offer.net)],
        ["Additional annual travel time", `${offer.extraHours} hours`],
        ["Remaining cash gain per additional commute hour", currency(offer.net / offer.extraHours)],
        ["Annual take-home change needed for cash break-even", currency(offer.extraCommute)],
      ],
      notes: [
        "Inputs: 15 miles and 35 minutes each way, 48 working weeks, 30 MPG, $3.50/gallon, $10/day parking, $4/day tolls, $0.10/mile wear and no reimbursement. Both schedules use this same route.",
        "The per-hour and break-even figures are derived here from the calculator's outputs. Time valuation is not subtracted from the cash gain. This example does not compare two independently entered job locations.",
      ],
    };
  }
  if (id === "car") {
    const r = calculateCar(carDefault);
    return {
      caption: "Three-year life and horizon, $3,000 repair or $22,000 cash replacement",
      rows: [
        ["Keep: modeled three-year net cost", currency(r.keep)],
        ["Replace: modeled three-year net cost", currency(r.replace)],
        ["Repair advantage under these assumptions", currency(r.difference)],
        [
          "Break-even repair quote, all other inputs held constant",
          currency(carDefault.repair + r.difference),
        ],
      ],
      notes: [
        "The full inputs are the calculator's labeled opening example: $5,000 current sale value, $1,800 replacement fees, $500 other repairs, 12,000 miles/year and $3.50/gallon. Old/new MPG: 25/32; annual maintenance: $1,200/$600; annual insurance: $1,500/$1,900; ending values: $3,000/$13,000. No financing interest is included in this cash-purchase example.",
        "These are net comparison costs after ending values, not payment schedules. The threshold is derived for this valid fixed-input case; changing future repairs, life or resale values changes it.",
      ],
    };
  }
  const r = calculateElectricity(energyGuideInput),
    comparison = r.comparison!;
  return {
    caption: "Two appliances: 500 versus 300 kWh per unit per year, at 20 cents/kWh",
    rows: [
      ["Current annual energy: 500 × 2", `${r.annualKwh} kWh`],
      ["Current annual operating cost", currency(comparison.current)],
      ["Alternative annual operating cost: 300 × 2 × $0.20", currency(comparison.alternative)],
      ["Annual operating savings for both appliances", currency(comparison.annualSavings)],
      [
        "Simple payback if the extra installed price for both is $800",
        `${800 / comparison.annualSavings} years`,
      ],
    ],
    notes: [
      "The $800 incremental installed price is a separate illustrative assumption, not an input currently collected by the tool. Simple payback here is $800 ÷ $80/year; it excludes financing, maintenance, disposal, remaining life and future rate changes.",
    ],
  };
}
