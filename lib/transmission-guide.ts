import type { Guide } from "./guides";
import { carDefault } from "./defaults";
import { calculateCar } from "./calculations/car";

// Every input below is fictional. These are not national average transmission prices,
// current shop quotes, or typical values for any particular model.
export const transmissionGuideInput = {
  ...carDefault,
  repair: 3800,
  otherRepairs: 600,
  sale: 2500,
  life: 4,
  years: 4,
  purchase: 9000,
  fees: 900,
  financing: "cash" as const,
  miles: 12000,
  gas: 3.5,
  oldMaintenance: 1100,
  oldInsurance: 1400,
  oldMpg: 25,
  oldResidual: 1200,
  newMaintenance: 800,
  newInsurance: 1700,
  newMpg: 30,
  newResidual: 4500,
};

// The same repaired car, compared against a more expensive replacement instead.
export const transmissionDearerReplacement = {
  ...transmissionGuideInput,
  purchase: 14000,
  newResidual: 7000,
};

const repaired = calculateCar(transmissionGuideInput);
const dearer = calculateCar(transmissionDearerReplacement);
const breakEvenQuote = transmissionGuideInput.repair + repaired.difference;

const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
const signed = (value: number) =>
  value > 0
    ? `${money(value)} in favor of repairing`
    : `${money(Math.abs(value))} in favor of replacing`;

