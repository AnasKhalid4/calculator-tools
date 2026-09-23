import type { Guide } from "./guides";
import { carDefault } from "./defaults";
import { calculateCar } from "./calculations/car";

// Every input below is fictional. These are not national average engine prices,
// current shop quotes, or typical values for any particular model.
export const engineGuideInput = {
  ...carDefault,
  repair: 5000,
  otherRepairs: 800,
  sale: 1250,
  life: 3,
  years: 3,
  purchase: 12000,
  fees: 1200,
  financing: "cash" as const,
  miles: 12000,
  gas: 3.5,
  oldMaintenance: 1300,
  oldInsurance: 1300,
  oldMpg: 20,
  oldResidual: 1750,
  newMaintenance: 700,
  newInsurance: 2000,
  newMpg: 30,
  newResidual: 5500,
};

// The same engine job and the same replacement, kept for longer.
export const engineGuideFourYear = { ...engineGuideInput, life: 4, years: 4 };
export const engineGuideFiveYear = { ...engineGuideInput, life: 5, years: 5 };

const third = calculateCar(engineGuideInput);
const fourth = calculateCar(engineGuideFourYear);
const fifth = calculateCar(engineGuideFiveYear);
const breakEvenQuote = engineGuideInput.repair + third.difference;
const oldPerYear = engineGuideInput.oldMaintenance + engineGuideInput.oldInsurance + third.oldFuel;
const newPerYear = engineGuideInput.newMaintenance + engineGuideInput.newInsurance + third.newFuel;

const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
// Headings name round amounts without cents, as the other guides' worked-example headings do.
const whole = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
const signed = (value: number) =>
  value === 0
    ? "The two options cost the same"
    : value > 0
      ? `${money(value)} in favor of repairing`
      : `${money(Math.abs(value))} in favor of replacing`;

