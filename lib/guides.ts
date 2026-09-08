import type { ToolId } from "./catalog";

type Guide = {
  slug: string;
  tool: ToolId;
  title: string;
  heading: string;
  description: string;
  intro: string;
  cta: string;
  published: string;
  sections: {
    id: string;
    heading: string;
    paragraphs: string[];
    checklist?: string[];
    sourceIndexes?: number[];
  }[];
  sources: { title: string; url: string; context: string }[];
};

export const guides: Guide[] = [
  {
    slug: "apartment-move-in-costs",
    tool: "rent",
    title: "Apartment Move-In Costs: Cash to Budget Before You Sign",
    heading: "How much money do you need to move into an apartment?",
    description:
      "Add upfront rent, deposits, fees and moving costs. Use a payment checklist and a worked example to plan your apartment move-in cash and monthly budget.",
    intro:
      "Add the rent due before move-in, deposits, fees and setup costs, then subtract applicable credits. Use your written quote and lease: a monthly rent you can afford may still require more upfront cash than you have available.",
    cta: "Calculate my move-in cash",
    published: "2026-09-08",
    sections: [
      {
        id: "written-quote",
        heading: "Start with the written quote and payment dates",
        paragraphs: [
          "Ask for an itemized list before adding the numbers. Record the amount, due date, whether the payment is refundable, and whether it will be credited toward another charge. Do not assume every property collects first and last month's rent or charges the same fees.",
          "Use separate date groups for application, lease signing and receiving the keys, according to the actual quote. A payment you already made still belongs in your full moving budget, but it should not be counted again as money still due.",
        ],
        checklist: [
          "First month's rent or the stated prorated amount; last month's rent only if required.",
          "Security, pet, parking and utility deposits, with their stated refund conditions.",
          "Application, administration, holding and pet fees, including any written credit arrangement.",
          "Moving, utility setup, upfront insurance and other purchases you actually plan to make.",
          "Concessions and credits: the amount, the date they apply and the charge they offset.",
        ],
      },
      {
        id: "deposits-and-fees",
        heading: "Separate cash tied up from money spent",
        paragraphs: [
          "A refundable deposit uses cash now even though some or all may be returned later. Keep that amount separate from fees and moving expenses when interpreting the total. Do not treat a possible future refund as money available to pay this month's bills.",
          "The calculator groups security, pet and parking deposits together. A utility deposit can be entered in utility setup, so use your worksheet to track its refundability separately. Classifications in the tool are budgeting categories, not a legal decision about a particular charge.",
          "If a holding payment is credited toward rent or the security deposit, record the charge and the applicable credit consistently. Do not subtract the same credit twice. Local rules and individual agreements vary; check the current official rules for your jurisdiction before treating a fee as permitted.",
        ],
      },
      {
        id: "prorated-rent",
        heading: "Prorated rent is one line in the total",
        paragraphs: [
          "Under calendar-day proration, divide monthly rent by the actual days in the month, then multiply by occupied days. The calculator includes the move-in day. Its 30-day method is a different convention; use the method or custom amount specified by your agreement.",
          "Check whether the next full month's rent is also due before key pickup. Proration can reduce the partial-month payment without reducing every other upfront charge. The example below intentionally uses only three line items so you can inspect the arithmetic.",
        ],
      },
      {
        id: "cash-buffer",
        heading: "Check both your remaining cash and monthly budget",
        paragraphs: [
          "Subtract the cash still due from the moving funds actually available. If you want to preserve a reserve, subtract your own reserve target too. A negative remainder is the amount you still need to find or remove from the plan; the calculator does not choose a reserve target for you.",
          "Then check the ongoing payment: rent plus utilities, renters insurance, parking and other recurring charges. First-month pet rent in the upfront section does not automatically add ongoing pet rent; include the recurring amount in other monthly housing costs.",
          "A percentage of gross income is a comparison benchmark. HUD's housing-cost definitions include utilities in gross rent, but a benchmark is not rental approval or proof that your personal budget works. Enter actual take-home pay, debt, essentials and savings to inspect the separate cash-flow ceiling.",
        ],
        sourceIndexes: [0],
      },
    ],
    sources: [
      {
        title: "HUD USER: housing-cost definitions",
        url: "https://www.huduser.gov/portal/worstcase.html",
        context:
          "Context for housing costs including utilities and income-based benchmarks. It does not specify the fees or deposits in your lease.",
      },
    ],
  },
  {
    slug: "salary-increase-vs-longer-commute",
    tool: "commute",
    title: "How Much of a Raise Is Worth a Longer Commute?",
    heading: "Is a higher salary worth a longer commute?",
    description:
      "Compare the take-home raise with additional commuting expenses and hours. Work through a checked example and find the cash increase needed to break even.",
    intro:
      "Subtract the additional commuting expense from the change in take-home pay. Then count the extra travel hours separately. A larger salary can leave a smaller cash gain than you expect, and the value of your time is a separate choice.",
    cta: "Compare commute costs and office days",
    published: "2026-09-08",
    sections: [
      {
        id: "take-home",
        heading: "Start with the change in take-home pay",
        paragraphs: [
          "Use the annual amount you expect to receive after payroll deductions, rather than applying the full advertised salary increase to your spending budget. Ask for the relevant payroll or benefits details when comparing an offer; this calculator does not estimate your personal taxes.",
          "Compare matching periods. A monthly take-home change needs to be annualized before comparing it with an annual commute cost. Consider benefit contributions, unpaid time and differences in working weeks separately when they are relevant; do not silently assume the jobs are otherwise identical.",
        ],
      },
      {
        id: "additional-cost",
        heading: "Compare the additional cost, not the entire new commute",
        paragraphs: [
          "Calculate each route's annual fuel, parking, tolls and chosen mileage-based wear allowance, after applicable reimbursement. Subtract the current commute cost from the proposed commute cost. Subtract that difference from the take-home change to find the remaining annual cash gain.",
          "For this model, cash break-even is the additional annual commuting expense. If the new route costs less, some reduction in take-home could be offset by that saving. Fixed car ownership costs do not automatically disappear when you drive fewer days.",
          "Use actual personal expense assumptions. A tax mileage allowance serves a different purpose and is not automatically the cost of your commute.",
        ],
        sourceIndexes: [0],
      },
      {
        id: "extra-hours",
        heading: "Keep travel time separate from cash",
        paragraphs: [
          "Annual travel hours equal round-trip minutes multiplied by office days per year, divided by 60. Compare both jobs over their actual schedules. An extra ten minutes each way is twenty extra minutes per office day.",
          "When additional hours are positive, divide the remaining cash gain by those additional hours to understand what the raise leaves per extra commute hour. This is a comparison metric, not your wage. With no added hours, that division is not useful; with fewer hours, show time saved instead.",
          "You can also choose a personal value per hour and compare it with the result. Keep that preference visible: assigning time a dollar value does not turn it into a cash expense.",
        ],
      },
      {
        id: "use-tool",
        heading: "Use the current tool within its comparison limits",
        paragraphs: [
          "The built-in job-offer option changes office days on the same route. Enter the annual take-home increase and proposed days to reproduce the example below. If the workplace changes, save a separate scenario with its own distance, time and costs, then subtract the two annual results as described above.",
          "The transit option currently assumes twelve monthly passes. Review that assumption if you buy passes only during some months. Office meals, clothing, childcare, benefits and job satisfaction are not included unless you explicitly account for them outside the modeled commute.",
          "Before deciding, check journey reliability and your actual schedule. A result under one set of assumptions can change if parking costs more, reimbursement ends or the required office days increase.",
        ],
      },
    ],
    sources: [
      {
        title: "IRS: standard mileage rates",
        url: "https://www.irs.gov/tax-professionals/standard-mileage-rates",
        context:
          "Tax-purpose reference. No IRS rate is used as a personal commute-cost estimate in this example.",
      },
    ],
  },
  {
    slug: "repair-car-or-replace",
    tool: "car",
    title: "Is Your Car Worth Repairing? Compare Ownership Costs",
    heading: "When should you repair your car or replace it?",
    description:
      "Compare the repair quote with a realistic replacement over the same period. Check remaining life, running costs and uncertain resale values with a worked example.",
    intro:
      "Compare the full cost of keeping the car with the full replacement alternative over a realistic shared period. A repair bill compared with the car's value is useful context, but it does not include everything you would spend on another vehicle.",
    cta: "Compare repair and replacement costs",
    published: "2026-09-08",
    sections: [
      {
        id: "gather-quotes",
        heading: "Collect assumptions for both alternatives",
        paragraphs: [
          "Get a written repair quote that identifies the work included and ask about the car's likely usable life after the repair. Use a specific replacement budget, acquisition fees and realistic running costs. An expensive new replacement is not the only alternative; a used car can have its own maintenance and financing tradeoffs.",
          "The current car's sale proceeds belong on the replacement side. Ending vehicle values reduce the modeled net cost of each alternative. These are comparison costs, not a month-by-month bank balance.",
        ],
        checklist: [
          "Repair quote and other known near-term repairs.",
          "Current sale value and expected ending value if kept.",
          "Replacement purchase price, fees and ending value.",
          "Annual mileage, fuel economy and gas price for both cars.",
          "Maintenance, insurance and relevant financing charges.",
        ],
      },
      {
        id: "fair-horizon",
        heading: "A fair comparison needs a realistic time period",
        paragraphs: [
          "If the repaired car is expected to last one year, a three-year keep-versus-replace comparison is incomplete unless it also accounts for transportation after that first year. The calculator labels this comparison incomplete and withholds a cheaper-option recommendation and sensitivity results. It does not add that later replacement automatically. Shorten the horizon or use a fuller model that includes later transportation.",
          "The current comparison also assumes no outstanding principal balance on the existing vehicle. If you still owe principal, account for that debt consistently in a fuller model. Do not simply subtract the payoff from the sale-value input: that can make the two alternatives inconsistent.",
          "Safety, mechanical condition, recurring disruption and dependable transportation remain separate considerations. An apparently cheaper modeled option is not a diagnosis or a guarantee that the car will last.",
        ],
      },
      {
        id: "repair-threshold",
        heading: "Ask what would change the result",
        paragraphs: [
          "For a valid comparison with every other input held constant, adding one dollar to the current repair quote adds one dollar to keeping cost. The current quote plus the displayed repair advantage therefore gives a break-even quote under those assumptions. It is not a universal repair limit.",
          "Try a higher future repair estimate and less favorable resale values. Change one assumption at a time to see its effect, then consider whether several uncertainties could occur together. Fixed sensitivity examples are demonstrations, not assigned probabilities.",
          "The default example below uses a three-year life and three-year horizon. Its figures are illustrative, not market averages, and should be replaced with your quotes.",
        ],
      },
      {
        id: "financing",
        heading: "Avoid confusing the payment with ownership cost",
        paragraphs: [
          "A loan payment includes principal and interest. The calculator already counts purchase price and adds interest through the modeled period, so adding every loan payment again would count principal twice. Review the loan assumptions and ending values before comparing the totals.",
          "Use the result to identify which quote or assumption deserves another check. Edmunds also discusses nonfinancial reasons a driver may replace an older car; those considerations should remain visible alongside the arithmetic.",
        ],
        sourceIndexes: [0],
      },
    ],
    sources: [
      {
        title: "Edmunds: Should I Fix Up or Trade Up My Old Car?",
        url: "https://www.edmunds.com/car-maintenance/fix-up-or-trade-up.html",
        context:
          "Automotive decision context; article by Ronald Montoya, January 26, 2024. The numerical example here uses RealCostTools' own documented model.",
      },
    ],
  },
  {
    slug: "energyguide-appliance-cost",
    tool: "electricity",
    title: "Use EnergyGuide kWh to Compare Appliance Electricity Costs",
    heading: "Turn annual appliance kWh into your own electricity cost",
    description:
      "Use annual EnergyGuide kWh, your electricity rate and appliance quantity to compare operating costs. See a checked savings example and simple payback limits.",
    intro:
      "Multiply an appliance's annual electricity use in kWh by your price per kWh in dollars. Use the same rate and quantity for both alternatives so the difference reflects their estimated energy use.",
    cta: "Calculate appliance operating costs",
    published: "2026-09-08",
    sections: [
      {
        id: "read-label",
        heading: "Use energy consumption, not just the label's dollar figure",
        paragraphs: [
          "EnergyGuide's operating-cost figure uses specified usage assumptions and a reference energy price. The FTC explains that your actual cost depends on how you use the appliance and your local price. Where annual electricity consumption is available, use that kWh value with your own rate.",
          "Use the same class of appliance and comparable capacity when interpreting the alternatives. The arithmetic can compare any two energy figures, but a smaller appliance may not meet the same household need.",
        ],
        sourceIndexes: [0],
      },
      {
        id: "units",
        heading: "Check cents, dollars and quantity",
        paragraphs: [
          "A rate of 20 cents per kWh is $0.20 per kWh. An appliance using 500 kWh per year therefore costs $100 per year at that rate. Enter 20 in this calculator's cents field, not 0.20.",
          "Multiply per-appliance energy by the number of units. If a figure already represents a combined total for several appliances, enter that combined figure with quantity one rather than multiplying it again.",
          "Power in watts describes a rate of energy use; kWh describes energy over time. For equipment that cycles on and off, continuous nameplate power can be a poor approximation of annual consumption. Use annual energy information or a supported measurement rather than assuming full power all day.",
        ],
        sourceIndexes: [1],
      },
      {
        id: "rate",
        heading: "Choose a rate that matches the question",
        paragraphs: [
          "Your bill or utility plan is more relevant to your household than a state average. The calculator's dated state rates are reference estimates. It does not assign usage to time-of-use periods or reproduce every tariff component.",
          "Fixed monthly charges generally are not changed by choosing one appliance over another. Keep them separate when comparing incremental operating costs. If your usage moves between pricing tiers or times, this single-rate model is an approximation.",
        ],
      },
      {
        id: "replacement",
        heading: "Operating savings are only part of replacement payback",
        paragraphs: [
          "Subtract the alternative's annual operating cost from the current appliance's cost. The current tool compares an alternative annual-kWh figure with the first appliance entered, using the same quantity. Name that first row clearly before interpreting the comparison.",
          "To calculate simple payback separately, divide the extra installed purchase cost by positive annual operating savings. With no positive savings, there is no operating-cost payback under those assumptions. The tool does not currently take an installed-price input.",
          "Simple payback does not include financing, maintenance, disposal, remaining life or future rate changes. A positive annual saving is not by itself a reason to replace a working appliance. Use the example to understand the scale of savings, then compare the actual purchase alternatives.",
        ],
      },
    ],
    sources: [
      {
        title: "FTC: How to use the EnergyGuide label",
        url: "https://consumer.ftc.gov/articles/how-use-energyguide-label-shop-home-appliances",
        context:
          "August 2022 guidance on label estimates and differences in actual use and local prices.",
      },
      {
        title: "EIA: Measuring electricity",
        url: "https://www.eia.gov/energyexplained/electricity/measuring-electricity.php",
        context:
          "Definitions of power and energy units. Numerical examples here use an illustrative 20 cents/kWh rate.",
      },
    ],
  },
];

export function guideForTool(id: ToolId) {
  return guides.find((guide) => guide.tool === id)!;
}