export const transmissionGuide: Guide = {
  slug: "transmission-replacement-cost",
  tool: "car",
  title: "Is It Worth Replacing a Transmission? Quote vs. New Car",
  heading: "Is a transmission replacement worth it, or is it time for another car?",
  description:
    "Is a transmission replacement worth it? Compare your written quote plus four years of running costs with the car you would buy instead, in a worked example.",
  intro:
    "This guide compares your transmission quote with the car you would buy instead, using the calculator's own engine. It publishes no price list: the written quote you were given is the number that decides it.",
  quickAnswer: [
    "It is worth it when the quote plus the next few years of running this car costs less than buying and running the car you would switch to, over the same years. The quote as a share of the car's value does not settle it.",
    `In this guide's fictional example, a ${money(transmissionGuideInput.repair)} transmission on a car that would sell for ${money(transmissionGuideInput.sale)} loses to a ${money(transmissionGuideInput.purchase)} replacement by ${money(Math.abs(repaired.difference))} over four years (${money(repaired.monthlyDifference)} a month), and beats a ${money(transmissionDearerReplacement.purchase)} replacement by ${money(Math.abs(dearer.difference))}.`,
    "Before you pay: check the VIN in NHTSA's recall search, ask the dealer about non-safety service campaigns, and get a written estimate that says whether the transmission is new, remanufactured or salvage.",
  ],
  cta: "Compare my transmission quote with replacing the car",
  ctaNote:
    "Bring the written quote, what your car is worth as it stands, and the price of the actual replacement you would buy.",
  published: "2026-09-23",
  reviewed: "2026-09-19",
  author: "RealCostTools",
  showDefaultExample: false,
  image: {
    src: "/images/guides/transmission-replacement-cost.webp",
    alt: "A removed automatic transmission on a workshop bench beside hand tools, with a signpost pointing one way to Repair and the other to Replace, a car raised on a lift behind it and another car parked outside.",
    caption:
      "The signpost is the whole question: put the transmission back in this car, or buy another one. The illustration carries no amounts; every figure in this guide is in the tables below.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "what-the-quote-decides",
      heading: "A transmission quote is a price, not a decision",
      paragraphs: [
        "By RealCostTools. Sources checked September 19, 2026. For drivers in the United States; all amounts are U.S. dollars.",
        "A transmission quote arrives as a single large number, which can be larger than the car seems to be worth, and it invites a single question: is this car finished? That question cannot be answered by the quote alone, because the alternative to paying it is not zero. The alternative is everything the next car costs over the same period.",
        "So this guide asks a narrower question than the price pages do. Given this quote, this car, and the specific replacement you would actually buy, which option costs less over the years you plan to drive? In the fictional example below the answer is close enough that a different replacement choice reverses it, which is the part a percentage rule of thumb cannot show you.",
      ],
      links: [
        {
          href: "/about",
          label: "About RealCostTools and how the calculations are checked",
        },
      ],
    },
    {
      id: "why-quotes-differ",
      heading: "Rebuilt vs. remanufactured transmission: why quotes differ",
      paragraphs: [
        "Before comparing anything, find out what your quote is actually for. Two quotes for the same failure can be built from different parts and different labor conventions, and the Federal Trade Commission's auto repair guidance sets out both.",
        "On parts, the FTC separates new parts, remanufactured or rebuilt or reconditioned parts, which it describes as restored to a sound working condition, and salvage parts taken from another vehicle without alteration. It notes that many manufacturers warrant a replacement part but not the labor to install it, and that the reliability of salvage parts is seldom guaranteed. When two transmission quotes differ, ask which of these classes each one is built from.",
        "On labor, the FTC describes two conventions: a flat rate based on a published estimate of the time a job should take, or a charge based on the hours the technician actually worked. Ask which one you are being quoted, because the same job can be priced either way.",
      ],
      table: {
        caption: "Part descriptions in the FTC's auto repair guidance, and what each leaves open",
        headers: ["Part description", "What the FTC says", "What it leaves open"],
        rows: [
          [
            "New",
            "Generally made to the original manufacturer's specifications, by the vehicle manufacturer or an independent company.",
            "Price and quality vary; your state may require the shop to tell you if non-original equipment is used.",
          ],
          [
            "Remanufactured, rebuilt, reconditioned",
            "The terms generally mean the same thing: parts restored to a sound working condition.",
            "A part warranty may not cover the labor to install the part again.",
          ],
          [
            "Salvage",
            "Used parts taken from another vehicle without alteration.",
            "Reliability is seldom guaranteed, and it may be the only source for some items.",
          ],
        ],
        notes: [
          "This table restates the FTC's descriptions of part types. It assigns no price to any of them, and it is not advice about which to choose for your vehicle.",
        ],
      },
      sourceIndexes: [0],
    },
    {
      id: "before-you-authorize",
      heading: "What to settle before you authorize transmission work",
      paragraphs: [
        "A transmission job is exactly the case the FTC has in mind when it says to consider a second opinion for expensive or complicated repairs. It also suggests asking whether there is a diagnostic charge if you decide to have the work done elsewhere, since many shops charge for diagnostic time, and notes that shops doing only diagnostic work, with no parts or repairs to sell, may be able to give an objective opinion about which repairs are necessary.",
        "Two of the cheapest possible outcomes are that somebody else pays. Check the vehicle by VIN in NHTSA's recall database first, and read what that search does not cover. NHTSA lists as outside its results: recalls already repaired; some recently announced recalls for which not all VINs have been identified; recalls more than fifteen years old, unless the manufacturer offers more coverage; recalls from small manufacturers; recalls involving an international vehicle; and manufacturer customer service or other non-safety recall campaigns. That last exclusion is the one to act on, because an extended-coverage or goodwill program for a known fault is not a safety recall. Ask the dealer directly instead of treating a clean VIN search as a final answer.",
        "Then read whatever coverage you already hold. The FTC states plainly that there is no standard warranty on repairs, and that warranties may be limited by time, mileage, deductibles, which businesses may perform the work, and the procedures required to get reimbursed. The same applies to a service contract bought separately.",
      ],
      checklist: [
        "A written estimate identifying the condition to be repaired, the parts needed and the anticipated labor charge, with a signed copy for you.",
        "A statement that the shop will contact you for approval before exceeding a specified amount of time or money; state law may require this.",
        "Whether the quote is flat-rate labor or actual hours, and whether the transmission is new, remanufactured or salvage.",
        "A VIN check in NHTSA's recall database, plus a direct question to the dealer about non-safety campaigns.",
        "The exact terms of any existing warranty or service contract, including who must perform the work.",
        "What your car is worth as it stands, with the fault disclosed, and what a repaired one would fetch.",
      ],
      sourceIndexes: [0, 1],
    },
    {
      id: "worked-example",
      heading: "Worked example: a $3,800 transmission or a $9,000 replacement",
      paragraphs: [
        "Every input here is fictional. These are not national average transmission prices, current repair-shop quotes, or typical figures for any particular model. Replace all of them with your own.",
        "Assume the transmission job restores normal operation and the car then has four more usable years; that you would otherwise buy a $9,000 used car with $900 in acquisition fees, paying cash; that both cars cover 12,000 miles a year at $3.50 a gallon; and that the car as it stands, with the fault disclosed, would sell for $2,500. Assume no financing on either side, no further repairs beyond the $600 already expected, and no downtime costs. These are undiscounted costs: future payments are added at their stated dollar amounts without adjusting for the time value of money.",
      ],
      table: {
        caption:
          "Fictional four-year comparison: 12,000 miles a year, $3.50 a gallon, cash purchase",
        headers: ["Input or calculated cost", "Repair this car", "Buy the replacement"],
        rows: [
          [
            "Upfront work or purchase",
            `${money(transmissionGuideInput.repair)} transmission`,
            `${money(transmissionGuideInput.purchase)} car`,
          ],
          ["Other known near-term repairs", money(transmissionGuideInput.otherRepairs), money(0)],
          ["Acquisition fees", money(0), money(transmissionGuideInput.fees)],
          [
            "Credit for selling the current car",
            money(0),
            `−${money(transmissionGuideInput.sale)}`,
          ],
          [
            "Fuel over four years",
            money(repaired.oldFuel * transmissionGuideInput.years),
            money(repaired.newFuel * transmissionGuideInput.years),
          ],
          [
            "Maintenance and insurance over four years",
            money(
              (transmissionGuideInput.oldMaintenance + transmissionGuideInput.oldInsurance) *
                transmissionGuideInput.years,
            ),
            money(
              (transmissionGuideInput.newMaintenance + transmissionGuideInput.newInsurance) *
                transmissionGuideInput.years,
            ),
          ],
          [
            "Value left at the end of four years",
            `−${money(transmissionGuideInput.oldResidual)}`,
            `−${money(transmissionGuideInput.newResidual)}`,
          ],
          ["Net four-year comparison cost", money(repaired.keep), money(repaired.replace)],
        ],
        notes: [
          `Fuel: 12,000 miles ÷ 25 MPG × $3.50 = ${money(repaired.oldFuel)} a year for the repaired car, and 12,000 ÷ 30 × $3.50 = ${money(repaired.newFuel)} for the replacement.`,
          `Repairing totals ${money(repaired.keep)} over four years, or ${money(repaired.keepPerYear)} a year. Replacing totals ${money(repaired.replace)}. The difference is ${money(Math.abs(repaired.difference))} ${repaired.difference > 0 ? "in favor of repairing" : "in favor of replacing"}, which is ${money(repaired.monthlyDifference)} a month over the four years.`,
          `The transmission quote is ${repaired.repairPercent}% of what the car would sell for as it stands. A rule of thumb that stops there would call this obvious. The full comparison puts the two options ${money(repaired.monthlyDifference)} a month apart, which is close enough that the choice of replacement decides it.`,
        ],
      },
    },
    {
      id: "replacement-choice-decides",
      heading: "Change the replacement, not the quote, and the answer flips",
      paragraphs: [
        "Keep the transmission quote, the car, the mileage and the fuel price exactly as above. Change only the car you would buy instead: a $14,000 used car with the same $900 in fees, worth $7,000 after four years rather than $4,500.",
        "Nothing about the transmission has changed, and nothing about the failure has changed. The decision reverses because the thing you are comparing against is different.",
      ],
      table: {
        caption: "The same repair, compared against two different replacements",
        headers: ["Replacement considered", "Repair this car", "Buy the replacement", "Difference"],
        rows: [
          [
            `${money(transmissionGuideInput.purchase)} car, ${money(transmissionGuideInput.newResidual)} left after four years`,
            money(repaired.keep),
            money(repaired.replace),
            signed(repaired.difference),
          ],
          [
            `${money(transmissionDearerReplacement.purchase)} car, ${money(transmissionDearerReplacement.newResidual)} left after four years`,
            money(dearer.keep),
            money(dearer.replace),
            signed(dearer.difference),
          ],
        ],
        notes: [
          "Both rows use the same repair quote, the same four years, the same 12,000 miles a year and the same running costs for the repaired car. Only the replacement differs.",
          "This is why a price-per-model list cannot answer the question. The quote is one of the two numbers being compared, and in this example it is not the one that moved the result.",
        ],
      },
    },
    {
      id: "break-even-quote",
      heading: "The transmission replacement cost at which repairing breaks even",
      paragraphs: [
        `Holding every other input constant, a dollar added to the transmission quote adds a dollar to the cost of keeping the car. In the first comparison the two options meet at a quote of ${money(breakEvenQuote)}: below that, repairing costs less over the four years; above it, the ${money(transmissionGuideInput.purchase)} replacement does.`,
        "That threshold belongs to this set of assumptions only. It is not a repair limit for transmissions, and it is not a prediction that either car will last four years. The general method, and the traps in it, are in the repair-or-replace guide.",
      ],
      links: [
        {
          href: "/guides/repair-car-or-replace",
          label: "How the repair-or-replace comparison works, and where it breaks down",
        },
      ],
    },
    {
      id: "what-changes-the-answer",
      heading: "What would change this answer",
      paragraphs: [
        "The calculator's sensitivity section changes one assumption at a time, holding everything else constant. Applied to the first comparison, these are the results it reports.",
      ],
      table: {
        caption: "One assumption changed at a time, from the first comparison",
        headers: ["Change", "Difference over four years"],
        rows: [
          ["Another $2,000 of repairs on the repaired car", signed(repaired.extraRepairDifference)],
          [
            `Replacement worth ${money(repaired.residualReduction)} less after four years`,
            signed(repaired.lowerNewResidualDifference),
          ],
          ["Replacement gets 5 more MPG", signed(repaired.betterMpgDifference)],
          ["Replacement insurance $500 a year higher", signed(repaired.extraInsuranceDifference)],
        ],
        notes: [
          `The last two rows land on the same figure by coincidence, not by error: $500 a year of extra insurance over four years is ${money(500 * transmissionGuideInput.years)}, the same amount as the resale change above it. Either one on its own is enough to reverse the ${money(Math.abs(repaired.difference))} result.`,
          "These are demonstrations, not probabilities. Nothing here says a second repair is likely; it says what a second repair would do to the comparison if it happened.",
          "Annual mileage moves both sides at once and is worth checking before anything else. If your driving is about to change, model the mileage you will actually do rather than last year's.",
        ],
      },
      links: [
        {
          href: "/guides/five-day-rto-commute-cost",
          label: "What a change in office days does to annual mileage and cost",
        },
      ],
    },
    {
      id: "is-it-worth-replacing-a-transmission",
      heading: "So is it worth replacing a transmission?",
      paragraphs: [
        "As a money question, it is worth it when the quote plus the cost of running that car for the years you expect from it comes to less than everything the replacement would cost over those same years. Nothing about the word transmission changes that arithmetic; the job is expensive enough that the comparison can be close, as it is in this example.",
        "A large repair on a low-value car is not automatically wasted money. In the first comparison the repair loses by about thirty dollars a month, and a cheaper quote, a costlier replacement, or a repaired car that lasts a fifth year would each be enough to reverse it. What settles it is your own set of numbers, not a ratio.",
        "Two things the arithmetic cannot settle: whether the car is safe and sound apart from the transmission, and whether you can tolerate the risk of another failure in a car that has already had one. A mechanic answers the first. Only you can answer the second, and a comparison that is close on money is exactly where that judgement should decide it.",
      ],
    },
    {
      id: "limits",
      heading: "What this guide does not tell you",
      paragraphs: [
        "It does not tell you what your transmission should cost. No price here is a market figure, and we hold no labor rates or parts prices for any model. Get a written quote, then bring the number back.",
        "It does not diagnose anything. The FTC notes that a red oily spot under a car indicates a transmission or power-steering fluid leak, which is a reason to have it looked at, not a conclusion about what has failed or what it will take to fix.",
        "It does not model everything. Federal ownership-cost statistics bundle maintenance, repair and tires into one category, so a one-off transmission job has no separate line even in the national figures. This comparison likewise excludes downtime, rental cars, towing, the time cost of arranging any of it, and any difference in how the two cars are financed.",
      ],
      sourceIndexes: [0, 2],
    },
    {
      id: "run-your-own-quote",
      heading: "Run your own quote through it",
      paragraphs: [
        "Enter the transmission quote as the repair, what the car would sell for as it stands as the current value, the years you expect from the repair as both the remaining life and the comparison period, and the actual replacement you would buy. The calculator reports both totals, the difference, and the monthly equivalent.",
        "If you enter a comparison period longer than the life you expect from the repaired car, it reports the comparison as incomplete and withholds a winner rather than inventing the cost of getting around after the car stops working. That is the honest answer to an unanswerable question, and it is a sign to shorten the period.",
      ],
      links: [
        {
          href: "/tools/car-repair-vs-replace#calculator",
          label: "Compare my transmission quote with replacing the car",
        },
      ],
    },
  ],
  sources: [
    {
      title: "FTC: Auto Repair Basics",
      url: "https://consumer.ftc.gov/articles/auto-repair-basics",
      context:
        "Used for part descriptions (new, remanufactured, salvage), the two labor-pricing conventions, what a written estimate should contain, the second-opinion and diagnostic-charge guidance, the absence of a standard repair warranty, and the fluid-color note. No price, no transmission-specific guidance and no repair recommendation is taken from it. Checked September 19, 2026.",
    },
    {
      title: "NHTSA: Check for Recalls",
      url: "https://www.nhtsa.gov/recalls",
      context:
        "Used for the VIN recall check and, more importantly, for NHTSA's own list of what that search does not return, including manufacturer customer service campaigns. No specific transmission recall, investigation or complaint is cited here, and a clean search is not evidence that a vehicle has no defect. Checked September 19, 2026.",
    },
    {
      title: "BTS: Average Cost of Owning and Operating an Automobile, Table 3-17",
      url: "https://www.bts.gov/content/average-cost-owning-and-operating-automobilea-assuming-15000-vehicle-miles-year",
      context:
        "Used only for how national ownership costs are constructed: 15,000 miles a year, and a category that has combined maintenance, repair and tires since 2017, which is why a transmission job has no separate national line. No dollar figure from the table is used in this guide; its values sit in a downloadable dataset that was not opened, and the page notes that methodology changes in 1985, 2004 and 2017 make years before and after those points non-comparable. Checked September 19, 2026.",
    },
  ],
};
