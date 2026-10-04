import type { ToolId } from "./catalog";
import { rentDefault, commuteDefault, carDefault, electricityDefault } from "./defaults";
import { calculateRent } from "./calculations/rent";
import { calculateCommute } from "./calculations/commute";
import { calculateCar } from "./calculations/car";
import { calculateElectricity } from "./calculations/electricity";
import { rtoGuideInput } from "./five-day-rto-guide";
import { D } from "./calculations/shared";
import { spaceHeaterInput } from "./space-heater-guide";
import { gasMoneyWeekend } from "./gas-money-guide";
import { i80 } from "./cross-country-guide";
import { flyDrive } from "./drive-or-fly-guide";
import { speedRows } from "./driving-speed-guide";
import { guideGas } from "./trip-guide-data";
import { salary as salaryAt } from "./pay-guide-data";
import { twenty } from "./twenty-an-hour-guide";
import { sixtyReal } from "./sixty-thousand-guide";
import { offerB, offerBWage } from "./hourly-vs-salary-guide";

// These are illustrative inputs, not averages or personal recommendations.
export const rentGuideInput = {
  ...rentDefault,
  proration: "calendar" as const,
  moveDate: "2026-09-16",
  petRent: 100,
};
export const commuteGuideInput = { ...commuteDefault, offerRaise: 12000, offerDays: 5 };
export const commuterBenefitGuideInput = { ...commuteDefault, transitMonthly: 200 };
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

export type GuideExampleId =
  | ToolId
  | "commuter-benefit"
  | "electricity-rates"
  | "five-day-rto"
  | "space-heater"
  | "trip-gas-money"
  | "trip-cross-country"
  | "trip-drive-fly"
  | "trip-speed"
  | "pay-hours"
  | "pay-20"
  | "pay-60k"
  | "pay-vs";
