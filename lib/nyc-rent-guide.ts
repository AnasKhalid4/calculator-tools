import type { Guide } from "./guides";
import { rentDefault } from "./defaults";
import { calculateRent } from "./calculations/rent";

// Published figures. Each one was read from the primary source cited in the guide's sources
// block and fetched on 20 September 2026. Nothing here is remembered, and no figure comes from
// a listing portal, a brokerage or a competitor article.

// NYS Homes and Community Renewal, Mitchell-Lama Applicant Information. The only place in New
// York housing rules where "40 times the monthly rent" appears, and it is a cap on the landlord.
export const ML_MAX_MULTIPLE_FAMILY = 40;
export const ML_MAX_MULTIPLE_SENIOR = 36;
// NY Real Property Law § 238-a, limitation on fees.
export const FEE_CAP = 20;
export const FEE_WAIVER_DAYS = 30;
// NY General Obligations Law § 7-108: no deposit or advance above one month's rent.
export const DEPOSIT_MONTH_CAP = 1;
// NYC DCWP, Fairness in Apartment Rental Expenses Act.
export const FARE_LAW = "Local Law 119 of 2024";
export const FARE_EFFECTIVE = "June 11, 2025";
// NYC HPD, Section 8 rental subsidy programs.
export const HPD_TENANT_SHARE_PERCENT = 30;
export const HPD_APPROVAL_CAP_PERCENT = 40;
// NYC HRA: source-of-income protections reach landlords owning a building of at least this size.
export const SOI_MIN_UNITS = 3;

// Every input below is fictional. This is not an average New York City rent, an average New York
// City income, an average utility bill, or a calculation of anybody's taxes. The income is chosen
// so the 40x arithmetic lands on a round number and can be checked by eye: 84,000 / 40 = 2,100.
// Every upfront field stays at zero, because this guide prices the screen and not the move.
export const nycRentInput = {
  ...rentDefault,
  income: 84000,
  incomePeriod: "annual" as const,
  benchmark: 30,
  rent: 2100,
  utilities: 150,
  insurance: 20,
  parking: 0,
  otherHousing: 0,
  takeHome: 5200,
  debt: 400,
  essentials: 1900,
  savings: 500,
  security: 0,
  proration: "full" as const,
};

// The multiples the guide prices. 36 and 40 are HCR's published Mitchell-Lama caps; 48 is the
// calculator's own 25 percent comparison expressed as a multiple; 45 and 50 are arithmetic
// placed either side of them, not rules anybody was found to publish.
export const nycMultiples = [36, 40, 45, 48, 50] as const;
// Monthly rents used to read the rule backwards. Scenarios, not market observations.
export const nycRents = [1800, 2100, 2500, 3000, 3500] as const;

// A multiple of annual income and a share of gross monthly income are the same rule written two
// ways: rent <= annual / N is rent <= monthly * 12 / N. The engine takes the share.
export const shareForMultiple = (multiple: number) => 1200 / multiple;

const base = calculateRent(nycRentInput);
const byMultiple = nycMultiples.map((multiple) => ({
  multiple,
  result: calculateRent({ ...nycRentInput, benchmark: shareForMultiple(multiple) }),
}));
const byRent = nycRents.map((rent) => ({
  rent,
  senior: rent * ML_MAX_MULTIPLE_SENIOR,
  family: rent * ML_MAX_MULTIPLE_FAMILY,
  grossMonthly: (rent * ML_MAX_MULTIPLE_FAMILY) / 12,
}));

// What one hundred dollars of monthly rent costs in required annual income, at each multiple.
const perHundredFamily = 100 * ML_MAX_MULTIPLE_FAMILY;
const perHundredSenior = 100 * ML_MAX_MULTIPLE_SENIOR;

const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
// Headings and round prose amounts print without cents, as the other guides' headings do.
const whole = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
// The calculator reports the housing share to one decimal place; match it rather than re-round.
// The benchmark field accepts decimals, so entry instructions print two places.
const twoPlaces = (value: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);
const pct = (value: number | null) =>
  value === null
    ? "Not calculated"
    : `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value)}%`;

