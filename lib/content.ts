import type { ToolId } from "./catalog";
import { eiaPeriodLabel, eiaReleaseLabel } from "./eia-period";
import type { SourceKey } from "./sources";
export const toolContent: Record<
  ToolId,
  {
    intro: string;
    guideTitle: string;
    guide: string[];
    formula: string[];
    assumptions: string[];
    faq: { q: string; a: string }[];
    sources: SourceKey[];
    related: ToolId;
    relatedCopy: string;
  }
> = {
  car: {
    intro:
      "Compare the full financial picture of repairing your current car and buying a replacement over the same period.",
    guideTitle: "A repair quote is only one part of the decision.",
    guide: [
      "A repair can look expensive next to a car’s current value and still cost less than replacing it. Compare both paths over the same years, including fuel, maintenance, insurance, financing interest, and what each car may be worth at the end.",
      "Get a written repair quote, a realistic sale or trade-in offer, and an insurance quote for the replacement. Resale estimates are uncertain. Try a less favorable outcome in the sensitivity section before relying on the difference.",
      "The tool models net comparison costs. Selling your current vehicle is credited only to replacement, while both paths subtract their ending vehicle values. Negative net costs can occur; they are not a prediction of positive cash flow.",
    ],
    formula: [
      "Keep = repair + known near-term costs + years × (maintenance + insurance + fuel) + other keep-side financing charges − ending value.",
      "Replace = purchase + acquisition fees + interest through comparison period − current-car sale + years × (maintenance + insurance + fuel) − replacement ending value.",
      "Repair advantage = replace − keep. A positive number favors repair under the inputs supplied.",
      "Annual fuel = annual miles ÷ MPG × gas price. Loan payment = P × r × (1+r)^n ÷ ((1+r)^n − 1), or P/n at zero APR.",
    ],
    assumptions: [
      "No inflation, investment return, discounting, or tax deduction is modeled. Running costs are held constant in each year.",
      "The financing model assumes a fixed APR, monthly payments, and no extra payments. Interest is accumulated through the shorter of the loan term and the comparison period. Principal is not counted twice.",
      "The current vehicle is assumed owned free of a principal balance for this comparison. If it has outstanding principal, use a fuller debt and cash-flow model. Do not subtract a loan payoff from the gross sale value in this tool; that would make the two sides inconsistent.",
      "A period longer than expected usable life is flagged as incomplete. The calculator withholds a cheaper-option recommendation, monthly advantage and sensitivity results because later transportation is not modeled. Shorten the period or use a model that includes later transportation. Safety, mechanical condition, downtime, and reliability remain separate decisions.",
    ],
    faq: [
      {
        q: "Should I replace a car when repairs exceed half its value?",
        a: "That percentage is context, not a decision rule. Replacement also brings purchase costs, insurance changes, financing, and depreciation. Compare both paths over the same time.",
      },
      {
        q: "Why is the result different from a monthly payment comparison?",
        a: "A loan payment mixes principal and interest. This comparison already counts the purchase price and separately adds only interest through the selected years.",
      },
      {
        q: "What if I do not know resale values?",
        a: "Use a cautious personal estimate, mark it as uncertain, and compare another scenario. The result may be sensitive to these values.",
      },
    ],
    sources: ["aaaCosts"],
    related: "commute",
    relatedCopy: "Keeping the car? See what your work commute costs each year.",
  },
  rent: {
    intro:
      "Find a realistic monthly rent benchmark and the cash you’ll need before move-in, in one place.",
    guideTitle: "A rent you can cover is different from a move you can fund.",
    guide: [
      "Income percentages make a useful starting comparison, but your take-home pay and existing commitments determine the room in your monthly budget. Include tenant-paid utilities, renters insurance, parking, and other recurring housing costs.",
      "Move-in cash follows a different calendar. A deposit, application fee, last month’s rent, moving truck, and utility setup may all be due before your first regular monthly payment. Enter each amount from your actual lease or estimate.",
      "Ask which fees are refundable, which credits apply before move-in, and whether rent is prorated. This tool does not assume security-deposit laws or decide which charges a landlord may legally collect.",
    ],
    formula: [
      "Gross monthly income = annual income ÷ 12, or hourly pay × hours/week × working weeks/year ÷ 12.",
      "Rent-only benchmark = max(0, gross monthly × benchmark percentage − non-rent housing costs).",
      "Cash-flow rent ceiling = take-home pay − debt − essentials − savings target − non-rent housing costs.",
      "Move-in cash = rent due + deposits + fees + last month’s rent + pet rent + moving/setup − credits, with cash due floored at $0.",
    ],
    assumptions: [
      "The 30% total-housing figure is a comparison benchmark, not a legal limit or landlord approval. The 25% comparison is an editorial planning reference.",
      "Take-home pay is optional. No tax rate is invented when it is blank. A negative cash-flow ceiling or remaining budget is preserved as a shortfall.",
      "Calendar proration includes the move-in day and all days through month-end. The 30-day convention uses a 30-day month and treats the 31st as day 30. Your lease may use another method; custom amount is available.",
      "Credits are capped at modeled costs for cash due. Extra credits are reported without assuming a refund. Utility deposits are included in setup costs and may be refundable under their own terms.",
    ],
    faq: [
      {
        q: "Does the 30% benchmark include utilities?",
        a: "Our total-housing comparison includes the non-rent housing expenses you enter, so the rent-only amount is lower than 30% of income when those expenses are present.",
      },
      {
        q: "Can I leave take-home income blank?",
        a: "Yes. You will still see income-based benchmarks and move-in cash. Cash-flow results remain unavailable until you enter take-home income.",
      },
      {
        q: "What does the cash-flow ceiling mean?",
        a: "It is what remains for rent after the specific commitments you entered. It is not a recommended rent, and omitted expenses can make it too optimistic.",
      },
    ],
    sources: ["hudBurden"],
    related: "commute",
    relatedCopy: "Moving farther away to save on rent? Check the commute cost first.",
  },
  electricity: {
    intro:
      "See what your appliances cost to run, compare energy use, and put your own electricity rate to work.",
    guideTitle: "Choose the right model before trusting the number.",
    guide: [
      "Wattage describes power at a point in time. Energy depends on how long that power is drawn. A constant-wattage device fits the watts-times-hours model; a refrigerator that cycles on and off often does not.",
      "For an EnergyGuide label, enter annual kWh rather than its printed annual dollars. The label’s dollar estimate uses a reference energy price. Applying your own bill rate to its kWh makes the estimate more relevant to you.",
      "A whole-home list is a sum of the appliances you entered. It is not a complete bill forecast. Unlisted devices, standby use, fixed charges, taxes, tiered rates, and time-of-use pricing can explain the difference.",
    ],
    formula: [
      "Monthly kWh = watts ÷ 1,000 × hours/day × days/month × quantity. Explicit monthly schedules are multiplied by 12 for annual results.",
      "Weekly annual kWh = watts ÷ 1,000 × hours/day × days/week × (365.2425 ÷ 7) × quantity. Monthly average = annual ÷ 12.",
      "EnergyGuide annual kWh = label annual kWh × quantity.",
      "Energy cost = kWh × rate in cents ÷ 100. Household costs are summed before display rounding.",
    ],
    assumptions: [
      "Example heater and EnergyGuide values come from the product’s worked examples. They are not measured device specifications or a catalog of typical appliance wattages.",
      `State rates are EIA residential averages for ${eiaPeriodLabel}, released ${eiaReleaseLabel}. They are averages, not your utility tariff. Prefer a current bill.`,
      "A 30-day monthly schedule annualizes to 360 operating days. A seven-day weekly schedule uses 365.2425 days. These are intentionally different conventions.",
      "Comparing an alternative shows modeled energy savings only. Purchase price, disposal, installation, service life, and manufacturing impacts are excluded.",
    ],
    faq: [
      {
        q: "Should I run a refrigerator at its wattage for 24 hours?",
        a: "Usually that would overstate constant power draw because the compressor cycles. Use annual label kWh or a suitable electricity meter measurement when possible.",
      },
      {
        q: "Where do I find my electricity rate?",
        a: "Your bill may show a price per kWh or energy charges and kWh used. Use an all-in variable rate that matches the charges you want to model; fixed monthly charges are excluded.",
      },
      {
        q: "Why do monthly and weekly schedules differ?",
        a: "An explicit 30-day monthly schedule repeats 12 times. A weekly schedule averages over a 365.2425-day year. Choose the convention that best describes your usage.",
      },
    ],
    sources: ["eiaElectricity", "eiaMeasuring", "energyGuide"],
    related: "rent",
    relatedCopy: "Planning a move? Include utilities in your rent and move-in budget.",
  },
  commute: {
    intro:
      "Compare office schedules with fuel, parking, tolls, vehicle wear, and the time you spend getting there.",
    guideTitle: "Your workweek has a travel budget.",
    guide: [
      "Fuel is only one part of commuting. Parking and tolls can outweigh gas, and a mileage-based maintenance allowance makes wear visible. The annual result reflects your office days and working weeks, not a generic five-day year.",
      "Time has value even when no bill arrives. Assign an hourly value if that helps you compare schedules, but keep it separate from cash expenses. The combined figure is a decision aid, not additional money leaving your bank account.",
      "For a job offer, enter the increase in take-home pay and the proposed office days. This isolates the schedule effect on the same route. To compare a different location, save a second scenario with that location’s distance, parking, and travel time.",
    ],
    formula: [
      "Office days/year = office days/week × working weeks/year. Annual miles = one-way distance × 2 × office days/year.",
      "Fuel = annual miles ÷ MPG × gas price. Parking and tolls = daily amount × office days/year. Wear allowance = annual miles × cost/mile.",
      "Direct annual cost = fuel + parking + tolls + wear − employer reimbursement, with reimbursement capped at modeled expenses.",
      "Annual commute hours = one-way minutes × 2 × office days/year ÷ 60. Time value = annual hours × assigned hourly value.",
    ],
    assumptions: [
      "Working weeks, gas price, and default usage values are examples. Replace them with your own data. The default $0.10 a mile for wear is an example; AAA’s 2026 average for new vehicles is $0.117.",
      "The model excludes fixed insurance, financing, depreciation, lunch, childcare, and tax consequences. Wear is an allowance, not an immediate out-of-pocket bill.",
      "Employer benefit is an annual reimbursement, held constant across office-day scenarios and capped at modeled cost. Unused benefit is reported; no cash surplus is assumed.",
      "Transit comparison uses 12 monthly fares and the same annual office days for travel time. No employer reimbursement is assumed for transit. Job-offer income is an after-tax estimate.",
    ],
    faq: [
      {
        q: "Why not just use the IRS mileage rate?",
        a: "That rate is designed for specified tax purposes. It is not a measurement of your fuel, parking, tolls, or commuting expenses.",
      },
      {
        q: "Are time costs included in the main number?",
        a: "No. Direct costs are the headline. The value you assign to commuting time is shown separately and then combined in a secondary comparison.",
      },
      {
        q: "Can I compare fully remote work?",
        a: "Yes. Choose zero office days. The modeled trip costs and commute time become zero; this does not estimate home-office expenses.",
      },
    ],
    sources: ["aaaCosts", "irsMileage"],
    related: "rent",
    relatedCopy: "Considering a place closer to work? See what rent fits your budget.",
  },
  trip: {
    intro:
      "Work out the gas for one trip from the miles, your car’s MPG and a dated EIA gas price, then split it between the people in the car.",
    guideTitle: "Gas money is easier to agree on before the drive.",
    guide: [
      "Your map app gives the miles, but not how many gallons the trip will burn. Miles divided by MPG gives the gallons; gallons times the price per gallon gives the gas cost. That is all this calculator does, and it shows each step.",
      "The split is a choice. You can divide the gas among everyone, the driver included, or let the passengers cover it because the driver brings the car. The calculator shows both, so the group can agree on one before anyone fills up.",
      "The price matters as much as the MPG. The calculator opens on EIA’s latest weekly U.S. average and lets you choose one of EIA’s regional averages, or one of the nine states and ten cities it reports, for the same week, each labeled with its date. On a long drive you’ll buy gas in more than one place, so use the average for the area where you’ll fill up most, or type the price you expect.",
    ],
    formula: [
      "Miles driven = one-way miles × 2 for a round trip, or one-way miles for a one-way trip.",
      "Gallons = miles driven ÷ MPG. Gas cost = miles driven ÷ MPG × price per gallon (the same fuel formula the commute and car calculators use).",
      "Trip total = gas cost + tolls and parking entered for the whole trip.",
      "Each share = trip total ÷ people paying, where people paying = everyone in the car, or everyone except the driver.",
      "Cost per mile = price per gallon ÷ MPG. Miles per $20 = $20 ÷ price per gallon × MPG.",
    ],
    assumptions: [
      "You type the miles; the calculator doesn’t plan routes, check distances or add detours.",
      "One MPG and one price apply to the whole trip. Real fuel economy changes with speed, load, terrain and weather, and prices change along the way.",
      "EIA’s weekly prices are averages of Monday retail prices for an area, with all taxes included. They are not the price at a particular station, and they are updated once a week.",
      "Only gas and the tolls or parking you enter are counted. Wear, maintenance, insurance, depreciation, food and lodging are not. No IRS mileage rate is used.",
      "Amounts keep full precision until display; shares are rounded to the cent.",
    ],
    faq: [
      {
        q: "Should the driver pay a share of the gas?",
        a: "There is no rule; it is the group’s choice. Splitting among everyone treats the drive as shared travel. Letting passengers cover the gas recognizes that the driver supplies the car and its wear. The calculator shows both amounts side by side.",
      },
      {
        q: "Why not charge the IRS mileage rate?",
        a: "The IRS standard mileage rates are tax figures for business, medical, military moving and charity deductions. They are not what the gas for a trip costs. If your group also wants to share the wear on the car, agree on an amount openly; this calculator counts gas, tolls and parking only.",
      },
    ],
    sources: ["eiaGasoline", "epaRatings", "efficientDriving", "irsMileage"],
    related: "commute",
    relatedCopy: "Driving the same route every workday? See what the commute costs in a year.",
  },
  salary: {
    intro:
      "Convert pay between an hourly wage, a paycheck and a yearly salary, before tax, from the hours you work and the weeks you’re paid.",
    guideTitle: "A pay rate means little until the hours are fixed.",
    guide: [
      "$20 an hour is $41,600 a year only at 40 hours for 52 paid weeks. Change either number and the yearly pay changes with it: two unpaid weeks take $1,600 off, and a 32-hour week takes a fifth. The calculator asks for both, and shows the same wage at other weekly hours.",
      "A salary works the other way. It stays the same whether you work 40 hours or 50, so the more you work, the less each hour pays. Paid vacation and holidays do the opposite: you’re paid for weeks you don’t work, so each hour you do work pays more. Unpaid time the job takes, such as unpaid extra hours or a long commute, lowers it again.",
      "Overtime is where hourly and salaried pay part ways. Federal law requires at least time and a half for hours over 40 in a workweek for covered employees who aren’t exempt, and being paid a salary doesn’t by itself make a job exempt. The calculator adds federal overtime to hourly pay when you ask it to, and says what it can’t decide.",
    ],
    formula: [
      "From an hourly rate: yearly pay = rate × hours a week × paid weeks a year (the same formula the rent calculator uses for hourly income).",
      "With federal overtime: yearly pay = rate × hours × paid weeks + rate × 0.5 × hours over 40 × weeks worked (paid weeks − paid weeks off). Paid weeks off count at the straight rate, with no overtime.",
      "From a paycheck: yearly pay = weekly pay × paid weeks, pay every two weeks × 26, pay twice a month × 24, or monthly pay × 12.",
      "Per paid hour = yearly pay ÷ (hours a week × paid weeks). Per month = yearly ÷ 12; every two weeks = yearly ÷ 26; twice a month = yearly ÷ 24. Per day = yearly ÷ paid weeks ÷ 5.",
      "Per hour you actually work = yearly pay ÷ ((hours a week + unpaid hours) × (paid weeks − paid weeks off)).",
      "On a 2,080-hour year = yearly pay ÷ 2,080 (40 hours × 52 weeks), for comparison only.",
    ],
    assumptions: [
      "All amounts are before tax and deductions. The calculator doesn’t estimate income tax, Social Security, Medicare or take-home pay.",
      "Every paid week has the same hours. Federal overtime is counted week by week, and hours can’t be averaged across weeks.",
      "The overtime option applies the federal rule to hourly pay only. State rules, employer policies, shift premiums and bonuses aren’t modeled, and the calculator doesn’t decide whether a job is exempt.",
      "Pay every two weeks, twice a month and per month are averages of the yearly pay; real paychecks can differ when hours or paid weeks change.",
      "Amounts keep full precision until display and are rounded to the cent.",
      "The 2,080-hour line is a comparison only. Federal pay uses 2,087 hours (OPM, 5 U.S.C. 5504(b)); this calculator divides by the hours and paid weeks you enter.",
    ],
    faq: [
      {
        q: "Does this calculator work out my take-home pay?",
        a: "No. Every amount is before tax and deductions, because taxes depend on your filing status, state, other income and benefits. The IRS Tax Withholding Estimator works out federal withholding from your pay stub; your pay stub shows the actual deductions.",
      },
      {
        q: "Is a salaried job always exempt from overtime?",
        a: "No. The Department of Labor says exemption generally requires both a salary of at least $684 a week and meeting job-duties tests, and that job titles don’t decide exempt status. This calculator doesn’t decide it; the overtime option applies to hourly pay.",
      },
    ],
    sources: ["dolOvertime", "dolSalaryLevel", "dolExemption", "opmDivisor", "irsWithholding"],
    related: "commute",
    relatedCopy:
      "Does the job come with a commute? See what it costs in a year, in money and time.",
  },
};
