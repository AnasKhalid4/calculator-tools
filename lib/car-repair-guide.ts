import type { Guide } from "./guides";
import { calculateCar } from "./calculations/car";
import { carDefault } from "./defaults";
import { money } from "./format";
import type { CarInput } from "./validation/schemas";

const usd0 = (n: number) => money(n, 0);

// One example car, priced against several replacements. All of it is authored, none of it is a
// market average; the guide says so and lists every input.
export const exampleQuote = 5000;
export const depreciation = 0.1; // of the replacement's price, each year
export const feeRate = 0.08;
const endingValue: Record<number, number> = { 2: 2000, 3: 1500, 4: 1000, 5: 500 };
export const repairCase = (price: number, years: number, over: Partial<CarInput> = {}) =>
  calculateCar({
    ...carDefault,
    repair: exampleQuote,
    sale: 1500,
    life: years,
    years,
    otherRepairs: 600,
    miles: 12000,
    gas: 3.5,
    oldMpg: 24,
    oldMaintenance: 1300,
    oldInsurance: 1300,
    oldResidual: endingValue[years],
    purchase: price,
    fees: Math.round(price * feeRate),
    newMpg: 30,
    newMaintenance: 700,
    newInsurance: 1700,
    newResidual: Math.round(price * (1 - depreciation * years)),
    ...over,
  });
/** The repair quote at which fixing the car and replacing it cost the same. */
export const breakEvenQuote = (price: number, years: number) =>
  exampleQuote + repairCase(price, years).difference;

export const prices = [8000, 12000, 16000, 20000, 25000, 30000];
export const horizons = [2, 3, 4, 5];
export const breakEvenRows = prices.map((price) => ({
  price,
  quotes: horizons.map((years) => breakEvenQuote(price, years)),
}));

export const cheaper = repairCase(12000, 3);
export const dearer = repairCase(25000, 3);
const middle = 20000;
export const base = repairCase(middle, 3);
export const variations = {
  secondRepair: base.extraRepairDifference,
  fasterDepreciation: repairCase(middle, 3, { newResidual: middle * 0.55 }).difference,
  loan: repairCase(middle, 3, { financing: "loan", apr: 8, term: 60 }).difference,
  longer: repairCase(middle, 5).difference,
};
const verdict = (difference: number) =>
  Math.abs(difference) < 0.5
    ? "About even"
    : difference > 0
      ? `Repairing costs ${usd0(difference)} less`
      : `Replacing costs ${usd0(-difference)} less`;
const quote = (n: number) => (n < 100 ? "Replace" : usd0(n));