export const nycRentGuide: Guide = {
  slug: "nyc-rent-affordability-40x",
  tool: "rent",
  title: "How Much Rent Can You Afford in NYC? The 40x Rule",
  heading: "What rent will a New York City landlord let you sign for?",
  description:
    "Divide your yearly income by 40 to see the rent a 40x screen allows. See what the rule ignores, and what New York law says a rental application may cost you.",
  intro:
    "The 40 times rule is a screening threshold, not a budget: it decides whether a landlord offers you the lease, using a number your own bills never enter. This guide shows what it permits, what it leaves out, and which parts of a New York City application the law actually governs.",
  quickAnswer: [
    `Under a 40x screen, the highest rent you pass at is your gross annual income divided by 40: ${whole(60000)} a year passes at ${whole(60000 / ML_MAX_MULTIPLE_FAMILY)} a month, ${whole(nycRentInput.income)} at ${whole(nycRentInput.income / ML_MAX_MULTIPLE_FAMILY)} and ${whole(100000)} at ${whole(100000 / ML_MAX_MULTIPLE_FAMILY)}.`,
    "40x draws the same line as rent at 30 percent of gross monthly income (12 ÷ 40 = 0.30), but it ignores utilities, debt and savings. Passing the screen is not the same as affording the rent.",
    `No New York statute or agency page consulted states a 40x rule for private apartments. What the law does set: a credit and background check fee of at most ${whole(FEE_CAP)}, waived if you bring your own from the past ${FEE_WAIVER_DAYS} days; a deposit plus any advance of no more than one month's rent; and, under the FARE Act, no fee charged to you by a broker who represents the landlord.`,
  ],
  cta: "Check the rent a 40x income clears",
  ctaNote:
    "Bring gross annual income, tenant-paid utilities, and take-home pay from a real pay stub. The calculator does not estimate taxes or decide whether a landlord will approve you.",
  published: "2026-09-23",
  reviewed: "2026-09-20",
  author: "RealCostTools",
  showDefaultExample: false,
  image: {
    src: "/images/guides/nyc-rent-affordability-40x.webp",
    alt: "A New York City brownstone street with a stoop, fire escapes and rooftop water towers, the Midtown skyline behind it, and in the foreground a hand signing a lease beside a calculator and a door key.",
    caption:
      "The lease on the stoop is where the income test is applied. The illustration carries no amounts; every figure in this guide is in the tables below.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "what-the-rule-is",
      heading: "What the 40x rent rule is: one division",
      paragraphs: [
        "By RealCostTools. Sources checked September 20, 2026. For renters in New York City; all amounts are U.S. dollars.",
        `The rule as applicants meet it: annual income of at least ${ML_MAX_MULTIPLE_FAMILY} times the monthly rent. A ${whole(nycRentInput.rent)} apartment wants ${whole(nycRentInput.rent * ML_MAX_MULTIPLE_FAMILY)} a year. Nothing in that arithmetic looks at your bank balance, your other bills or how long you have held the job.`,
        `It is also the familiar 30 percent guideline in different clothes. Income of ${ML_MAX_MULTIPLE_FAMILY} times the rent means rent of at most 12/${ML_MAX_MULTIPLE_FAMILY} of gross monthly income, and 12 ÷ ${ML_MAX_MULTIPLE_FAMILY} is exactly 0.30. It is the same line drawn by somebody else for a different purpose: a budget asks what you can carry, a screen asks whether to let you sign, and only the budget subtracts your electricity bill.`,
      ],
      links: [
        {
          href: "/about",
          label: "About RealCostTools and how the calculations are checked",
        },
      ],
    },
    {
      id: "what-to-collect",
      heading: "What to have ready before you apply",
      paragraphs: ["Each item is something you can put on paper before you apply."],
      checklist: [
        "Gross annual income before any deduction — the figure the multiple is applied to.",
        "Proof of it: pay stubs, an employment letter, or a tax return if the income is not salaried.",
        `Your own credit or background check from the past ${FEE_WAIVER_DAYS} days, if you have one. It removes the application fee.`,
        "Tenant-paid utilities and renters insurance, which the rule ignores and your budget cannot.",
        "Take-home pay, debt payments, essentials and savings, for the calculator's cash-flow ceiling.",
        "Voucher or subsidy paperwork. It changes what a landlord may ask.",
      ],
    },
    {
      id: "which-way-the-rule-points",
      heading: `Where ${ML_MAX_MULTIPLE_FAMILY} times is written down, it limits the landlord`,
      paragraphs: [
        "No New York statute, regulation or agency page consulted for this guide states a 40 times rule for private-market apartments. The Attorney General's Residential Tenants' Rights Guide sets out what a landlord may charge an applicant and may not reject one for, and names no income multiple. Applied to a private lease, the rule is a market convention whose origin is not established here.",
        `Where New York rules do write the number down, it runs the other way. In state-supervised Mitchell-Lama developments, minimum income standards cannot exceed ${ML_MAX_MULTIPLE_FAMILY} times the monthly rent for non-senior households or ${ML_MAX_MULTIPLE_SENIOR} times for seniors. Applicants who miss the standard must still be allowed to show they can pay, and it cannot be applied until an apartment is available.`,
        `The last row is the forty most easily confused with the rule: HPD will not approve a voucher apartment where your own payment would exceed ${HPD_APPROVAL_CAP_PERCENT} percent of your income. Forty percent of income is ${1200 / HPD_APPROVAL_CAP_PERCENT} times, not 40, and it limits your burden rather than the landlord's risk.`,
      ],
      table: {
        caption: "Income multiples in New York rental rules, and which party each one constrains",
        headers: [
          "Rule",
          "Stated by",
          "Multiple",
          "As a share of gross monthly income",
          "Which way it points",
        ],
        rows: [
          [
            "Private-market convention",
            "No official source found",
            `${ML_MAX_MULTIPLE_FAMILY}x minimum`,
            pct(shareForMultiple(ML_MAX_MULTIPLE_FAMILY)),
            "A floor the applicant must clear",
          ],
          [
            "Mitchell-Lama, non-senior household",
            "NYS Homes and Community Renewal",
            `${ML_MAX_MULTIPLE_FAMILY}x maximum`,
            pct(shareForMultiple(ML_MAX_MULTIPLE_FAMILY)),
            "A ceiling on what the landlord may demand",
          ],
          [
            "Mitchell-Lama, senior household",
            "NYS Homes and Community Renewal",
            `${ML_MAX_MULTIPLE_SENIOR}x maximum`,
            pct(shareForMultiple(ML_MAX_MULTIPLE_SENIOR)),
            "A ceiling on what the landlord may demand",
          ],
          [
            "Section 8 tenant share HPD will approve",
            "NYC Housing Preservation and Development",
            `${1200 / HPD_APPROVAL_CAP_PERCENT}x of your own payment`,
            `${HPD_APPROVAL_CAP_PERCENT}%`,
            "A ceiling on your share, to protect you",
          ],
        ],
        notes: [
          `Income of N times the rent is rent of at most 12/N of gross monthly income: ${ML_MAX_MULTIPLE_FAMILY}x is 30 percent, ${ML_MAX_MULTIPLE_SENIOR}x is 33.3 percent, and a ${HPD_APPROVAL_CAP_PERCENT} percent share is ${1200 / HPD_APPROVAL_CAP_PERCENT}x.`,
          `HPD's ${HPD_APPROVAL_CAP_PERCENT} percent applies to the tenant's own payment under a Housing Choice Voucher, normally about ${HPD_TENANT_SHARE_PERCENT} percent of adjusted income, not to the full rent. The Mitchell-Lama rules govern a state-supervised program under the Private Housing Finance Law and do not bind a private market-rate landlord.`,
        ],
      },
      sourceIndexes: [2, 3, 6],
    },
    {
      id: "worked-example",
      heading: `Worked example: ${whole(nycRentInput.income)} a year, a ${whole(base.benchmark)} gate, ${whole(base.remaining ?? 0)} left over`,
      paragraphs: [
        "Every input here is fictional. This is not an average New York City rent, income or utility bill, or a calculation of anybody's taxes; the income was picked so the division can be checked by eye. Replace all of it with your own.",
        `Assume ${whole(nycRentInput.income)} of gross annual income with the benchmark at ${nycRentInput.benchmark} percent, which is the ${ML_MAX_MULTIPLE_FAMILY} times rule; tenant-paid utilities of ${whole(nycRentInput.utilities)} a month and renters insurance of ${whole(nycRentInput.insurance)}; and take-home pay of ${whole(nycRentInput.takeHome)}, an input because the tool derives no tax, against ${whole(nycRentInput.debt)} of debt payments, ${whole(nycRentInput.essentials)} of essentials and a ${whole(nycRentInput.savings)} savings target.`,
        "Excluded: every upfront cost is zero, so no deposit, fee, broker fee or moving expense appears below, and nothing changes at renewal. These are this month's dollars repeated, undiscounted: future payments are counted at face value, with no adjustment for the time value of money.",
      ],
      table: {
        caption: `Fictional New York City application: ${whole(nycRentInput.income)} a year against a ${whole(nycRentInput.rent)} rent`,
        headers: ["Item", "Amount"],
        rows: [
          [`Gross monthly income: ${whole(nycRentInput.income)} ÷ 12`, money(base.gross)],
          [
            `Rent the ${ML_MAX_MULTIPLE_FAMILY}x rule allows: ${whole(nycRentInput.income)} ÷ ${ML_MAX_MULTIPLE_FAMILY}`,
            money(base.benchmark),
          ],
          ["Non-rent housing the rule ignores: utilities and insurance", money(base.housing)],
          ["The same 30 percent after that housing", money(base.rentBenchmark)],
          ["The calculator's 25 percent comparison, after that housing", money(base.conservative)],
          ["The rent being considered", money(nycRentInput.rent)],
          ["Total housing as a share of gross income", pct(base.housingShare)],
          ["Cash-flow rent ceiling, from take-home pay", money(base.cashFlow ?? 0)],
          [
            `Left in the month after paying ${whole(nycRentInput.rent)}`,
            money(base.remaining ?? 0),
          ],
        ],
        notes: [
          `The gate and the benchmark are the same 30 percent of the same income, and they differ by exactly the utilities and insurance: ${money(base.benchmark)} − ${money(base.housing)} = ${money(base.rentBenchmark)}. The landlord's rule permits a rent your own 30 percent does not.`,
          `The cash-flow ceiling: ${money(nycRentInput.takeHome)} − ${money(nycRentInput.debt)} − ${money(nycRentInput.essentials)} − ${money(nycRentInput.savings)} − ${money(base.housing)} = ${money(base.cashFlow ?? 0)}.`,
          `The application passes; the budget barely does. Housing takes ${pct(base.housingShare)} of gross income and ${money(base.remaining ?? 0)} a month is the whole margin. Clearing the screen tells the landlord something. It does not tell you the rent is comfortable.`,
        ],
      },
      sourceIndexes: [2],
    },
    {
      id: "other-multiples",
      heading: "The same income under five different multiples",
      paragraphs: [
        `If a building quotes a multiple other than ${ML_MAX_MULTIPLE_FAMILY}, the difference is larger than it sounds. Only the multiple changes below. ${ML_MAX_MULTIPLE_SENIOR}x and ${ML_MAX_MULTIPLE_FAMILY}x are the Mitchell-Lama caps; ${nycMultiples[3]}x is this calculator's own 25 percent comparison; ${nycMultiples[2]}x and ${nycMultiples[4]}x are arithmetic either side, not rules any source was found to publish.`,
      ],
      table: {
        caption: `Fictional comparison at ${whole(nycRentInput.income)} of gross annual income and ${whole(base.housing)} of non-rent housing`,
        headers: [
          "Income multiple",
          "As a share of gross monthly income",
          "Rent the rule allows",
          "After non-rent housing",
        ],
        rows: byMultiple.map((row) => [
          `${row.multiple}x`,
          pct(shareForMultiple(row.multiple)),
          money(row.result.benchmark),
          money(row.result.rentBenchmark),
        ]),
        notes: [
          `Each allowed rent is ${whole(nycRentInput.income)} divided by the multiple, which is why the two ways of stating the rule are identical. From ${ML_MAX_MULTIPLE_SENIOR}x to ${nycMultiples[4]}x the permitted rent falls by ${money(byMultiple[0].result.benchmark - byMultiple[4].result.benchmark)} a month on an income that never changed.`,
          `The last column is the one for a budget: the same percentage after ${money(base.housing)} of utilities and insurance, a subtraction no screening rule performs.`,
        ],
      },
      sourceIndexes: [2],
    },
    {
      id: "read-it-backwards",
      heading: "Read backwards: the income each rent demands",
      paragraphs: [
        "You may be starting from a listing instead. The rents below are scenarios spanning a range, not market observations or asking rents in any neighborhood.",
      ],
      table: {
        caption: "Fictional rents and the gross annual income each multiple would require",
        headers: [
          "Monthly rent",
          `Annual income at ${ML_MAX_MULTIPLE_SENIOR}x`,
          `Annual income at ${ML_MAX_MULTIPLE_FAMILY}x`,
          `Gross monthly income at ${ML_MAX_MULTIPLE_FAMILY}x`,
        ],
        rows: byRent.map((row) => [
          whole(row.rent),
          whole(row.senior),
          whole(row.family),
          money(row.grossMonthly),
        ]),
        notes: [
          `The rule is linear: at ${ML_MAX_MULTIPLE_FAMILY}x every extra ${whole(100)} of monthly rent demands ${whole(perHundredFamily)} more of annual income, at ${ML_MAX_MULTIPLE_SENIOR}x ${whole(perHundredSenior)}. That turns any listing into an income question in one step.`,
          `The two columns always differ by four months' rent — ${whole(byRent[3].family - byRent[3].senior)} of annual income at ${whole(byRent[3].rent)} a month, riding on which multiple the building uses.`,
          "None of this says an application would succeed: credit history, proof of employment and the landlord's own criteria sit beside the multiple.",
        ],
      },
      sourceIndexes: [2],
    },
    {
      id: "what-the-application-can-cost",
      heading: "What the application itself may cost you, by law",
      paragraphs: [
        `The screening rule is unwritten; the price of being screened is not. Before the lease, a New York landlord may charge no application, processing or review fee — only a combined credit and background check fee of ${whole(FEE_CAP)} or the actual cost if lower, and only after giving you a copy of the check and the invoice. Bring your own check from the past ${FEE_WAIVER_DAYS} days and the landlord must waive even that.`,
        `In New York City the FARE Act — ${FARE_LAW}, in effect since ${FARE_EFFECTIVE} — bars a broker who represents the landlord, including one listing the apartment with the landlord's permission, from charging you, makes the landlord liable if they do, and forbids making the rental conditional on hiring a broker. Every fee must be disclosed in the listing and itemized for you to sign before the lease. A broker you hire yourself may still charge you; that commission is usually a percentage of the first year's rent and is not set by law.`,
        "Two limits matter at the moment you are told you fell short. A deposit and any advance together may not exceed one month's rent, so extra months up front are not a lawful way around the screen. And a landlord charging anything above the lawful rent and deposit for preference in renting a vacant apartment is taking key money, which the Penal Law makes illegal.",
      ],
      table: {
        caption: "What a New York City rental application may cost before the lease",
        headers: ["Charge", "The limit", "The exception"],
        rows: [
          [
            "Application, processing or review fee",
            "Not permitted",
            "Only the check below may be charged",
          ],
          [
            "Credit and background check, combined",
            `${whole(FEE_CAP)}, or the actual cost if lower`,
            `Waived if you bring your own from the past ${FEE_WAIVER_DAYS} days`,
          ],
          [
            "Broker fee, landlord's broker",
            "Not permitted in New York City",
            "A broker you hire may still charge you",
          ],
          [
            "Security deposit and any advance, combined",
            `${DEPOSIT_MONTH_CAP} month's rent`,
            "Seasonal units, some cooperatives and other listed categories; a weak application is not one",
          ],
        ],
        notes: [
          "Charges only, and not legal advice. Cooperatives, care communities and some other categories are treated differently by these statutes. Last month's rent counts toward the one-month limit, which the quoted section applies to apartments that are not rent stabilized and the Attorney General states for tenants generally.",
        ],
      },
      sourceIndexes: [0, 1, 3, 4],
    },
    {
      id: "when-your-income-is-not-a-salary",
      heading: "When your income is not a salary",
      paragraphs: [
        "A multiple assumes an annual number exists. If you are paid hourly, work variable hours or live on a subsidy, decide what annual figure is honest before any multiple touches it; for hourly pay that is its own calculation, with its own guide.",
        `If a voucher pays, the rule is constrained. In New York City it is against the law to refuse to rent to you because you pay with assistance such as Section 8, CityFHEPS, FHEPS or cash assistance, and the city's own guidance lists among the warning signs a landlord insisting on a minimum income or credit score when the voucher covers the full rent, or asking for a guarantor on top. A landlord with a building of at least ${SOI_MIN_UNITS} units, or a broker working with one, must screen every applicant the same way.`,
        "If a building asks for a guarantor, none of the official sources consulted here states what multiple a guarantor must meet or what a guarantor service may charge, so neither is priced. Ask for the number and apply the same arithmetic: a multiple of N caps the rent at 12/N of the guarantor's gross monthly income.",
        "A landlord also may not reject you over a past legal dispute with a previous landlord. Where a rejection follows a screening report showing that history, the law presumes it was the reason.",
      ],
      links: [
        {
          href: "/guides/rent-affordability-hourly-wage",
          label: "Turn an hourly wage into an annual income you can defend",
        },
      ],
      sourceIndexes: [3, 5],
    },
    {
      id: "what-this-does-not-do",
      heading: "What this guide does not do",
      paragraphs: [
        "It does not predict whether an application succeeds, quote a rent for any neighborhood, forecast a renewal increase, or cover rent-stabilized apartments, housing lotteries or public housing, each of which has its own eligibility arithmetic.",
        "It does not price the move. A rent that clears the screen can still need more cash at signing than you have; that total, and the local rules deciding what belongs in it, have their own guides.",
      ],
      links: [
        {
          href: "/guides/apartment-move-in-costs",
          label: "What you need in cash before you get the keys",
        },
        {
          href: "/guides/boston-apartment-move-in-costs",
          label: "How a different city's rules change the move-in list",
        },
      ],
    },
    {
      id: "run-your-own",
      heading: "Run your own income through it",
      paragraphs: [
        `Enter gross annual income and leave the benchmark at ${nycRentInput.benchmark} percent to see the ${ML_MAX_MULTIPLE_FAMILY} times gate. For another multiple, divide 1,200 by it: ${nycMultiples[2]}x is ${twoPlaces(shareForMultiple(nycMultiples[2]))}, ${nycMultiples[4]}x is ${twoPlaces(shareForMultiple(nycMultiples[4]))}.`,
        "Then add utilities and insurance and watch the rent-only figure fall below the gate by exactly that amount — the part of the rule that is about the landlord, not you.",
      ],
      links: [
        {
          href: "/tools/rent-affordability-move-in#calculator",
          label: "Check the rent a 40x income clears",
        },
      ],
    },
  ],
  sources: [
    {
      title: "NYS Senate: General Obligations Law § 7-108",
      url: "https://www.nysenate.gov/legislation/laws/GOB/7-108",
      context:
        "Used for one point: no deposit or advance may exceed one month's rent, with the section's stated exceptions for seasonal-use units, owner-occupied cooperatives, rent-controlled units and some care and retirement categories. The inspection, itemization, fourteen-day return and damages provisions are not used, and §§ 7-103 and 7-107 were not read. Checked September 20, 2026.",
    },
    {
      title: "NYS Senate: Real Property Law § 238-a, limitation on fees",
      url: "https://www.nysenate.gov/legislation/laws/RPP/238-A",
      context:
        "Used for the ban on application, processing and review fees; the check fee limit of actual cost or twenty dollars, whichever is less; the waiver for an applicant's own check from the past thirty days; and the copy-and-invoice requirement. The late-fee limit, the cooperative carve-outs in detail and the dishonored-check rules are not used. Checked September 20, 2026.",
    },
    {
      title: "NYS Homes and Community Renewal: Mitchell-Lama Applicant Information",
      url: "https://hcr.ny.gov/mitchell-lama-applicant-information",
      context:
        "Used for the caps on minimum income standards — 40 times the monthly rent for non-senior households, 36 times for seniors — the ability-to-pay alternative, the timing rule, and the statement that a Section 8 holder cannot be refused. Admission income limits, their multipliers, adjusted-income rules and surcharges are not used, and the program's rules are not applied to private landlords. Checked September 20, 2026.",
    },
    {
      title: "NY Attorney General: Residential Tenants' Rights Guide",
      url: "https://ag.ny.gov/publications/residential-tenants-rights-guide",
      context:
        "Used for a broker's commission being usually a percentage of the first year's rent and not set by law; the twenty-dollar check limit and own-report waiver; key money under Penal Law § 180.55; the screening-report protection in Real Property Law § 227-f; and the one-month deposit limit including last month's rent. That it names no income multiple is an observation about the document, not a legal conclusion. The rent regulation, repair and eviction sections are not used. Checked September 20, 2026.",
    },
    {
      title: "NYC Department of Consumer and Worker Protection: FARE Act",
      url: "https://www.nyc.gov/site/dca/about/FAQ-Broker-Fees.page",
      context:
        "Used for Local Law 119 of 2024 and its June 11, 2025 effective date, the ban on a landlord's or listing agent's fee, landlord liability, the ban on requiring a broker, the disclosure rules, and DCWP's note that check fees remain allowed. Penalties, enforcement, the private right of action and pre-Act contracts are not used, and the Local Law text itself was not read. Page updated June 2, 2026; checked September 20, 2026.",
    },
    {
      title: "NYC Human Resources Administration: Source of Income Discrimination",
      url: "https://www.nyc.gov/site/hra/help/income-discrimination.page",
      context:
        "Used for the programs named, the three-unit threshold for screening all applicants the same way, and the warning signs of a minimum income, credit score or guarantor demanded when a voucher covers the full rent. Complaint routes, phone numbers and the brochure are not used, and no claim is made about how any case would be decided. Checked September 20, 2026.",
    },
    {
      title: "NYC Housing Preservation and Development: Section 8 rental subsidy programs",
      url: "https://www.nyc.gov/site/hpd/services-and-information/section-8-voucher-types.page",
      context:
        "Used for two voucher figures: the tenant contribution of about 30 percent of adjusted income, and HPD's refusal to approve an apartment where the tenant's payment would exceed 40 percent of income. Both concern the tenant's share, not the full rent. Payment standards, the page's examples and other voucher types are not used. Checked September 20, 2026.",
    },
  ],
};