const gallonPrice = `$${guideGas.us.toFixed(3)} a gallon (EIA U.S. average, week of ${guideGas.week})`;
export function guideExample(id: GuideExampleId) {
  if (id === "trip-gas-money" || id === "trip") {
    const r = gasMoneyWeekend;
    return {
      caption: `Weekend round trip: 120 miles each way, 30 MPG, ${gallonPrice}`,
      rows: [
        ["Miles driven", `${r.miles} miles`],
        ["Gallons", `${r.gallons} gallons`],
        ["Gas for the car", currency(r.fuel)],
        ["Each of 3, driver included", currency(r.shares[2].everyone!)],
        ["Each of 2 passengers, driver not paying", currency(r.shares[2].passengers!)],
      ],
      notes: [
        "Authored example inputs, not a typical trip. Shares are rounded to the cent. Tolls and parking would be added to the gas before splitting.",
      ],
    };
  }
  if (id === "pay-hours") {
    const r = salaryAt(60000, { weeksOff: 3 });
    return {
      caption: "$60,000 a year, 40 hours a week, 52 paid weeks, 3 of them paid weeks off",
      rows: [
        ["Paid hours a year: 40 × 52", `${r.paidHours.toLocaleString("en-US")} hours`],
        ["Per paid hour: $60,000 ÷ 2,080", currency(r.perPaidHour)],
        ["Hours worked a year: 40 × 49 weeks", `${r.workedHours.toLocaleString("en-US")} hours`],
        ["Per hour actually worked: $60,000 ÷ 1,960", currency(r.perWorkedHour)],
      ],
      notes: [
        "Example inputs, not a typical salary or amount of time off. Paid weeks off change only the pay per hour worked, never the salary.",
      ],
    };
  }
  if (id === "pay-20" || id === "salary") {
    const r = twenty;
    return {
      caption: "$20 an hour, 40 hours a week, 52 paid weeks, no overtime",
      rows: [
        ["Paid hours a year: 40 × 52", `${r.paidHours.toLocaleString("en-US")} hours`],
        ["Per year: $20 × 2,080", currency(r.annual)],
        ["Per month: per year ÷ 12", currency(r.monthly)],
        ["Every two weeks: per year ÷ 26", currency(r.biweekly)],
      ],
      notes: ["An example wage, not an average. Before tax and deductions."],
    };
  }
  if (id === "pay-60k") {
    const r = sixtyReal[2].r;
    return {
      caption: "$60,000 a year, 45 hours a week, 3 paid weeks off, a 5-hour weekly commute",
      rows: [
        ["Per paid hour: $60,000 ÷ (45 × 52)", currency(r.perPaidHour)],
        ["Weeks worked: 52 − 3 paid weeks off", `${r.workedWeeks} weeks`],
        ["Hours counted: (45 + 5) × 49", `${r.workedHours.toLocaleString("en-US")} hours`],
        ["Per hour of work and commute: $60,000 ÷ 2,450", currency(r.perWorkedHour)],
        ["On a 2,080-hour year: $60,000 ÷ 2,080", currency(r.standardHourly)],
      ],
      notes: [
        "Example inputs, not typical hours, time off or commute. The commute is counted only because this example chooses to; it isn’t paid work time.",
      ],
    };
  }
  if (id === "pay-vs") {
    const r = offerB;
    return {
      caption: `Offer B: $${offerBWage} an hour, 45 hours a week, time and a half over 40, 50 paid weeks`,
      rows: [
        [`Straight time: 45 × $${offerBWage}`, currency(r.straightWeek!)],
        [`Overtime premium: 5 × $${offerBWage} × 0.5`, currency(r.perPaidWeek - r.straightWeek!)],
        ["Each paid week", currency(r.perPaidWeek)],
        ["Per year: each paid week × 50", currency(r.annual)],
        ["Per hour worked: per year ÷ (45 × 50)", currency(r.perWorkedHour)],
      ],
      notes: ["An example offer, not an average wage. Before tax; benefits not included."],
    };
  }
  if (id === "trip-cross-country") {
    return {
      caption: `I-80 end to end: 2,891.59 miles one way, 25 MPG, ${gallonPrice}`,
      rows: [
        [
          "Gallons",
          `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(i80.gallons)} gallons`,
        ],
        ["Gas for the car", currency(i80.fuel)],
        ["Each of 2 people", currency(i80.shares[1].everyone!)],
        ["Gas cost per mile", "$" + i80.costPerMile.toFixed(3)],
      ],
      notes: [
        "Route length from FHWA; the car’s MPG is an example. Lodging, food, tolls and wear are not included.",
      ],
    };
  }
  if (id === "trip-drive-fly") {
    const r = flyDrive;
    return {
      caption: `1,200-mile round trip (600 miles each way), 30 MPG, ${gallonPrice}`,
      rows: [
        ["Gallons", `${r.gallons} gallons`],
        ["Gas for the car", currency(r.fuel)],
        ["Gas per person, 4 travelers", currency(r.shares[3].everyone!)],
        ["Gas cost per mile", "$" + r.costPerMile.toFixed(3)],
      ],
      notes: [
        "Authored example drive. Compare the per-person gas with the fares for your route, and add the costs each option leaves out.",
      ],
    };
  }
  if (id === "trip-speed") {
    const [, , at65, at75] = speedRows;
    return {
      caption: `500 miles at DOE’s modeled 38 MPG (65 mph) and 32 MPG (75 mph), ${gallonPrice}`,
      rows: [
        ["Gas at 65 mph", currency(at65.r.fuel)],
        ["Gas at 75 mph", currency(at75.r.fuel)],
        ["Extra gas for driving 75", currency(at75.r.fuel - at65.r.fuel)],
        ["Time saved", `${Math.round(at65.minutes - at75.minutes)} minutes`],
      ],
      notes: [
        "MPG by speed is modeled for one midsize gasoline car; use your own car’s MPG in the calculator.",
      ],
    };
  }
  if (id === "space-heater") {
    const r = calculateElectricity(spaceHeaterInput);
    return {
      caption:
        "Illustrative heater: 1,500 W, eight hours/day, 30 days/month, quantity one, 20¢/kWh",
      rows: [
        ["Monthly electricity", `${r.monthlyKwh} kWh`],
        ["Monthly electricity cost", currency(r.monthlyCost)],
        ["Annual cost if repeated for twelve identical months", currency(r.annualCost)],
      ],
      notes: [
        "The annual result repeats the monthly schedule twelve times. It is not a prediction of winter usage or a heating-season total.",
      ],
    };
  }
  if (id === "five-day-rto") {
    const r = calculateCommute(rtoGuideInput);
    return {
      caption: "Added cost and time: fictional three-to-five-day schedule change",
      rows: [
        ["Additional annual direct cost, including wear", currency(r.cashSaved)],
        ["Annualized monthly additional cost", currency(new D(r.cashSaved).div(12).toNumber())],
        ["Additional annual travel time", `${r.hoursSaved} hours`],
      ],
      notes: [
        "The detailed inputs and old/new breakdown above use this same commute engine. Time is kept separate from dollars.",
      ],
    };
  }
  if (id === "electricity-rates") {
    const input = {
      ...electricityDefault,
      appliances: [
        {
          ...electricityDefault.appliances[0],
          name: "Fictional combined annual load",
          mode: "annual" as const,
          annualKwh: 12000,
          quantity: 1,
        },
      ],
      alternativeAnnualKwh: null,
    };
    // Historical Hawaii residential prices: EIA Table 5.6.A, August 26, 2026 release.
    const earlier = calculateElectricity({ ...input, rate: 40.96 });
    const later = calculateElectricity({ ...input, rate: 52.72 });
    return {
      caption:
        "Fictional 12,000 kWh annual load at Hawaii's June 2025 and June 2026 residential benchmarks",
      rows: [
        ["Annual consumption input; quantity", "12,000 kWh; 1"],
        ["June 2025 Hawaii residential rate input", "40.96¢/kWh"],
        ["June 2026 Hawaii residential rate input", "52.72¢/kWh"],
        ["Earlier annual energy cost: 12,000 × 40.96 ÷ 100", currency(earlier.annualCost)],
        ["Later annual energy cost: 12,000 × 52.72 ÷ 100", currency(later.annualCost)],
        ["Earlier monthly average: annual cost ÷ 12", currency(earlier.monthlyCost)],
        ["Later monthly average: annual cost ÷ 12", currency(later.monthlyCost)],
        [
          "Derived monthly increase: later − earlier",
          currency(later.monthlyCost - earlier.monthlyCost),
        ],
      ],
      notes: [
        "The $117.60 monthly difference holds consumption constant. Applying either June price throughout the year is a scenario assumption; the table does not describe an observed annual Hawaii bill.",
      ],
    };
  }
  if (id === "commuter-benefit") {
    const r = calculateCommute(commuterBenefitGuideInput);
    return {
      caption: "Fictional 2026 scenario: a monthly transit pass bought throughout the year",
      rows: [
        [
          "Monthly transit fare (fictional input)",
          currency(commuterBenefitGuideInput.transitMonthly),
        ],
        ["Annualization built into the current engine", "12 monthly fares"],
        ["Annual transit fare: $200 × 12", currency(r.transit!.annual)],
        ["Tax saving", "Not calculated"],
      ],
      notes: [
        "The office-day setting does not change this annual fare calculation. The tool assumes the monthly fare continues throughout the year.",
        "The $2,400 is the price of the passes. It establishes neither personal tax savings nor employer acceptance. The next section separately illustrates conditional payroll-tax components.",
      ],
    };
  }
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
      ["Monthly average of that saving", currency(comparison.monthlySavings)],
    ],
    notes: [
      "Quantity multiplies the energy input on both sides: two units at 500 kWh are compared with two at 300 kWh, at one rate. These are electricity charges only. Purchase prices, installation, disposal and payback are not modeled here; the repair-or-replace guide works those through on a five-year footing.",
    ],
  };
}