export const carRepairGuide: Guide = {
  slug: "transmission-replacement-cost",
  tool: "car",
  title: "Is It Worth Replacing a Transmission or Engine? The Math",
  heading: "Is it worth replacing a transmission or engine, or should you buy another car?",
  description:
    "See the highest transmission or engine quote worth paying against an $8,000 to $30,000 replacement, how to work out your own number, and who else might pay.",
  intro: `It’s worth it when the repair, plus the next few years of running your car, costs less than buying and running the car you’d get instead. In our example, a ${usd0(exampleQuote)} repair beats buying a ${usd0(25000)} car over three years by ${usd0(dearer.difference)}, but loses to a ${usd0(12000)} car by ${usd0(-cheaper.difference)}. The car you’d replace it with matters as much as the quote.`,
  quickAnswer: [
    "Compare the repair with your real alternative, not with what your car is worth. A broken car sells for little, so almost any big repair looks too expensive next to it.",
    `Over three years, the example car is worth repairing up to ${usd0(breakEvenQuote(12000, 3))} if you’d buy a ${usd0(12000)} car instead, and up to ${usd0(breakEvenQuote(20000, 3))} if you’d buy a ${usd0(20000)} one.`,
    "Before you pay, check for a recall, an emissions warranty or a service contract. Someone else may owe you the repair.",
    "Money isn’t the whole decision. If the rest of the car isn’t safe or sound, a good price on one part doesn’t fix that.",
  ],
  cta: "Compare my repair quote",
  ctaNote:
    "You’ll need the written quote, what your car would sell for as it is, and the price of the car you’d buy instead.",
  published: "2026-09-23",
  reviewed: "2026-12-28",
  image: {
    src: "/images/guides/engine-replacement-cost.webp",
    alt: "An older gray sedan in a repair shop with its hood open and an engine on a wheeled stand beside it, a newer white sedan parked across the shop, and a clipboard, calculator and car key on a workbench.",
    caption:
      "The repair is only half of the comparison. The other half is what the next car would cost you.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "highest-quote",
      heading: "The highest repair quote worth paying",
      paragraphs: [
        "Each amount below is the point where fixing the car and replacing it cost the same. If your quote is lower, repairing costs less over those years. If it’s higher, replacing does.",
        "Read across for how long you’d keep the car, and down for the price of the car you’d buy instead.",
      ],
      table: {
        caption: "Break-even repair quote for the example car",
        headers: ["Price of the car you’d buy", ...horizons.map((y) => `Keep it ${y} years`)],
        rows: breakEvenRows.map((r) => [usd0(r.price), ...r.quotes.map(quote)]),
        notes: [
          "The example car: worth $1,500 broken, 24 MPG, $1,300 a year for maintenance and $1,300 for insurance, $600 of other repairs coming, and worth $2,000 after two years, falling $500 a year after that.",
          "The replacement: paid in cash, 8% on top for tax and fees, loses 10% of its price each year, 30 MPG, $700 a year for maintenance and $1,700 for insurance. Both cars drive 12,000 miles a year on $3.50 gas.",
          "These are example figures, not averages. Put your own into the calculator and the break-even will move.",
        ],
      },
      links: [
        {
          href: "/tools/car-repair-vs-replace#calculator",
          label: "Find the break-even for your own car",
        },
      ],
    },
    {
      id: "full-example",
      heading: `Where a ${usd0(exampleQuote)} repair wins and loses`,
      paragraphs: [
        "Here is the whole three-year cost behind that table, for the same repair against two different replacements. Nothing about the broken car changes between the columns.",
      ],
      table: {
        caption: "Three-year cost: repair the example car, or buy another one",
        headers: ["Cost over three years", "Repair it", "Buy a $12,000 car", "Buy a $25,000 car"],
        rows: [
          ["Repair or purchase", "$5,000", "$12,000", "$25,000"],
          ["Tax and fees", "$0", usd0(12000 * feeRate), usd0(25000 * feeRate)],
          ["Other repairs you expect", "$600", "$0", "$0"],
          ["Money back for the broken car", "$0", "−$1,500", "−$1,500"],
          ["Gas", usd0(cheaper.oldFuel * 3), usd0(cheaper.newFuel * 3), usd0(dearer.newFuel * 3)],
          ["Maintenance", usd0(3900), usd0(2100), usd0(2100)],
          ["Insurance", usd0(3900), usd0(5100), usd0(5100)],
          ["What the car is worth at the end", "−$1,500", "−$8,400", "−$17,500"],
          ["Total", usd0(cheaper.keep), usd0(cheaper.replace), usd0(dearer.replace)],
        ],
        notes: [
          `Against the ${usd0(12000)} car, replacing costs ${usd0(-cheaper.difference)} less, or ${usd0(-cheaper.difference / 36)} a month. Against the ${usd0(25000)} car, repairing costs ${usd0(dearer.difference)} less, or ${usd0(dearer.difference / 36)} a month.`,
        ],
      },
    },
    {
      id: "what-changes-it",
      heading: "What changes the answer",
      paragraphs: [
        `Take the example repair against a ${usd0(middle)} car over three years. It’s close: ${verdict(base.difference).toLowerCase()}. Change one thing at a time and the answer moves:`,
      ],
      table: {
        caption: `One change at a time, ${usd0(exampleQuote)} repair against a ${usd0(middle)} car`,
        headers: ["If this changes", "The result"],
        rows: [
          ["Nothing", verdict(base.difference)],
          ["The repaired car needs another $2,000 of work", verdict(variations.secondRepair)],
          ["You take a five-year loan at 8% for the other car", verdict(variations.loan)],
          [
            "The other car loses 15% of its price a year instead of 10%",
            verdict(variations.fasterDepreciation),
          ],
          ["You keep the car five years instead of three", verdict(variations.longer)],
        ],
        notes: [
          "AAA’s 2026 study found new cars lose $4,422 a year on an average price of $39,376, about 11% a year.",
        ],
      },
      checklist: [
        "Time only helps if the rest of the car lasts. If a mechanic gives it two more years, compare two years, not five.",
        "A car loan adds interest to the replacement. Compare total costs, not a monthly payment with a repair bill.",
        "If you still owe money on the broken car, that debt stays yours either way. Add it to both sides.",
      ],
      sourceIndexes: [3],
    },
    {
      id: "transmission-or-engine",
      heading: "Transmission or engine: what’s different",
      paragraphs: [
        "The math is the same for both. What changes is the car around the repair.",
        "A car with a dead engine doesn’t run, so its sale value collapses. That makes the repair look huge next to the car’s value, but it also means you give up very little by keeping it.",
        "In both cases the new part resets one component. The cooling system, suspension and body are as old as they were yesterday, which is why the “another $2,000 of work” row above deserves a hard look.",
        "The Federal Trade Commission describes three kinds of replacement parts. Two quotes can differ simply because they use different ones, so ask which kind each quote includes:",
      ],
      table: {
        caption: "Kinds of parts in a repair quote, as the FTC describes them",
        headers: ["Part", "What it means", "What to ask"],
        rows: [
          [
            "New",
            "Made to the original manufacturer’s specifications, by the carmaker or another company.",
            "Who made it, and how long is the warranty?",
          ],
          [
            "Remanufactured, rebuilt or reconditioned",
            "Restored to a sound working condition. The three words generally mean the same thing.",
            "Does the warranty pay for the labor to fit it again if it fails?",
          ],
          [
            "Salvage",
            "Taken from another vehicle without changes.",
            "What’s guaranteed? The FTC says reliability seldom is.",
          ],
        ],
        notes: [
          "Many manufacturers’ warranties cover the part but not the labor, the FTC says. If the new part fails, the second labor bill could be yours.",
        ],
      },
      sourceIndexes: [0],
    },
    {
      id: "who-else-pays",
      heading: "Check whether someone else should pay",
      paragraphs: [
        "Do these before you sign anything. The recall search is free and takes a minute.",
      ],
      table: {
        caption: "Three checks before you pay for a transmission or engine",
        headers: ["Check", "What it can cover", "What it misses"],
        rows: [
          [
            "Recall search by VIN at nhtsa.gov/recalls",
            "Open safety recalls. The dealer repairs those free.",
            "Recalls over 15 years old in most cases, and a carmaker’s own service campaigns. Ask a dealer about those.",
          ],
          [
            "Federal emissions warranty",
            "Emission parts with a defect for 2 years or 24,000 miles; the catalytic converter, emissions computer and onboard diagnostics for 8 years or 80,000 miles.",
            "The engine and transmission themselves.",
          ],
          [
            "Your own warranty or service contract",
            "Whatever it says in writing.",
            "The FTC says there’s no standard warranty on repairs. Check the deductible and which shops it accepts.",
          ],
        ],
        notes: [],
      },
      checklist: [
        "Get a written estimate that names the problem, the parts and the labor charge.",
        "Get a second opinion. The FTC suggests one for any expensive or complicated repair.",
        "Ask what the diagnosis costs if you take the car elsewhere.",
        "Have it in writing that the shop will call you before going over the estimate.",
      ],
      sourceIndexes: [0, 1, 2],
    },
    {
      id: "limits",
      heading: "What the math can’t tell you",
      paragraphs: [
        "It can’t tell you whether the quote is fair. We don’t publish repair prices, because they depend on your car, your shop and the part. Two written quotes will tell you more.",
        "It also can’t judge the car. Ask the mechanic what else is close to failing, and whether they’d put the money into it. If the comparison is close, that answer should decide it.",
        "Towing, a rental car while you wait and your own time aren’t in these totals. Add them if they apply to you.",
      ],
    },
  ],
  sources: [
    {
      title: "FTC: Auto Repair Basics",
      url: "https://consumer.ftc.gov/articles/auto-repair-basics",
      context:
        "Kinds of parts, warranties that leave out labor, written estimates, second opinions and diagnostic charges. Checked December 28, 2026.",
    },
    {
      title: "NHTSA: Check for Recalls",
      url: "https://www.nhtsa.gov/recalls",
      context:
        "The VIN search, free recall repairs, and what the search leaves out. Checked December 28, 2026.",
    },
    {
      title: "EPA: questions about vehicles and emissions warranties",
      url: "https://www.epa.gov/transportation-air-pollution-and-climate-change/frequent-questions-related-transportation-air",
      context:
        "Federal emissions warranty periods and the three major components covered for 8 years or 80,000 miles. Page updated June 10, 2026; checked December 28, 2026.",
    },
    {
      title: "AAA: Your Driving Costs 2026 fact sheet",
      url: "https://newsroom.aaa.com/asset/2026_factsheet_your_driving_cost/",
      context:
        "Average new-vehicle depreciation of $4,422 a year and an average price of $39,376, over five years and 75,000 miles. Checked December 28, 2026.",
    },
  ],
};
