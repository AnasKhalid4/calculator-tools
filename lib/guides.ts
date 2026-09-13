import { electricityStateGuide } from "./electricity-state-guide";
import { fiveDayRtoGuide } from "./five-day-rto-guide";
import type { ToolId } from "./catalog";

export type Guide = {
  slug: string;
  tool: ToolId;
  title: string;
  heading: string;
  description: string;
  intro: string;
  cta: string;
  ctaNote?: string;
  published: string;
  reviewed?: string;
  introSourceIndexes?: number[];
  exampleId?: "commuter-benefit" | "electricity-rates" | "five-day-rto";
  image: {
    src: string;
    alt: string;
    caption: string;
    width: number;
    height: number;
  } | null;
  sections: {
    id: string;
    heading: string;
    paragraphs: string[];
    checklist?: string[];
    sourceIndexes?: number[];
    example?: boolean;
    table?: {
      caption: string;
      headers: string[];
      rows: string[][];
      notes: string[];
    };
    links?: { href: string; label: string }[];
  }[];
  sources: { title: string; url: string; context: string }[];
};

export const guides: Guide[] = [
  fiveDayRtoGuide,
  electricityStateGuide,
  {
    slug: "apartment-move-in-costs",
    image: {
      src: "/images/guides/apartment-move-in-costs.webp",
      alt: "Moving boxes beside a lease agreement, apartment keys, a calculator, and receipts.",
      caption: "Plan move-in cash using your lease, itemized fees, and moving expenses.",
      width: 1672,
      height: 941,
    },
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
    image: {
      src: "/images/guides/salary-increase-vs-longer-commute.webp",
      alt: "A job offer and cash beside rush-hour traffic, with signs comparing higher salary and a longer commute.",
      caption: "Compare the take-home raise with extra travel costs and time.",
      width: 1672,
      height: 941,
    },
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
          "If an offer includes commuter assistance, separate employer funding from your own salary reduction. Do not add a tax benefit again if it is already included in your take-home estimate.",
        ],
        links: [
          {
            href: "/guides/commuter-benefit-pretax-savings",
            label: "Understand pre-tax commuter benefits and employer funding",
          },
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
    image: {
      src: "/images/guides/repair-car-or-replace.webp",
      alt: "An older car with its hood open beside a newer car, with repair and purchase estimates on a workbench.",
      caption:
        "Illustrative repair and replacement costs; use your own quotes. The guide's worked example uses separate figures.",
      width: 1672,
      height: 941,
    },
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
    image: {
      src: "/images/guides/energyguide-appliance-cost.webp",
      alt: "Two refrigerators with illustrative annual energy labels of 400 and 650 kWh, compared at 16 cents per kWh.",
      caption:
        "Illustration: at $0.16/kWh, 400 kWh costs $64/year and 650 kWh costs $104/year. The guide's worked example uses separate figures.",
      width: 1672,
      height: 941,
    },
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
        links: [
          {
            href: "/guides/electricity-rates-by-state-2026",
            label:
              "Compare electricity price increases by state and separate rate changes from usage",
          },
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
  {
    slug: "commuter-benefit-pretax-savings",
    tool: "commute",
    title: "2026 Commuter Benefits: $340 Limits and Tax Savings",
    heading: "2026 commuter benefits: the $340 limits and how to estimate your savings",
    description:
      "Understand the 2026 commuter-benefit limits, separate employer funding from pre-tax pay, and estimate savings without confusing tax benefits with transit costs.",
    intro:
      "For 2026, the U.S. federal monthly exclusion is $340 for transit passes and qualifying commuter-vehicle transportation combined, with a separate $340 limit for qualified parking. If you fund the benefit through salary reduction, your saving comes from the taxes avoided on eligible wages. The amount deducted still pays for transportation. Employer-funded assistance is a separate contribution toward your costs.",
    cta: "Check my commute and transit costs",
    published: "2026-09-12",
    reviewed: "2026-09-12",
    introSourceIndexes: [0, 1],
    exampleId: "commuter-benefit",
    image: {
      src: "/images/guides/commuter-benefit-pretax-savings.webp",
      width: 1672,
      height: 941,
      alt: "2026 commuter-benefit illustration showing a train, parking, a calculator and separate $340 transit and parking limits.",
      caption:
        "Illustration of the separate 2026 monthly exclusion limits for eligible transit and qualified parking. These limits are not guaranteed tax savings.",
    },
    sections: [
      {
        id: "higher-limit",
        heading: "What the higher 2026 limit actually changes",
        paragraphs: [
          "The monthly limit increased from $325 in 2025 to $340 in 2026. That provides up to $15 more exclusion capacity per month in each category. It does not provide $15 of guaranteed tax savings.",
          "Transit and qualifying commuter-vehicle transportation share one limit. Qualified parking has a separate limit.",
        ],
        sourceIndexes: [0, 9],
        table: {
          caption: "The effect of the ceiling increase alone",
          headers: ["Question", "What the limit means"],
          rows: [
            [
              "Does the higher ceiling change a $200 monthly qualifying purchase?",
              "It fits below both ceilings. The ceiling increase itself creates no additional exclusion for that purchase.",
            ],
            [
              "How much additional exclusion capacity is available?",
              "Up to $15 per month per category, subject to qualifying benefits and plan arrangements.",
            ],
            [
              "What does that represent over twelve months?",
              "Up to $180 of additional excluded amount per category, not $180 of tax savings.",
            ],
          ],
          notes: [],
        },
      },
      {
        id: "what-drives-saving",
        heading: "Separate employer money from your own contribution",
        paragraphs: [
          "An employer contribution supplies employer money toward the benefit. An employee salary reduction exchanges your wages for qualifying transportation benefits. Your employee tax saving is the tax avoided because those wages were properly excluded.",
          "An employer contribution that replaces a purchase you would otherwise make relieves that expense. Moving your own wages into a commuter account does not create an equally large employer subsidy.",
          "Employer and employee funding share the applicable exclusion limit within the category. Before selecting an election, record the following amounts.",
        ],
        table: {
          caption: "Information to establish before choosing an election",
          headers: ["Item", "Where to obtain it"],
          rows: [
            [
              "Qualifying purchase price for the month",
              "Your fare, parking price or purchase record",
            ],
            ["Employer contribution toward that purchase", "Employer benefit documents"],
            ["Amount you must fund", "Purchase price and confirmed employer funding"],
            ["Existing usable account balance", "Benefit account"],
            ["Remaining exclusion capacity", "Payroll or benefit administrator"],
            ["Permitted new election and deadline", "Employer plan"],
          ],
          notes: [
            "An existing balance may reduce the new contribution you need. Check how your plan applies that balance.",
          ],
        },
        sourceIndexes: [1, 2],
      },
      {
        id: "eligible-expenses",
        heading: "What expenses and employees qualify",
        paragraphs: [
          "Qualification depends on the federal definitions and the arrangement providing the benefit.",
        ],
        checklist: [
          "Transit: qualifying passes, tokens, farecards, vouchers and similar fare items.",
          "Commuter vehicles: vehicles meeting the applicable seating and use requirements; sharing a ride alone does not establish qualification.",
          "Parking: certain workplace and connecting-trip parking; residential parking is excluded.",
          "Fuel and tolls: ordinary solo-driving fuel and tolls are outside these qualified transportation categories.",
          "Rideshares: a provider’s name does not establish eligibility. The transportation must meet the relevant definition.",
          "Self-employed individuals and certain owners, including more-than-2% S-corporation shareholders, face eligibility restrictions.",
          "The federal exclusion for qualified bicycle-commuting reimbursements was permanently eliminated for tax years beginning after 2025.",
        ],
        sourceIndexes: [1, 2],
      },
      {
        id: "calculate-budget-effect",
        heading: "How to estimate the tax saving",
        paragraphs: [
          "First establish the employee wages that will actually be excluded. Then identify the taxes that would otherwise apply to those wages.",
          "For a simple case in which the same rates apply throughout the excluded amount:",
          "Estimated employee tax saving = excluded employee wages × applicable employee tax rates.",
          "This shortcut requires unchanged relevant deductions and credits and no crossed tax threshold. Otherwise, compare the relevant tax calculations before and after the exclusion.",
          "A marginal income-tax rate applies to the affected layer of taxable income. It is not necessarily the rate applying to every dollar you earn. Do not count the employer’s payroll-tax share as your personal saving.",
        ],
        table: {
          caption: "Check each tax component separately",
          headers: ["Tax component", "What needs checking"],
          rows: [
            [
              "Federal income tax",
              "The affected taxable-income layers and relevant deductions or credits",
            ],
            [
              "Social Security",
              "Whether the excluded wages would otherwise be taxed below the annual maximum",
            ],
            ["Regular Medicare", "Whether those wages would otherwise incur employee Medicare tax"],
            ["Additional Medicare Tax", "Whether the exclusion affects that liability"],
            [
              "State and local taxes",
              "Whether the benefit receives the relevant exclusion in your jurisdiction",
            ],
          ],
          notes: [],
        },
        sourceIndexes: [1, 3, 4, 5, 7],
      },
      {
        id: "worked-example",
        heading: "Worked example: a $200 monthly transit purchase",
        paragraphs: [
          "This fictional U.S. commuter buys a qualifying $200 monthly pass throughout the year and receives no employer transit subsidy. The fare is an authored example, not a quote from a transit agency.",
          "Open the commute calculator and expand “Compare transit or a job offer.” Enter $200 in “Monthly public transit fare,” then select “Calculate my estimate.” Read “Transit fare / year.” Leave the other opening inputs unchanged for this fare-only check.",
        ],
        example: true,
        sourceIndexes: [8],
      },
      {
        id: "payroll-tax-illustration",
        heading: "Separately calculated payroll-tax illustration",
        paragraphs: [
          "The following amounts are derived in this guide. They are not tax results produced by the commute calculator. Each amount applies only when the stated condition holds for the properly excluded employee wages.",
        ],
        table: {
          caption: "Conditional employee payroll-tax components on $200 of excluded wages",
          headers: ["Component", "Required condition", "Amount"],
          rows: [
            [
              "Social Security",
              "The entire $200 would otherwise incur employee Social Security tax, considering the annual maximum.",
              "$200 × 6.2% = $12.40",
            ],
            [
              "Regular Medicare",
              "The entire $200 would otherwise incur regular employee Medicare tax.",
              "$200 × 1.45% = $2.90",
            ],
            [
              "Combined regular payroll taxes",
              "Both conditions above apply.",
              "$12.40 + $2.90 = $15.30",
            ],
          ],
          notes: [
            "If the full $2,400 annual exclusion meets both conditions, the corresponding regular employee payroll-tax saving is $2,400 × 7.65% = $183.60.",
            "These amounts exclude federal income-tax effects, state/local taxes and Additional Medicare Tax. They are not the commuter’s complete personal tax saving.",
            "If annual Social Security wages remain above the 2026 $184,500 maximum both before and after the election, the annual Social Security saving is zero. Regular Medicare remains a separate component where applicable.",
          ],
        },
        sourceIndexes: [4, 5],
      },
      {
        id: "tool-boundaries",
        heading: "Keep the calculator result separate from tax and employer adjustments",
        paragraphs: [
          "Use the commute calculator to establish modeled transportation spending. Complete the benefit comparison separately using confirmed employer funding and applicable tax effects.",
        ],
        table: {
          caption: "Use the existing model within its limits",
          headers: ["Calculator behavior", "How to interpret it"],
          rows: [
            [
              "Transit fare is multiplied by 12",
              "Record your actual purchase schedule separately if you buy passes during fewer months.",
            ],
            [
              "Transit excludes employer reimbursement",
              "Account for employer transit funding separately.",
            ],
            [
              "Driving reimbursement reduces modeled driving expenses",
              "Do not enter employee salary reduction in this field. Reimbursement is capped at modeled driving expenses.",
            ],
            [
              "The job-offer input uses increased take-home pay",
              "Do not add a tax benefit again if it is already included in that take-home figure.",
            ],
            ["Time value is separate from cash spending", "Keep it separate from tax savings."],
          ],
          notes: [],
        },
        sourceIndexes: [8],
        links: [
          {
            href: "/tools/commute-cost#calculator",
            label: "Check my commute and transit costs",
          },
          {
            href: "/guides/salary-increase-vs-longer-commute",
            label: "Compare a salary increase with additional commuting costs",
          },
        ],
      },
      {
        id: "what-changes-answer",
        heading: "Carryover does not remove the monthly limit",
        paragraphs: [
          "Unused salary reductions may carry forward under your employer’s plan. A carried balance does not turn the monthly exclusion into an unrestricted annual allowance.",
          "The federal regulation includes an example of funds carrying into the next year while the applicable monthly limit continues to apply. It also restricts election timing and prohibits a plan from providing cash refunds of excess salary reductions merely because participation ends.",
          "Before changing contributions or leaving a job, establish how existing funds can be used, the deadline for changing the next election, which expenses and benefit periods remain eligible, and what happens to unused funds when participation ends.",
          "Avoid funding an account simply because there is room under the cap.",
        ],
        sourceIndexes: [6],
      },
      {
        id: "estimate-limits",
        heading: "Check fees, unused funds and the final tax result",
        paragraphs: [
          "A tax exclusion does not, by itself, establish the arrangement’s complete value to you. Check employee-paid charges and whether you will use the elected funds for qualifying purchases. For a comparison involving fees or unused funds, show those amounts separately rather than presenting the tax saving as the final budget gain.",
          "For a purchase funded entirely by your own election, with all elected funds used and no fees: effective purchase cost = purchase price − taxes avoided. Account for employer funding separately when it applies, and keep every amount in the same period.",
          "Income-tax withholding is a payment during the year. Your return reconciles those payments with your actual liability, including relevant deductions and credits. A payroll preview therefore does not establish the final annual income-tax benefit.",
          "Choose your election from the qualifying purchases you expect to make, the employer funding available and the balance you already hold. Confirm the plan’s deadline and payroll treatment. After the election takes effect, compare the deduction and resulting pay statement with the information you received.",
        ],
        sourceIndexes: [1, 7],
      },
    ],
    sources: [
      {
        title: "IRS: 2026 commuter-benefit limits",
        url: "https://www.irs.gov/pub/irs-drop/rp-25-32.pdf",
        context:
          "Revenue Procedure 2025-32, section 4.16, PDF page 19. Released October 9, 2025; U.S. federal limits for tax years beginning in 2026: $340 per month for combined transit and commuter-highway-vehicle transportation, separately $340 for qualified parking.",
      },
      {
        title: "IRS: Employer’s Tax Guide to Fringe Benefits",
        url: "https://www.irs.gov/publications/p15b",
        context:
          "Publication 15-B, 2026 edition, posted December 23, 2025. Table 2-1 and Qualified Transportation Benefits explain U.S. federal exclusions and compensation reduction agreements. Eligibility and plan requirements still apply.",
      },
      {
        title: "Federal law: qualified transportation benefits",
        url: "https://www.law.cornell.edu/uscode/text/26/132",
        context:
          "26 U.S.C. section 132(f)(1), (2), (4), (5) and (6), reproduced by Cornell LII. Current statutory text checked September 12, 2026; amendment history includes July 4, 2025. Definitions and combined-benefit rules only; use the IRS 2026 release for indexed dollar limits.",
      },
      {
        title: "IRS: how marginal income-tax brackets work",
        url: "https://www.irs.gov/filing/federal-income-tax-rates-and-brackets",
        context:
          "Undated explanatory text, checked September 12, 2026. Used only for the U.S. federal marginal-tax concept. The older numeric tables on this page are not used as 2026 thresholds.",
      },
      {
        title: "IRS: 2026 employee payroll taxes",
        url: "https://www.irs.gov/publications/p15",
        context:
          "Publication 15, 2026 edition, posted December 17, 2025; section 7. U.S. employee Social Security: 6.2%, taxable-wage limit $184,500. Regular employee Medicare: 1.45%, no wage-base limit. The section also explains Additional Medicare Tax withholding.",
      },
      {
        title: "Social Security Administration: annual taxable maximum",
        url: "https://www.ssa.gov/OACT/COLA/cbb.html",
        context:
          "Undated current reference checked September 12, 2026; explicit 2026 U.S. data. The annual Social Security taxable maximum is $184,500. Supports the limitation when wages remain above the maximum with and without an election.",
      },
      {
        title: "Federal regulation: elections, carryover and refunds",
        url: "https://www.law.cornell.edu/cfr/text/26/1.132-9",
        context:
          "26 CFR section 1.132-9, Q&A 9, 14(b)–(d) and 15, reproduced by Cornell LII. Regulation dated January 11, 2001; amendment history through October 20, 2006. Current text checked September 12, 2026. Historical dollar examples are not used as current limits.",
      },
      {
        title: "IRS: withholding and estimated tax for 2026",
        url: "https://www.irs.gov/publications/p505",
        context:
          "Publication 505, 2026 edition, posted April 3, 2026. Introduction, Expected Taxable Income and Expected Taxes and Credits explain payment reconciliation and U.S. federal tax estimation.",
      },
      {
        title: "RealCostTools: commute methodology",
        url: "https://realcosttools.online/methodology/commute",
        context:
          "Methodology reviewed September 5, 2026; model rechecked September 12, 2026. Transit uses 12 monthly fares and assumes no employer transit reimbursement. Tax consequences are excluded. The fictional fare example uses the same calculation engine as the tool.",
      },
      {
        title: "IRS: the increase from the 2025 to 2026 limits",
        url: "https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill",
        context:
          "IR-2025-103, October 9, 2025. U.S. federal monthly commuter-benefit and parking limits increase to $340 for 2026, up $15 from 2025. The $180 twelve-month difference is derived exclusion capacity, not tax savings. Checked September 12, 2026.",
      },
    ],
    ctaNote:
      "Estimate transportation spending. The calculator does not calculate your personal commuter-benefit taxes.",
  },
];

export function guideForTool(id: ToolId) {
  return guides.find((guide) =>
    id === "electricity" ? guide.slug === "energyguide-appliance-cost" : guide.tool === id,
  )!;
}