export const engineGuide: Guide = {
  slug: "engine-replacement-cost",
  tool: "car",
  title: "Is It Worth Replacing an Engine? Quote vs. Another Car",
  heading: "Is replacing the engine cheaper than replacing the car?",
  description:
    "Is replacing an engine worth it? Put the quote next to the car you would buy instead, and see why a longer ownership period can make the cheaper repair lose.",
  intro:
    "This guide compares your engine quote with the car you would buy instead, using the calculator's own engine. It publishes no price list, because your written quote is the number that decides it, and it shows why assuming the new engine will last for years makes the repair look worse rather than better.",
  quickAnswer: [
    "It is worth it when the quote plus the cost of running the older car for the years you honestly expect costs less than the car you would buy instead, over the same years.",
    `In this guide's fictional example, a ${money(engineGuideInput.repair)} engine in a car worth ${money(engineGuideInput.sale)} as it stands beats a ${money(engineGuideInput.purchase)} replacement by ${money(third.difference)} over three years, ties at four and loses by ${money(Math.abs(fifth.difference))} at five, because the older car costs ${money(oldPerYear - newPerYear)} a year more to run.`,
    "Check first whether someone else pays: open recalls, non-safety service campaigns, and any warranty or service contract you hold. The federal emission control warranty does not cover the engine itself.",
  ],
  cta: "Compare my engine quote with replacing the car",
  ctaNote:
    "Bring the written quote, what the car is worth as it stands with the engine dead, and the price of the actual replacement you would buy.",
  published: "2026-09-23",
  reviewed: "2026-09-19",
  author: "RealCostTools",
  showDefaultExample: false,
  image: {
    src: "/images/guides/engine-replacement-cost.webp",
    alt: "An older gray sedan in a repair shop with its hood open and an engine on a wheeled stand beside it, a newer white sedan parked across the shop, and a clipboard, calculator and car key on a workbench.",
    caption:
      "The engine back in the old car, or the other car across the shop. The illustration carries no amounts; every figure in this guide is in the tables below.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "engine-stopped",
      heading: "An engine quote arrives with the car already stopped",
      paragraphs: [
        "By RealCostTools. Sources checked September 19, 2026. For drivers in the United States; all amounts are U.S. dollars.",
        "A failed engine differs from a car that is slowly wearing out in one practical respect: the car may not run while you think about it. That puts pressure on the decision which the arithmetic below cannot see, and nothing here is a reason to keep driving a car that has overheated or lost oil pressure.",
        "The question this guide answers is narrower than the one the price pages answer. Given this quote, this car, and the replacement you would actually buy, which option costs less over the years you will drive? In the fictional example below, repairing wins at three years, the two options are identical at four, and repairing loses at five. The engine quote is the same number in all three.",
      ],
      links: [
        {
          href: "/about",
          label: "About RealCostTools and how the calculations are checked",
        },
      ],
    },
    {
      id: "who-else-might-pay",
      heading: "Before you price anything, find out who else might pay",
      paragraphs: [
        "The cheapest possible engine is one somebody else pays for. Three free checks establish whether that is possible, and the table sets out what each reaches. Two of the details in it are worth pulling out first.",
        "The first is procedural. The Environmental Protection Agency states that to have the manufacturer pay under a federal emission control warranty you must use a facility the manufacturer has authorized, and that a repair facility which is not authorized is not obligated to advise you of parts that are covered. The shop writing your quote may be entirely honest and still have no duty to mention coverage you already hold.",
        "The second is that there are two recall searches, and the VIN search is not the one that helps here. A VIN search at the National Highway Traffic Safety Administration returns unrepaired safety recalls for that specific vehicle; a year, make and model search instead returns recalls, investigations, complaints and manufacturer communications. If your failure is a known pattern in your model, it is the second search that shows it, and a clean VIN result says nothing either way.",
      ],
      table: {
        caption: "Three free checks before authorizing an engine job, and what each one leaves out",
        headers: ["Check", "What it can reach", "What it does not reach"],
        rows: [
          [
            "Federal emission control warranties",
            "Emission control parts that fail from a defect in materials or workmanship, for 2 years or 24,000 miles; and the catalytic converters, emissions control computer and on-board diagnostic computer for 8 years or 80,000 miles from the original sale. Used vehicles included.",
            "The engine itself: those three are the only specified major components. Coverage can be denied where the failure came from improper use or from not following the written maintenance instructions.",
          ],
          [
            "NHTSA recall, investigation and complaint search",
            "Unrepaired safety recalls for one VIN, or recalls, investigations, complaints and manufacturer communications for a year, make and model. Where a recall applies the manufacturer must repair, replace, refund or, in rare cases, repurchase, and the remedy is free to the owner.",
            "Recalls already repaired, some recently announced ones, recalls over fifteen years old unless the manufacturer offers more coverage, small manufacturers, international vehicles, and manufacturer customer service or other non-safety campaigns.",
          ],
          [
            "Your own warranty or service contract",
            "Whatever it says in writing: what is covered, the deductible, where the repairs must be performed, and whether the company pays the shop or reimburses you.",
            "Anything assumed. The FTC states plainly that there is no standard warranty on repairs, and that warranties may be limited by time, mileage, deductibles and which businesses may do the work.",
          ],
        ],
        notes: [
          "This table restates what each source says about its own check. It is not a statement that any particular engine failure is covered, and a clean result is not evidence that a vehicle has no defect.",
        ],
      },
      sourceIndexes: [0, 1, 2],
    },
    {
      id: "what-kind-of-engine",
      heading: "Rebuilt, remanufactured or salvage engine, and who warrants the labor",
      paragraphs: [
        "The FTC classifies parts as new; as remanufactured, rebuilt or reconditioned, terms it says generally mean the same thing and describe parts restored to a sound working condition; or as salvage, used parts taken from another vehicle without alteration, whose reliability it says is seldom guaranteed. Two quotes for the same failure can be built from different classes, so ask which class each quote uses.",
        "One line matters more for an engine than for almost any other part: the FTC notes that many manufacturers warrant replacement parts but not the labor to install them. Fitting an engine is a large share of the quote, so a part-only warranty can leave you paying the expensive half twice if the replacement fails. Ask what the warranty covers before comparing prices at all.",
      ],
      checklist: [
        "Whether the engine is new, remanufactured or salvage, in those words and in writing.",
        "Whether any part warranty covers the labor to install the part a second time.",
        "Whether labor is quoted at a flat published rate or at the hours actually worked; the FTC describes both conventions.",
        "Whether the technician has worked on your make and model before.",
        "A written estimate naming the condition to be repaired, the parts needed and the anticipated labor charge, signed.",
        "A completed repair order afterwards, listing each repair, the parts and their cost, labor charges, and the odometer reading at drop-off and at completion.",
      ],
      sourceIndexes: [0],
    },
    {
      id: "value-collapsed",
      heading: `Why the quote is ${third.repairPercent}% of the car's value, and why that means little`,
      paragraphs: [
        "One rule of thumb says never to spend more on a repair than the car is worth. Applied to an engine it almost always says no, for a circular reason: a car that will not run is worth far less than the same car running, so its value falls toward what someone will pay to tow it away. The failure you are pricing created the number you are dividing by.",
        `In the example below, a ${whole(engineGuideInput.repair)} engine job sits against a car worth ${whole(engineGuideInput.sale)} as it stands, ${third.repairPercent}% of its value, which would rule out the repair instantly. The full comparison puts repairing ahead over three years. The collapse also works in your favor: the credit you give up by keeping the car is only that ${whole(engineGuideInput.sale)}, not what it would fetch running. Neither effect is captured by a percentage.`,
      ],
    },
    {
      id: "worked-example",
      heading: `Worked example: a ${whole(engineGuideInput.repair)} engine or a ${whole(engineGuideInput.purchase)} replacement`,
      paragraphs: [
        "Every input here is fictional. These are not national average engine prices, current repair-shop quotes, salvage or remanufactured engine prices, or typical figures for any particular model. Replace all of them with your own.",
        `Assume the engine job returns the car to normal running order and you then keep it three years; that the alternative is a ${whole(engineGuideInput.purchase)} used car with ${whole(engineGuideInput.fees)} in acquisition fees, paid in cash; that both cars cover ${engineGuideInput.miles.toLocaleString("en-US")} miles a year at ${money(engineGuideInput.gas)} a gallon; and that the car as it stands, with the engine dead, would sell for ${whole(engineGuideInput.sale)}. Assume no financing on either side, no further repairs beyond the ${whole(engineGuideInput.otherRepairs)} already expected, and no towing, rental or downtime costs. These are undiscounted costs: future payments are added at their stated dollar amounts without adjusting for the time value of money.`,
      ],
      table: {
        caption: `Fictional three-year comparison: ${engineGuideInput.miles.toLocaleString("en-US")} miles a year, ${money(engineGuideInput.gas)} a gallon, cash purchase`,
        headers: ["Input or calculated cost", "Repair this car", "Buy the replacement"],
        rows: [
          [
            "Upfront work or purchase",
            `${money(engineGuideInput.repair)} engine`,
            `${money(engineGuideInput.purchase)} car`,
          ],
          ["Other known near-term repairs", money(engineGuideInput.otherRepairs), money(0)],
          ["Acquisition fees", money(0), money(engineGuideInput.fees)],
          ["Credit for selling the current car", money(0), `−${money(engineGuideInput.sale)}`],
          [
            "Fuel over three years",
            money(third.oldFuel * engineGuideInput.years),
            money(third.newFuel * engineGuideInput.years),
          ],
          [
            "Maintenance and insurance over three years",
            money(
              (engineGuideInput.oldMaintenance + engineGuideInput.oldInsurance) *
                engineGuideInput.years,
            ),
            money(
              (engineGuideInput.newMaintenance + engineGuideInput.newInsurance) *
                engineGuideInput.years,
            ),
          ],
          [
            "Value left at the end of three years",
            `−${money(engineGuideInput.oldResidual)}`,
            `−${money(engineGuideInput.newResidual)}`,
          ],
          ["Net three-year comparison cost", money(third.keep), money(third.replace)],
        ],
        notes: [
          `Fuel: ${engineGuideInput.miles.toLocaleString("en-US")} miles ÷ ${engineGuideInput.oldMpg} MPG × ${money(engineGuideInput.gas)} = ${money(third.oldFuel)} a year for the repaired car, and ${engineGuideInput.miles.toLocaleString("en-US")} ÷ ${engineGuideInput.newMpg} × ${money(engineGuideInput.gas)} = ${money(third.newFuel)} for the replacement.`,
          `Repairing totals ${money(third.keep)} over three years, or ${money(third.keepPerYear)} a year. Replacing totals ${money(third.replace)}. The difference is ${money(Math.abs(third.difference))} in favor of repairing, which is ${money(third.monthlyDifference)} a month.`,
          `Holding everything else constant, the two options meet at a quote of ${money(breakEvenQuote)}: below that, repairing costs less over the three years; above it, the ${money(engineGuideInput.purchase)} replacement does. That threshold belongs to this set of assumptions only, and it is not a repair limit for engines.`,
        ],
      },
    },
    {
      id: "longer-life-does-not-help",
      heading: "A longer engine life does not rescue the repair",
      paragraphs: [
        "A replacement engine invites a natural conclusion: a long life settles the argument, and if the engine lasts, the repair must win. In this comparison it does the opposite.",
        "The table holds every input constant, including the quote, and changes only how long you keep the repaired car, moving the comparison period with it so both sides cover the same years. What decides it is that the repaired car costs more per year to run than the replacement would.",
        "Most of that yearly difference is fuel, the part people are most likely to assume away. A replacement engine can restore the economy a car had when healthy, but it cannot change the car's design, weight or gearing. Do not read the ceiling off a label either: the EPA states that fuel economy ratings exist so consumers can compare vehicles, are not a guarantee of what any driver will achieve, and vary with how and where you drive and with vehicle condition and maintenance. Use the economy you have measured across a few tanks for the car you own.",
      ],
      table: {
        caption:
          "The same engine job and the same replacement, held for three, four and five years",
        headers: [
          "Years you keep the repaired car",
          "Repair this car",
          "Buy the replacement",
          "Difference",
        ],
        rows: [
          ["Three years", money(third.keep), money(third.replace), signed(third.difference)],
          ["Four years", money(fourth.keep), money(fourth.replace), signed(fourth.difference)],
          ["Five years", money(fifth.keep), money(fifth.replace), signed(fifth.difference)],
        ],
        notes: [
          `Each extra year adds ${money(oldPerYear)} to the repaired car and ${money(newPerYear)} to the replacement: ${money(engineGuideInput.oldMaintenance)} of maintenance, ${money(engineGuideInput.oldInsurance)} of insurance and ${money(third.oldFuel)} of fuel, against ${money(engineGuideInput.newMaintenance)}, ${money(engineGuideInput.newInsurance)} and ${money(third.newFuel)}. The ${money(oldPerYear - newPerYear)} a year between them is what moves the answer.`,
          `At four years the two options are identical at ${money(fourth.keep)} each. Before that the repair is ahead, after it the replacement is, and the engine quote never changes.`,
          "The older car is the more expensive one to run here, so every additional year spends more of the purchase price you avoided by not buying. A long engine life is worth having, but on these inputs it is not the argument for the repair that it sounds like.",
        ],
      },
      links: [
        {
          href: "/guides/repair-car-or-replace",
          label:
            "Why a comparison period longer than the car's remaining life is reported as incomplete",
        },
      ],
      sourceIndexes: [2],
    },
    {
      id: "what-changes-the-answer",
      heading: "What would change this answer",
      paragraphs: [
        "The calculator's sensitivity section changes one assumption at a time and holds everything else constant. Applied to the three-year comparison, these are the results it reports.",
      ],
      table: {
        caption: "One assumption changed at a time, from the three-year comparison",
        headers: ["Change", "Difference over three years"],
        rows: [
          [
            `Another ${money(2000)} of repairs on the repaired car`,
            signed(third.extraRepairDifference),
          ],
          [
            `Replacement worth ${money(third.residualReduction)} less after three years`,
            signed(third.lowerNewResidualDifference),
          ],
          ["Replacement gets 5 more MPG", signed(third.betterMpgDifference)],
          [
            `Replacement insurance ${money(500)} a year higher`,
            signed(third.extraInsuranceDifference),
          ],
        ],
        notes: [
          `Five more miles per gallon is worth ${engineGuideInput.miles.toLocaleString("en-US")} ÷ ${engineGuideInput.newMpg + 5} × ${money(engineGuideInput.gas)} = ${money(1200)} a year against ${money(third.newFuel)}, a saving of ${money(200)} a year. Over three years that is ${money(600)}, exactly the margin the repair had, so the two options land level.`,
          "These are demonstrations, not probabilities. Nothing here says a second repair is likely; it says what one would do to the comparison if it happened.",
          "That first row deserves more weight after an engine job than after most repairs. A replacement engine resets one component. The cooling system, the transmission, the suspension and the body around it are exactly as old as they were the day before.",
        ],
      },
    },
    {
      id: "is-it-worth-replacing-an-engine",
      heading: "So is it worth replacing an engine?",
      paragraphs: [
        "On the inputs above, the same quote wins at three years and loses at five.",
        "Which means the question that decides it is not whether the engine will last. It is how long the rest of the car will last, and what that car costs you per year while it does. An engine quote invites you to think about the engine; the arithmetic is mostly about everything else.",
        "Two things the comparison cannot settle. Whether the car is sound apart from the engine is a question for a mechanic, and the answer sets the period you may assume. Whether you can tolerate being stranded a second time is yours alone, and it deserves weight in a decision this close.",
      ],
      links: [
        {
          href: "/guides/transmission-replacement-cost",
          label:
            "The same comparison for a transmission quote, where the replacement you choose decides it",
        },
      ],
    },
    {
      id: "limits",
      heading: "What this guide does not tell you",
      paragraphs: [
        "It does not tell you what your engine should cost. No figure here is a market price, and we hold no labor rates or parts prices for any model. Get a written quote, then bring the number back.",
        "It does not diagnose anything. The FTC lists difficulty starting, a lit check engine light, rough idling or stalling, poor acceleration, poor fuel economy, excessive oil use and an engine that runs on after the key is removed as reasons to get a diagnosis, not as conclusions about what has failed. On one point it is unambiguous rather than diagnostic: a sweet, steamy odor with a hot metallic scent and steam from under the hood means the engine has overheated, and it says to pull over immediately, that continued driving could cause severe engine damage, and that the vehicle should be towed.",
        "It does not model everything. National ownership statistics combine maintenance, repair and tires into one category, so no single repair has its own national line. This comparison excludes towing, a rental while the work is done, the time spent arranging any of it, any difference in financing, and any outstanding loan on the car you own.",
      ],
      sourceIndexes: [0, 3],
    },
    {
      id: "run-your-own-quote",
      heading: "Run your own quote through it",
      paragraphs: [
        "Enter the engine quote as the repair, what the car would sell for as it stands as the current value, the years you honestly expect from the repaired car as both the remaining life and the comparison period, and the actual replacement you would buy. The calculator reports both totals, the difference and the monthly equivalent.",
        "Then run it again with a different number of years and nothing else changed. If the answer moves, as it does above, your decision turns on how long the rest of the car lasts, and that is the question to take back to the mechanic.",
      ],
      links: [
        {
          href: "/tools/car-repair-vs-replace#calculator",
          label: "Compare my engine quote with replacing the car",
        },
      ],
    },
  ],
  sources: [
    {
      title: "FTC: Auto Repair Basics",
      url: "https://consumer.ftc.gov/articles/auto-repair-basics",
      context:
        "Used for the part classes and the point that a part warranty may not cover the labor to install it, the labor-pricing conventions, what a written estimate and a completed repair order should contain, the absence of a standard warranty on repairs, part of its service-contract checklist, the engine trouble symptoms and the overheating instruction. No price and no repair recommendation is taken from it, and its symptom list is not used as a diagnosis. The page carries an August 2012 date. Checked September 19, 2026.",
    },
    {
      title: "NHTSA: Check for Recalls",
      url: "https://www.nhtsa.gov/recalls",
      context:
        "Used for the difference between a VIN search and a year, make and model search, for NHTSA's own list of what the VIN search does not return, and for the remedies a manufacturer must offer at no cost. No specific engine recall, investigation or complaint is cited here, and a clean search is not evidence that a vehicle has no defect. Checked September 19, 2026.",
    },
    {
      title: "EPA: Frequent Questions related to Transportation, Air Pollution, and Climate Change",
      url: "https://www.epa.gov/transportation-air-pollution-and-climate-change/frequent-questions-related-transportation-air",
      context:
        "Used for the federal emission control warranty periods of 2 years or 24,000 miles and, for three specified major components, 8 years or 80,000 miles from the original sale; for the grounds on which coverage can be denied; for the authorized-facility requirement; and separately for what EPA fuel economy ratings are and are not. The separate performance warranty, which turns on failing an emission test in an inspection and maintenance area, is not covered here, and neither are EPA's figures for the adjustments applied to label estimates or the effect of E10. The engine itself is not a covered component and this guide says so; no claim is made that any particular failure is covered. Checked September 19, 2026.",
    },
    {
      title: "BTS: Average Cost of Owning and Operating an Automobile, Table 3-17",
      url: "https://www.bts.gov/content/average-cost-owning-and-operating-automobilea-assuming-15000-vehicle-miles-year",
      context:
        "Used only for how the national figures are constructed: 15,000 vehicle-miles a year, the AAA five-year new-vehicle basis, the single insurance profile, and the combined maintenance, repair and tires category since 2017. No dollar figure from the table is used in this guide; its values sit in a downloadable spreadsheet that was not opened. Checked September 19, 2026.",
    },
  ],
};
