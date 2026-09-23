import type { Guide } from "./guides";
import { electricityDefault } from "./defaults";
import { calculateElectricity } from "./calculations/electricity";

// Fictional inputs, not a refrigerator population average or current tariff.
const refrigerator = calculateElectricity({
  ...electricityDefault,
  rate: 20,
  appliances: [
    { ...electricityDefault.appliances[0], mode: "annual", annualKwh: 600, quantity: 1 },
  ],
  alternativeAnnualKwh: 400,
});
const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

export const energyGuide: Guide = {
  slug: "energyguide-appliance-cost",
  tool: "electricity",
  title: "EnergyGuide Appliance Costs: Refrigerator Examples",
  heading: "Turn annual appliance kWh into your own electricity cost",
  description:
    "Use annual EnergyGuide kWh and your electricity rate to estimate appliance costs, compare refrigerators, and understand monthly averages and savings.",
  intro:
    "Multiply annual electricity use in kWh by your price per kWh in dollars, then divide by 12 for a monthly average. Illustrative refrigerator example: 600 kWh per year at 20¢/kWh costs $120 per year, or $10 per month on average. These are fictional inputs, not an average refrigerator or a current national rate.",
  cta: "Calculate appliance operating costs",
  ctaNote: "Select EnergyGuide / annual kWh in the calculator and enter your own figures.",
  published: "2026-09-08",
  reviewed: "2026-09-16",
  image: {
    src: "/images/guides/energyguide-appliance-cost.webp",
    alt: "Two refrigerators with illustrative annual energy labels of 400 and 650 kWh, compared at 16 cents per kWh.",
    caption:
      "Illustration: at $0.16/kWh, 400 kWh costs $64/year and 650 kWh costs $104/year. The guide's worked examples use separate figures.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "units",
      heading: "Calculate monthly and annual refrigerator electricity cost",
      paragraphs: [
        "Annual electricity charge = annual kWh × electricity price in dollars per kWh. Average monthly charge = annual electricity charge ÷ 12. Monthly average energy use = annual kWh ÷ 12.",
        "If your bill lists cents per kWh, divide by 100 to convert to dollars: 20¢ becomes $0.20. In this calculator's cents field, enter 20, not 0.20. Multiply per-appliance energy by quantity; if your input is already a combined total, use quantity one.",
      ],
      table: {
        caption: "Illustrative refrigerator: 600 annual kWh, quantity one, at 20¢/kWh",
        headers: ["Input or result", "Amount"],
        rows: [
          ["Annual energy use", `${refrigerator.annualKwh} kWh`],
          ["Electricity price", "$0.20/kWh"],
          ["Annual electricity charge", money(refrigerator.annualCost)],
          ["Average monthly energy use", `${refrigerator.monthlyKwh} kWh`],
          ["Average monthly electricity charge", money(refrigerator.monthlyCost)],
        ],
        notes: [
          "These fictional inputs demonstrate the calculation. Costs use the calculator's engine. Dividing by 12 gives an average, not a forecast of identical consumption or bills every month.",
        ],
      },
      links: [
        {
          href: "/methodology/appliance-electricity",
          label: "Inspect the formulas and excluded costs",
        },
      ],
      sourceIndexes: [1],
    },
    {
      id: "read-label",
      heading: "Find annual kWh, not just the label's dollar figure",
      paragraphs: [
        "Look for annual electricity consumption in kWh/year. EnergyGuide helps compare similar appliances, but its dollar estimate uses typical use and a national energy-price assumption. Reuse the annual kWh with your own price to personalize the cost estimate.",
        "Match the complete model number and configuration. Compare appliances that meet the same household need: a lower energy figure for a smaller appliance does not establish an equivalent replacement.",
      ],
      checklist: [
        "EnergyGuide label: if it is missing, check the seller's or manufacturer's website.",
        "Manufacturer documentation: find annual energy consumption for the exact model.",
        "ENERGY STAR listings, where available: match the model, configuration and annual-kWh field.",
        "Recorded appliance energy use: keep the measurement period and household conditions with the reading.",
      ],
      sourceIndexes: [0, 3],
    },
    {
      id: "missing-label",
      heading: "What if an older refrigerator has no accessible label?",
      paragraphs: [
        "DOE describes a refrigerator and freezer rating lookup that can help identify older appliances by brand, model and other details. Coverage is limited, and a database estimate is not a measurement of your refrigerator today. Confirm the model match and record the source of any estimate you use.",
        "Some appliances carry no EnergyGuide label at all, because the FTC rule does not cover them. Clothes dryers are the largest such household load, and the guide below works through where their published annual kWh comes from instead, and what it rests on.",
      ],
      links: [
        {
          href: "/guides/clothes-dryer-electricity-cost",
          label: "Where a clothes dryer's published annual kWh comes from",
        },
      ],
      sourceIndexes: [4],
    },
    {
      id: "refrigerator-watts",
      heading: "Why refrigerator watts × 24 hours can mislead",
      paragraphs: [
        "Watts describe power at a moment; kWh describe energy used over time. For constant power, kWh = watts ÷ 1,000 × hours at that power. A nameplate power figure alone does not establish annual consumption.",
        "The question is whether the refrigerator draws that power for those hours. Compressor operation and other loads vary, and manufacturer guidance describes different run behavior with design and operating conditions. There is no universal refrigerator duty-cycle percentage to insert into every calculation.",
        "Model-specific annual kWh avoids inventing a runtime adjustment for a label-based estimate. It remains standardized: EnergyGuide calculations use DOE test procedures, not a measurement of your particular kitchen. This cost estimate does not determine startup-power requirements for a generator or battery.",
      ],
      sourceIndexes: [1, 2, 5],
    },
    {
      id: "measured-use",
      heading: "Distinguish label estimates from measured use",
      paragraphs: [
        "A label helps compare models under standardized conditions. Measurement describes how your appliance operated during the recorded period. Record cumulative kWh and measurement dates; do not automatically treat a short observation as a full-year average.",
        "Room conditions, settings and usage can differ across periods. DOE field research examined refrigerator energy alongside environmental and household conditions. Its historical sample is not a current refrigerator population average.",
        "For a second refrigerator in a garage, use its own energy input and check the model's installation requirements. Temperature suitability is model-specific; do not apply a universal garage-cost penalty or assume a kitchen estimate transfers unchanged.",
      ],
      sourceIndexes: [6, 7],
    },
    {
      id: "rate",
      heading: "Choose a rate that matches the question",
      paragraphs: [
        "Use the per-kWh charges that apply to the electricity you are estimating. Your bill or utility plan is more relevant to your household than a state average. The calculator accepts cents per kWh and offers dated state benchmarks as reference estimates.",
        "A fixed customer charge does not disappear when a refrigerator uses less electricity. Dividing the entire bill by kWh can therefore differ from the rate relevant to appliance savings. Keep fixed charges separate when comparing incremental operating costs.",
        "Time-of-use and tiered tariffs need additional care. A single entered rate cannot reproduce every tariff rule or the timing of refrigerator consumption.",
      ],
      links: [
        {
          href: "/guides/electricity-rates-by-state-2026",
          label: "Choose a bill rate or a dated state benchmark",
        },
      ],
    },
    {
      id: "replacement",
      heading: "Compare an existing refrigerator with a replacement",
      paragraphs: [
        "Keep the rate and quantity the same so the difference reflects the energy inputs. The calculator compares an alternative annual-kWh figure with the first appliance entered, using that row's quantity. Name the first row clearly; the comparison is not against the total of all appliance rows.",
        "Illustrative comparison: the 600-kWh refrigerator above costs $120 per year at 20¢/kWh. A fictional 400-kWh alternative costs $80 per year. The modeled difference is $40 per year, about $3.33 per month on average. These are electricity charges, not proof that buying the alternative is worthwhile.",
      ],
      table: {
        caption: "Illustrative comparison at the same 20¢/kWh rate and quantity one",
        headers: ["Annual energy input", "Annual electricity charge"],
        rows: [
          ["Existing: 600 kWh", money(refrigerator.comparison!.current)],
          ["Alternative: 400 kWh", money(refrigerator.comparison!.alternative)],
          ["Annual difference", money(refrigerator.comparison!.annualSavings)],
        ],
        notes: [
          "Age alone does not establish either appliance's consumption. Use supported inputs for both alternatives.",
        ],
      },
    },
    {
      id: "worked-example",
      heading: "Quantity in the calculator: a two-appliance example",
      paragraphs: [
        "This separate fictional example compares two appliances using 500 kWh each per year with two alternatives using 300 kWh each, at 20¢/kWh. It shows how quantity multiplies the energy input on both sides of a comparison. Purchase prices are not inputs to this calculator.",
      ],
      example: true,
    },
    {
      id: "electricity-only",
      heading: "Where this guide stops: electricity, not the replacement decision",
      paragraphs: [
        "Every figure above is an electricity charge. An annual saving is not by itself a reason to replace a working appliance, and it cannot be compared with a purchase price until you add the costs this calculator does not hold: the purchase itself, installation, disposal, financing, repairs, remaining life and future rate changes.",
        "Payback and the repair-or-replace comparison are worked through in a separate guide, with a fictional refrigerator example that puts a repair quote and a replacement price on the same five-year footing. Bring the annual kWh figures from this page into that comparison.",
      ],
      links: [
        {
          href: "/guides/appliance-repair-vs-replace",
          label: "Compare appliance repair and replacement costs",
        },
      ],
    },
    {
      id: "use-result",
      heading: "Check the inputs before using the result",
      paragraphs: [
        "The result is only as useful as the energy input and price behind it. Select EnergyGuide / annual kWh, enter your figures, and read the monthly result as an average.",
      ],
      checklist: [
        "Is annual kWh for the correct model and quantity?",
        "Is it a standardized estimate or measured consumption over a stated period?",
        "Does the rate fit your tariff and question?",
        "Are you comparing electricity alone or a complete purchase decision?",
      ],
      links: [
        {
          href: "/tools/appliance-electricity-cost#calculator",
          label: "Calculate with my annual kWh and electricity rate",
        },
        { href: "/sources", label: "Review the site's source registry" },
      ],
    },
  ],
  sources: [
    {
      title: "FTC: How to use the EnergyGuide label",
      url: "https://consumer.ftc.gov/articles/how-use-energyguide-label-shop-home-appliances",
      context:
        "August 2022 guidance, checked September 16, 2026. Label assumptions, comparable appliances and finding missing labels.",
    },
    {
      title: "EIA: Measuring electricity",
      url: "https://www.eia.gov/energyexplained/electricity/measuring-electricity.php",
      context:
        "Undated reference, checked September 16, 2026. Power and energy units; this guide's numerical examples are illustrative.",
    },
    {
      title: "FTC: EnergyGuide labeling FAQs for manufacturers",
      url: "https://www.ftc.gov/business-guidance/resources/energyguide-labeling-faqs-appliance-manufacturers",
      context:
        "May 2013 page, checked September 16, 2026. DOE test-procedure basis; not a claim that old reference prices are current.",
    },
    {
      title: "ENERGY STAR: Refrigerator model listings",
      url: "https://www.energystar.gov/most-efficient/me-certified-refrigerators/results?is_most_efficient_filter=Most+Efficient",
      context:
        "Inspected listings identify Most Efficient 2025; checked September 16, 2026. Model, configuration, capacity and annual-kWh fields, not a 2026 market average.",
    },
    {
      title: "DOE: Refrigerator and freezer energy-rating search resource",
      url: "https://www.energy.gov/cmei/scep/wap/articles/refrigerator-and-freezer-energy-rating-online-search-tool",
      context:
        "November 10, 2023 resource description, checked September 16, 2026. Limited model coverage; no individual model lookup result is asserted here.",
    },
    {
      title: "GE Appliances: Refrigerator run-time guidance",
      url: "https://products.geappliances.com/appliance/gea-support-search-content?contentId=19194",
      context:
        "Undated manufacturer guidance, checked September 16, 2026. Operating variation; not a universal duty-cycle rule.",
    },
    {
      title: "DOE: Real-world energy consumption and test procedures",
      url: "https://www1.eere.energy.gov/buildings/pdfs/real_world_energy_comparison.pdf",
      context:
        "September 26, 2011 field study; sections 11–12, printed pages 25–37. Checked September 16, 2026. Historical measurement context, not current population averages or a universal seasonal adjustment.",
    },
    {
      title: "GE Appliances: Refrigerator location requirements",
      url: "https://products.geappliances.com/appliance/gea-support-search-content?contentId=16910",
      context:
        "Undated manufacturer guidance, checked September 16, 2026. Model-specific installation conditions; no generalized garage-cost multiplier.",
    },
  ],
};
