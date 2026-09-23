import type { Guide } from "./guides";

export const seattleMoveInGuide: Guide = {
  slug: "seattle-apartment-move-in-costs",
  tool: "rent",
  title: "Seattle Move-In Costs: Deposits & Installment Budget",
  heading: "Seattle Apartment Move-In Costs: What You Pay Now and Later",
  description:
    "Work out Seattle apartment move-in cash, deposit installments and the next five months of payments. Includes a $2,400-rent example and a budget worksheet.",
  intro:
    "For an eligible Seattle apartment lease lasting at least six months, installment payments can reduce the money you need at the start. They also add payments to your next several months of rent. Seattle's move-in charges guidance explains the available payment options.",
  cta: "Calculate my move-in cash",
  ctaNote:
    "Enter the amounts due for your payment scenario. Keep later installments in your worksheet; the calculator does not validate local charges.",
  published: "2026-09-18",
  reviewed: "2026-09-17",
  author: "RealCostTools",
  showDefaultExample: false,
  image: {
    src: "/images/guides/seattle-apartment-move-in-costs.webp",
    alt: "Apartment keys on a house-shaped keyring and a moving box on a balcony table, with the Seattle skyline, Space Needle and Mount Rainier behind.",
    caption:
      "Plan the cash due at the start and the installment payments that follow. Illustration only; the example amounts are in the tables below.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "seattle-budget",
      heading: "Your Seattle move-in budget",
      paragraphs: [
        "By RealCostTools. Sources checked September 17, 2026. For renters in Seattle, Washington, United States; all amounts are U.S. dollars.",
        "In the fictional example below, a $2,400 apartment involves $7,900 of initial rent, deposits, prepaid last-month rent and moving/setup commitments. Using six installments for the deposit and last month's rent lowers the amount needed at the start to $3,900, with $800 added to each of the next five monthly rent payments.",
        "The $4,000 difference is deferred cash, not a discount. Whether the apartment works for you depends on both the first payment and the months that follow.",
      ],
      links: [
        {
          href: "/about",
          label: "About RealCostTools and how the calculations are checked",
        },
      ],
      sourceIndexes: [0],
    },
    {
      id: "start-with-the-address-and-an-itemized-quote",
      heading: "Start with the address and an itemized quote",
      paragraphs: [
        "This guide covers a conventional apartment within Seattle city limits. A listing described as being in the Seattle area may be in another municipality. Confirm the address before applying these rules.",
        "Ask for every charge, its due date, whether it is refundable, and where any payment already made will be credited. Separate landlord charges from your own moving company, utility setup, storage and overlapping rent. A legal limit on a particular deposit does not cap your entire relocation budget.",
        "Seattle's code also has an owner-occupied single-family-residence exception to its security-deposit/fee and last-month-rent installment provisions. This apartment example does not cover that arrangement. See SMC 7.24.035.H and 7.24.036.D. This is general budgeting information; ask Renting in Seattle about an unusual tenancy or disputed charge.",
      ],
      sourceIndexes: [1],
    },
    {
      id: "which-move-in-charges-should-you-check",
      heading: "Which move-in charges should you check?",
      paragraphs: [
        "For covered rentals, the security deposit and nonrefundable move-in fees together cannot exceed the first full month's rent. Permitted move-in fees cover screening and cleaning; the usual fee ceiling is 10% of that rent, with a limited actual-screening-cost exception. These are ceilings, not amounts every landlord must charge. Seattle Municipal Code, 7.24.035.A-B.",
        "At $2,400 rent, a $2,400 security deposit already uses the combined allowance. A quote that adds a $200 move-in fee deserves clarification before payment.",
        "Keep these categories separate in your budget:",
      ],
      sourceIndexes: [1],
      table: {
        caption: "Which move-in charges should you check?",
        headers: ["Category", "What to record"],
        rows: [
          [
            "First month's rent",
            "Actual amount due; use the agreed prorated figure for a partial month",
          ],
          [
            "Security deposit",
            "Refundable money held subject to lawful deductions; still cash you must fund",
          ],
          ["Nonrefundable move-in fees", "Each charge's purpose and amount"],
          ["Last month's rent", "Rent prepaid for the final month, if required"],
          ["Pet deposit", "A separate refundable deposit, if applicable"],
          [
            "Moving and setup",
            "Your actual quotes for movers, utility setup, storage and other needs",
          ],
          ["Prior payments", "The exact credit and the charge it reduces"],
        ],
        notes: [
          "Seattle permits a separate pet deposit of up to 25% of the first full month's rent, payable in three equal monthly installments. At $2,400 rent, that maximum is $600, or $200 per installment. Assistance animals are treated differently; do not assume an assistance animal creates a pet-deposit charge. Seattle Municipal Code, 7.24.038.",
        ],
      },
    },
    {
      id: "when-can-you-use-six-installments",
      heading: "When can you use six installments?",
      paragraphs: [
        "For qualifying agreements of six months or longer, Seattle provides six equal monthly installments for security deposits and eligible move-in fees, and six for prepaid last month's rent. Payments begin when the tenancy starts. No installment fee or interest may be added; an alternative schedule can be agreed in writing. Seattle move-in charges guidance.",
        "Two details matter: deposit/fee installments are unavailable under the city provision when their combined amount is no more than 25% of the first full month's rent and no last-month rent is required at inception. Screening-report reimbursement paid before the tenancy starts is excluded from the installment amount. See SMC 7.24.035.C in the enacted ordinance.",
        "Make your request in writing and get the amounts and deadlines recorded in a payment arrangement signed by you and the landlord. Washington's installment statute, RCW 59.18.610, also addresses written requests and schedules. The state's general installment schedule differs from Seattle's six-payment option; do not apply Seattle's schedule outside the city. Shorter leases and month-to-month tenancies need a different schedule; do not reuse this example for them.",
        "You can adapt this request before signing:",
        "I am considering the apartment at [address] on a [length]-month lease. Please provide an itemized move-in quote showing refundable deposits, nonrefundable fees, rent, and credits. I would like to use the applicable installment option. Please confirm the first payment, each later amount and due date, and include the schedule in our signed agreement.",
        "If the quote or schedule is disputed, seek clarification from the City's renting resource before committing money. Do not assume that sending the request by itself establishes an agreed payment calendar.",
      ],
      sourceIndexes: [0, 1, 2],
    },
    {
      id: "worked-example-7-900-committed-3-900-needed-at-the-start",
      heading: "Worked example: $7,900 committed, $3,900 needed at the start",
      paragraphs: [
        "Assume a new 12-month Seattle apartment lease starts on the first day of a month. Rent is $2,400, the security deposit is $2,400, and the landlord requires $2,400 of prepaid last month's rent. The renter elects the six-payment schedule for both. Moving costs $600 and utility setup costs $100, both paid at the start.",
        "These are invented inputs, not Seattle average prices. There are no screening fees, pet charges, credits, overlapping rent or other costs in this base example.",
      ],
      table: {
        caption: "Worked example: $7,900 committed, $3,900 needed at the start",
        headers: ["Item", "Total commitment", "Paid at the start", "Deferred balance"],
        rows: [
          ["First month's rent", "$2,400", "$2,400", "$0"],
          ["Security deposit", "$2,400", "$400", "$2,000"],
          ["Prepaid last month's rent", "$2,400", "$400", "$2,000"],
          ["Moving", "$600", "$600", "$0"],
          ["Utility setup", "$100", "$100", "$0"],
          ["Total", "$7,900", "$3,900", "$4,000"],
        ],
        notes: [
          "Each installment is $2,400 ÷ 6 = $400. The deposit and prepaid-rent installments together add $800 a month during the first six months, including the first payment.",
        ],
      },
    },
    {
      id: "twelve-month-payment-calendar",
      heading: "Your 12-month payment calendar",
      paragraphs: [],
      table: {
        caption: "Your 12-month payment calendar",
        headers: [
          "Period",
          "Base rent paid then",
          "Deposit and prepaid-rent installments",
          "Moving/setup",
          "Cash paid in that period",
        ],
        rows: [
          ["Start of month 1", "$2,400", "$800", "$700", "$3,900"],
          ["Each of months 2-6", "$2,400", "$800", "$0", "$3,200"],
          ["Each of months 7-11", "$2,400", "$0", "$0", "$2,400"],
          ["Month 12", "$0 newly paid; prepaid rent applied", "$0", "$0", "$0 for these items"],
        ],
        notes: [
          "The final row assumes the tenancy ends after month 12, the prepaid amount fully covers that month's unchanged base rent, and all installments were paid. Utilities, insurance and any other ongoing charges still need funding.",
          "Across the year, this schedule pays $31,900: $28,800 for 12 months of rent, $2,400 held as a deposit, and $700 for moving/setup. Do not add another $2,400 of rent in month 12 or describe the deposit as money permanently spent. Any eventual deposit refund is outside this cash-outflow example.",
          "With the illustrative $600 pet deposit added, the first payment becomes $4,100. Its next two $200 installments raise months 2 and 3 to $3,400 each; the later base schedule stays the same.",
        ],
      },
    },
    {
      id: "check-whether-the-later-payments-fit-your-income",
      heading: "Check whether the later payments fit your income",
      paragraphs: [
        "Imagine your monthly take-home pay is $5,000. Your usual budget includes:",
        "$2,400 rent;",
        "$225 utilities and renters insurance;",
        "$1,200 essentials;",
        "$250 debt payments;",
        "$300 savings.",
        "That leaves $625 before installments. An $800 installment obligation turns it into a $175 monthly shortfall during the installment period. The lower move-in payment has made the start easier, but this ongoing budget still needs adjustment.",
        "Check your cash reserve separately. If you have $4,000 available and pay $3,900 at the start, only $100 remains. To preserve an $800 reserve, you would need $700 more. Use a reserve that fits your circumstances; $800 is simply this example's chosen amount.",
      ],
    },
    {
      id: "use-the-realcosttools-calculator-with-the-worksheet",
      heading: "Use the RealCostTools calculator with the worksheet",
      paragraphs: [
        "Open the apartment move-in cost calculator. Enter your own gross income and recurring expenses. Expand Take-home pay & monthly commitments to enter take-home income, debts, essentials and savings. For this example, set Monthly rent you're considering to $2,400 and Rent due at move-in to Full month of rent.",
        "For the first-payment scenario, enter $400 for Security deposit, $400 for Last month's rent due upfront, and $600 for Moving company or truck. Expand Other deposits, fees & credits and enter $100 in Utility setup and deposits. Leave the other optional upfront amounts at zero. Select Calculate my estimate. Cash needed before move-in should show $3,900. If the page says inputs changed, calculate again before reading or copying the result.",
        "For the full initial commitments, change security deposit and last month's rent to $2,400 each and calculate again. The result becomes $7,900. Label these two scenarios clearly: the larger total includes money deferred under the payment plan. Entering only a $400 installment in the first scenario does not reduce your contractual $2,400 deposit.",
        "The calculator adds the amounts you enter. It does not validate Seattle charges, generate an installment calendar or automatically subtract temporary installments from the monthly budget. Its generic fee fields are not a list of charges permitted in Seattle. Keep the remaining $4,000 and its five $800 payment dates in the worksheet. The rent calculator methodology explains its assumptions.",
      ],
      links: [
        {
          href: "/tools/rent-affordability-move-in",
          label: "apartment move-in cost calculator",
        },
        {
          href: "/methodology/rent-affordability",
          label: "rent calculator methodology",
        },
      ],
      table: {
        caption: "Use the RealCostTools calculator with the worksheet",
        headers: ["Your payment worksheet", "Amount", "Due date or schedule"],
        rows: [
          ["First or prorated rent", "___", "___"],
          ["First deposit/fee installment", "___", "___"],
          ["First prepaid-rent installment", "___", "___"],
          ["Pet deposit installment, if applicable", "___", "___"],
          ["Moving, setup and old/new rent overlap", "___", "___"],
          ["Less confirmed credits", "___", "___"],
          ["Remaining installments", "___", "___"],
          ["Reserve to keep after payment", "___", "___"],
        ],
        notes: [
          "Record payments already made once. If a holding payment becomes a credit, identify where it is applied before subtracting it. Do not assume an old apartment's deposit refund arrives before your new lease starts.",
          "For your own figures:",
          "Cash to have available = payments due by your chosen deadline + reserve you want to retain.",
          "Funding gap = that cash target minus money available by the same deadline, with a minimum gap of zero.",
          "Monthly balance during installments = take-home pay minus rent, other regular costs, planned savings and that month's installments.",
          "Do not count the same paycheck toward both a move-in payment and the next month's budget. Copy the worksheet and payment schedule when discussing the move with a roommate or family member, using your actual quote instead of the fictional amounts.",
        ],
      },
    },
    {
      id: "does-seattle-s-new-rental-fee-law-apply-now",
      heading: "Does Seattle's new rental-fee law apply now?",
      paragraphs: [
        "As of this September 17, 2026 review, the newly passed rental-fee ordinance has a July 1, 2027 effective date. Its new disclosure and fee provisions refer to agreements or renewals entered into after that date. It does not supply a present-day blanket ban on every fee in a 2026 quote. Check the official ordinance record, CB 121254 / Ordinance 127497 when evaluating a later lease.",
      ],
      sourceIndexes: [3],
    },
    {
      id: "questions-before-you-sign",
      heading: "Questions before you sign",
      paragraphs: [
        "Does the deposit cap mean the entire move costs only one month's rent? No. First rent, any prepaid last-month rent, applicable pet deposit and your moving/setup costs are separate budget categories.",
        "Do installments make the apartment cheaper? They change payment timing. In the example, $4,000 stays in your account initially but remains payable over the next five months.",
        "What if the deposit is lower or no last month's rent is requested? Use the written quote. Remove charges that do not apply and confirm whether the small-deposit exception changes the installment option.",
        "Where should I take a disputed quote? Use the City's Renting in Seattle resource with the address, lease length, itemized charges and proposed payment schedule. For the wider planning checklist, see apartment move-in costs.",
      ],
      sourceIndexes: [4],
      links: [
        {
          href: "/guides/apartment-move-in-costs",
          label: "apartment move-in costs",
        },
        {
          href: "/guides/boston-apartment-move-in-costs",
          label: "Compare with Boston, where broker fees change the upfront total",
        },
      ],
    },
    {
      id: "how-this-guide-was-prepared",
      heading: "How this guide was prepared",
      paragraphs: [
        "This AI-assisted guide uses official city and state sources and an explicitly fictional budget. The cash totals were checked against the RealCostTools rent engine; installment timing, reserve needs and the annual reconciliation were checked separately. It is not a survey of Seattle rents or a personalized legal opinion. Report a source or calculation problem through our corrections page.",
      ],
      links: [
        {
          href: "/corrections-policy",
          label: "corrections page",
        },
      ],
    },
  ],
  sources: [
    {
      title: "City of Seattle: Move-In Charges",
      url: "https://seattle.gov/construction-and-inspections/codes/common-code-questions/move-in-charges",
      context: "Current city move-in guidance; checked September 17, 2026.",
    },
    {
      title: "Seattle City Council: Ordinance 125222 (CB 118817)",
      url: "https://seattle.legistar.com/LegislationDetail.aspx?FullText=1&GUID=82C13565-CE5C-4B57-9A82-94A1F260C3F7&ID=2844101&Options=&Search=",
      context:
        "Sections 7.24.035, 7.24.036 and 7.24.038 as enacted; relevant provisions cross-checked with current indexed code September 17, 2026.",
    },
    {
      title: "Washington Legislature: RCW 59.18.610",
      url: "https://app.leg.wa.gov/RCW/default.aspx?cite=59.18.610",
      context:
        "Written requests and signed schedules; state schedule differs from Seattle. Text checked September 17, 2026.",
    },
    {
      title: "Seattle City Council: Ordinance 127497 (CB 121254)",
      url: "https://seattle.legistar.com/LegislationDetail.aspx?FullText=1&GUID=8C1A5166-A0FD-495C-A90A-F04339929D7D&ID=8135103",
      context: "New fee provisions effective July 1, 2027; checked September 17, 2026.",
    },
    {
      title: "City of Seattle: Renting in Seattle",
      url: "https://www.seattle.gov/rentinginseattle",
      context: "Renter assistance and effective-date guidance; checked September 17, 2026.",
    },
  ],
};
