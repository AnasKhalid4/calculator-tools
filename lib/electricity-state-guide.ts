import type { Guide } from "./guides";
import {
  rankedStates,
  rateComparison,
  priceChange,
  compareElectricityRates,
} from "./electricity-rate-comparison";

const guide: Guide = {
  slug: "electricity-rates-by-state-2026",
  tool: "electricity",
  image: {
    src: "/images/guides/electricity-rates-rose-enhanced.webp",
    width: 1672,
    height: 941,
    alt: "Illustration of rising electricity costs with a U.S. map, an upward arrow, a light bulb and a household bill.",
    caption:
      "Illustration of rising household electricity costs. See the tables below for measured state rates and changes.",
  },
  title: "Electricity Rate Increases by State: 2026 Data & Bill Impact",
  heading: "Electricity rate increases by state: what changed and what it costs",
  description:
    "Compare all 50 states for June 2026 vs. 2025, check the six-month trend and calculate your rate-change cost. Includes a worked electricity-bill breakdown.",
  intro:
    "Hawaii had the fastest residential electricity price increase in June 2026 versus June 2025: 28.7%. Idaho, Washington, New Hampshire and Maryland followed. The U.S. increase was 5.0%. At unchanged usage of 1,000 kWh, the national price difference works out to $8.70 more for a month. Find your state below, then compare your own usage and rates.",
  introSourceIndexes: [0],
  cta: "Calculate my rate change",
  ctaNote: "June 2026 data · released August 26 · sources checked September 13, 2026",
  published: "2026-09-13",
  reviewed: "2026-09-13",
  exampleId: "electricity-rates",
  sections: [
    {
      id: "state-ranking",
      heading: "Which states had the biggest electricity price increases?",
      paragraphs: [
        "These are EIA residential average prices. The ranking compares the same month in consecutive years across all 50 states; D.C. and aggregates are unranked. The June 2026 release was the latest available when checked September 13. The estimates are preliminary.",
        "The percentage tells you how quickly the price changed. The dollar column answers a different question: what that change would cost at the same 1,000 kWh of use. That usage is an illustration, not a typical household assumption.",
      ],
      table: {
        caption: "The five fastest increases, plus the national benchmark",
        headers: [
          "State",
          "June 2025 ¢/kWh",
          "June 2026 ¢/kWh",
          "Change",
          "Monthly change at 1,000 kWh",
        ],
        rows: [],
        notes: [
          "Percentage change = (later price − earlier price) ÷ earlier price × 100; rounded to one decimal. Dollar change = 1,000 × (later cents − earlier cents) ÷ 100.",
          "Idaho's 14.37¢ price remains below the 18.34¢ U.S. benchmark; New Hampshire's 27.01¢ is above it. Percentage growth alone does not establish affordability.",
        ],
      },
      sourceIndexes: [0, 1],
    },
    {
      id: "compare-rates",
      heading: "What does the rate change mean at your usage?",
      paragraphs: [
        "Choose a state to load both June benchmarks, or enter the consumption-dependent prices from your bills. Keep usage unchanged to isolate the rate effect. The comparison shows both costs together.",
        "For your own rates, include the per-kWh charges you want to model and keep fixed charges separate. A state average is only a benchmark: EIA calculates it from revenues and sales, so it does not identify the charge for one extra kWh on your account.",
      ],
      sourceIndexes: [4, 5],
    },
    {
      id: "six-month-check",
      heading: "Was June part of a longer increase?",
      paragraphs: [
        "A single June comparison cannot establish a year-long trend. EIA's separate January–June figures give a broader check for the same five states. Every one had a higher first-half average than a year earlier, but Hawaii's June jump was much larger than its first-half change.",
        "Hawaii rose 28.7% in the June comparison versus 11.0% across the first half. New Hampshire was 14.9% on both rounded measures. The U.S. was 5.0% for June versus 7.4% for the first half. Your conclusion changes with the period you select.",
      ],
      table: {
        caption:
          "First-half check for the five June leaders; this is not a separate national ranking",
        headers: [
          "State / benchmark",
          "Jan–Jun 2025 ¢/kWh",
          "Jan–Jun 2026 ¢/kWh",
          "Derived change",
        ],
        rows: [],
        notes: [
          "Source: residential columns of EIA Table 5.6.B. These are six-month aggregate prices, not an arithmetic average of the monthly percentage changes. They do not show that prices rose in every individual month.",
        ],
      },
      sourceIndexes: [7],
    },
    {
      id: "read-your-bill",
      heading: "Find the right rate on your bill",
      paragraphs: [
        "Start with two bills and the rate schedule that applied to each billing period. A tariff is the published schedule of prices and service terms. Note the billing dates, kWh used, supply provider and plan name before comparing amounts.",
        "Classify each line by what determines it. A charge per kWh belongs in a consumption-based comparison; a flat monthly charge stays separate. Check both supply and delivery if they are billed separately. Treat taxes, credits, minimum charges, arrears and demand charges according to the actual plan rather than folding them into an unexplained rate.",
      ],
      table: {
        caption:
          "Fictional bill: 800 kWh in one month; no taxes or other charges in this illustration",
        headers: ["Line item", "Illustrative calculation", "Cost"],
        rows: [
          ["Supply", "800 kWh × 12¢ ÷ 100", "$96.00"],
          ["Delivery charged per kWh", "800 kWh × 5¢ ÷ 100", "$40.00"],
          ["Fuel adjustment charged per kWh", "800 kWh × 1¢ ÷ 100", "$8.00"],
          ["Fixed monthly service charge", "Separate flat amount", "$15.00"],
          ["Consumption-dependent subtotal", "800 kWh × (12 + 5 + 1)¢ ÷ 100", "$144.00"],
          ["Total of these listed charges", "$144 + $15", "$159.00"],
        ],
        notes: [
          "The rate for the modeled consumption is 18¢/kWh. Dividing the full $159 bill by 800 produces 19.875¢/kWh, which spreads the fixed charge over usage. That effective average cannot price additional usage accurately under this fictional flat-rate plan.",
          "The electricity engine reproduces the $144 consumption cost. Adding the $15 fixed charge is a separate bill-reconciliation calculation; the appliance calculator has no fixed-charge input.",
        ],
      },
      sourceIndexes: [5, 8, 9],
    },
    {
      id: "explain-bill-change",
      heading: "Separate a higher rate from higher usage",
      paragraphs: [
        "Suppose the fictional next bill uses 900 kWh at 20¢/kWh and has an $18 fixed charge. Its listed total is $198, up $39 from $159. Only $16 of that difference comes from applying the higher rate to the earlier 800 kWh.",
        "This breakdown uses earlier consumption to measure the rate effect, then prices the extra usage at the later rate. It assigns the interaction between price and usage to the usage line. Another consistent order can split those two lines differently, but the combined change stays $39.",
      ],
      table: {
        caption: "A complete reconciliation of the fictional $39 increase",
        headers: ["What changed", "Calculation", "Difference"],
        rows: [
          ["Rate at earlier usage", "800 × (20 − 18) ÷ 100", "+$16.00"],
          ["Extra usage at later rate", "(900 − 800) × 20 ÷ 100", "+$20.00"],
          ["Fixed charge", "$18 − $15", "+$3.00"],
          ["Total change", "$16 + $20 + $3", "+$39.00"],
        ],
        notes: [
          "All inputs in this bill walkthrough are fictional. Both consumption costs use the existing engine; fixed charges and the decomposition are separately derived. Real bills may have additional components.",
          "Compare billing-period lengths as well as total kWh. A longer bill can cover more days of consumption. Average daily kWh can help identify that difference, but it does not adjust for weather or changes in occupancy.",
        ],
      },
      sourceIndexes: [5],
    },
    {
      id: "cost-drivers",
      heading: "Why are electricity prices rising?",
      paragraphs: [
        "EIA identifies fuel, power-plant and delivery-system costs as price drivers. Weather affects both demand and generation availability. For Hawaii, EIA specifically identifies dependence on imported petroleum fuels as a reason its electricity prices are high relative to other states. That explains price context; it does not apportion the 28.7% June increase.",
        "To explain your utility's change, look for its rate notice and the regulator's order, including the effective date. Separate a proposed increase from an approved one and check whether it affects supply, delivery or another charge. A statewide average cannot establish how much a particular project added to your bill.",
        "Use this request when the bill remains unclear: “Please identify the rate schedule and effective dates for this billing period, list which charges vary with kWh, and explain which line items changed from my earlier bill.” The response gives you inputs you can actually check.",
      ],
      sourceIndexes: [3, 4],
    },
    {
      id: "complex-plans",
      heading: "When one electricity rate is not enough",
      paragraphs: [
        "With time-of-use pricing, calculate each period's kWh at that period's rate and add the results. If your plan charges different prices for usage blocks, do the same for each block. The comparison above applies one entered rate to the whole load.",
        "For a past spending estimate, a usage-weighted rate can summarize those charges. For an extra appliance, use the prices that its additional consumption would face. A change in timing, a crossed block boundary or a minimum bill can make a whole-bill average misleading.",
        "If you have solar exports, demand charges, bill credits or a budget-billing payment, keep those separate until you can reconcile them with the plan. The amount paid this month may not equal that month's consumption cost.",
      ],
      sourceIndexes: [3, 5, 6, 9],
    },
    {
      id: "worked-example",
      heading: "Check the math: Hawaii at unchanged annual usage",
      paragraphs: [
        "The annual example uses a fictional 12,000 kWh load, quantity one. Pricing it at each June benchmark gives the following energy-cost scenarios. Each rate is held constant throughout the fictional year.",
        "In the appliance calculator, select annual kWh, enter 12,000 as one combined row, set quantity to one and leave the optional alternative blank. Calculate at 40.96¢, then at 52.72¢. Monthly outputs are annual cost divided by 12.",
      ],
      example: true,
      sourceIndexes: [0, 5],
    },
    {
      id: "next-decision",
      heading: "Use the comparison for your next decision",
      paragraphs: [
        "If the same-use rate comparison explains only part of your bill increase, check the remaining usage and charge changes before setting a budget. Save the two bills and the applicable rate schedule with your calculation so you can repeat it when the next bill arrives.",
        "For appliance shopping, use the EnergyGuide guide to compare annual label kWh and replacement operating costs. For a move, carry your reconciled electricity estimate into the rent budget alongside the other housing costs.",
      ],
      links: [
        {
          href: "/guides/energyguide-appliance-cost",
          label: "Compare appliance costs using EnergyGuide kWh",
        },
        {
          href: "/tools/rent-affordability-move-in",
          label: "Include electricity in a move-in and monthly housing budget",
        },
      ],
    },
    {
      id: "data-period",
      heading: "Data, formulas and limits",
      paragraphs: [
        "This is a dated June 2026 comparison, released August 26, 2026. EIA scheduled the next release for September 24. The ranking should not be read as September tariffs or a full-year 2026 ranking; subsequent releases may revise the estimates.",
        "EIA average price = sales revenue ÷ electricity sold. Our percentage change uses the printed cents/kWh values. The comparison tool calls the existing electricity engine twice with identical consumption; the price difference is calculated before display rounding. One kWh is one kilowatt used for one hour.",
        "The examples cover only their stated inputs. Applying the same consumption and prices across 12 months is a sensitivity assumption. Actual utility bills can include components that this single-rate model does not calculate.",
        "Prepared by RealCostTools with AI-assisted research and drafting. Primary sources and calculation outputs were checked during the September 13 review. Source links and the downloadable snapshot make the numerical comparisons inspectable.",
      ],
      sourceIndexes: [0, 1, 2, 4, 5],
      links: [
        {
          href: "/about",
          label: "About RealCostTools and its operator",
        },
        {
          href: "/corrections-policy",
          label: "Report a data or calculation issue",
        },
      ],
    },
  ],
  sources: [
    {
      title: "EIA: Electric Power Monthly, Table 5.6.A",
      url: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a",
      context:
        "June 2026 versus June 2025 residential columns, cents/kWh. Released August 26, 2026; preliminary. All 50 state rows checked September 13, 2026. Percentages and constant-use costs are calculated from printed prices.",
    },
    {
      title: "EIA: Electric Power Monthly release information",
      url: "https://www.eia.gov/electricity/monthly/",
      context:
        "Latest release checked September 13, 2026: June data, released August 26. Next release scheduled September 24. This article preserves that dated comparison.",
    },
    {
      title: "EIA: Measuring electricity",
      url: "https://www.eia.gov/energyexplained/electricity/measuring-electricity.php",
      context:
        "Undated reference, checked September 13, 2026. Definitions of power and energy; no household-use average taken from this page.",
    },
    {
      title: "EIA: Factors affecting electricity prices",
      url: "https://www.eia.gov/energyexplained/electricity/prices-and-factors-affecting-prices.php",
      context:
        "Undated explanation, checked September 13, 2026. General price drivers, Hawaii's petroleum dependence and time-of-day pricing. Its annual price statistics are not used here.",
    },
    {
      title: "EIA: Electricity Monthly Update",
      url: "https://www.eia.gov/electricity/monthly/update/print-version.php",
      context:
        "June 2026 data, released August 26; checked September 13. Describes the revenue-per-kWh proxy. Its all-sector state ranking is separate from this residential ranking.",
    },
    {
      title: "RealCostTools: Appliance electricity cost calculator",
      url: "https://realcosttools.online/tools/appliance-electricity-cost",
      context:
        "Existing energy-cost formulas and exclusions checked September 13, 2026. The comparison on this page calls the same electricity engine. Bill totals and decomposed differences are separately derived.",
    },
    {
      title: "RealCostTools: EnergyGuide appliance operating costs",
      url: "https://realcosttools.online/guides/energyguide-appliance-cost",
      context:
        "Published September 8, 2026; checked September 13. Label kWh, quantities, incremental operating costs and replacement comparisons.",
    },
    {
      title: "EIA: Table 5.6.B, year-to-date residential prices",
      url: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_b",
      context:
        "January–June 2026 versus January–June 2025, released August 26, 2026; preliminary. The five June leaders and U.S. row checked September 13. These six-month aggregate prices are not June-only or full-year averages.",
    },
    {
      title: "EIA: Tariff definition",
      url: "https://www.eia.gov/tools/glossary/index.php?id=T",
      context:
        "Undated glossary checked September 13, 2026. Tariff means published rate schedules and general service terms and conditions.",
    },
    {
      title: "U.S. Department of Energy: Evaluating your utility rate options",
      url: "https://www.energy.gov/cmei/femp/evaluating-your-utility-rate-options",
      context:
        "Current page checked September 13, 2026. FEMP guidance addresses federal facilities; used only for definitions of energy, fixed and demand charges and separate supply/delivery bills. No residential prevalence or savings claim is drawn from it.",
    },
  ],
};

guide.sections[0].table!.rows = [
  ...rankedStates.slice(0, 5),
  rateComparison.rows.find((r) => r.state === "U.S. benchmark")!,
].map((r) => [
  r.state,
  r.previous.toFixed(2),
  r.current.toFixed(2),
  `${priceChange(r.previous, r.current).toFixed(1)}%`,
  `+$${compareElectricityRates(1000, r.previous, r.current).change.toFixed(2)}`,
]);
guide.sections.find((s) => s.id === "six-month-check")!.table!.rows =
  rateComparison.yearToDate.rows.map((r) => [
    r.state,
    r.previous.toFixed(2),
    r.current.toFixed(2),
    `${priceChange(r.previous, r.current).toFixed(1)}%`,
  ]);
export const electricityStateGuide = guide;
