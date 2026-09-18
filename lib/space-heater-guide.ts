import type { Guide } from "./guides";
import { electricityDefault } from "./defaults";
import { calculateElectricity } from "./calculations/electricity";

// A constant-power illustration, not a measured heater or a household average.
export const spaceHeaterInput = {
  ...electricityDefault,
  rate: 20,
  appliances: [
    { ...electricityDefault.appliances[0], watts: 1500, hours: 8, days: 30, quantity: 1 },
  ],
};
const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

export const spaceHeaterGuide: Guide = {
  slug: "space-heater-electricity-cost",
  tool: "electricity",
  title: "Space Heater Electricity Cost: Per Hour & Month",
  heading: "How much does it cost to run a space heater?",
  description:
    "Estimate space heater cost per hour and month using your wattage, runtime and electricity rate. See a worked example and understand thermostat cycling.",
  intro:
    "An illustrative 1,500 W heater costs $0.30 per hour while drawing its full rated power at 20¢/kWh. Eight hours at that draw costs $2.40; repeating it for 30 days costs $72. These are calculated examples, not an average household bill.",
  cta: "Calculate my heater cost",
  ctaNote:
    "Use your own wattage, hours and electricity rate. Thermostat controls can change actual consumption.",
  published: "2026-09-18",
  reviewed: "2026-09-15",
  exampleId: "space-heater",
  image: {
    src: "/images/guides/space-heater-electricity-cost.webp",
    alt: "A portable electric space heater running in a living room beside a coffee table holding a calculator and an electricity bill, with snow outside the window.",
    caption:
      "Runtime and your electricity rate drive the cost. The bill shown in the illustration is decorative and differs from the worked example below.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "hour-day-month",
      heading: "Cost per hour, day and month",
      paragraphs: [
        "The table holds power and price constant so you can see the effect of runtime. The hours are scenarios, not recommended use or measured household habits.",
      ],
      table: {
        caption:
          "One heater drawing 1,500 W throughout the stated hours, at an illustrative 20¢/kWh, for 30 days",
        headers: [
          "Hours per day",
          "kWh per day",
          "Cost per day",
          "kWh per month",
          "Cost per month",
        ],
        rows: [1, 4, 8].map((hours) => {
          const r = calculateElectricity({
            ...spaceHeaterInput,
            appliances: [{ ...spaceHeaterInput.appliances[0], hours }],
          });
          return [
            String(hours),
            String(r.monthlyKwh / 30),
            money(r.monthlyCost / 30),
            String(r.monthlyKwh),
            money(r.monthlyCost),
          ];
        }),
        notes: [
          "The eight-hour row is a cost calculation, not advice to leave a heater running while you sleep. CPSC says to turn portable electric heaters off when sleeping or leaving them unattended. Follow your heater's instructions.",
        ],
      },
      sourceIndexes: [0, 1],
    },
    {
      id: "formula",
      heading: "Calculate your own electricity cost",
      paragraphs: [
        "Watts describe electrical power. Kilowatt-hours describe energy consumed over time: 1,000 watts equals one kilowatt, and one kilowatt used for one hour equals one kilowatt-hour.",
        "For constant power: kWh = watts ÷ 1,000 × operating hours. Energy cost = kWh × electricity rate in dollars per kWh.",
        "For the eight-hour example: 1,500 ÷ 1,000 = 1.5 kW; 1.5 × 8 = 12 kWh; 12 × $0.20 = $2.40. Repeating that use for 30 days gives $72. Keep unrounded values through the calculation and round the final cost to cents.",
      ],
      sourceIndexes: [0, 2],
    },
    {
      id: "wattage",
      heading: "Find the wattage for your model and setting",
      paragraphs: [
        "Check the heater's rating label and manufacturer documentation. Use electrical input power, rather than a room-size claim or a heat-output figure in BTU.",
        "The 1,500 W example is not a market average. Vornado documents 1,500 W high and 750 W low settings for its VH10, while some smaller models have lower ratings. Settings vary by model.",
        "At the illustrative 20¢ rate, a constant 750 W draw costs $0.15 per hour. That is half the cost of a constant 1,500 W draw over the same hour; it does not establish that the lower setting will achieve the same comfort in the same time.",
      ],
      sourceIndexes: [3],
    },
    {
      id: "electricity-rate",
      heading: "Use the rate that applies to the extra electricity",
      paragraphs: [
        "For a flat-rate plan, identify the charges on your bill that vary with kWh, including applicable supply and delivery charges. Keep fixed monthly charges separate. Dividing the entire bill by total kWh can spread fixed charges across usage and misprice an additional appliance.",
        "If your plan has time-of-use prices or usage tiers, calculate each portion of the heater's consumption at the rate that applies to it, then add the costs. The calculator applies one entered rate to the modeled load.",
        "If you do not have your bill, the calculator offers dated EIA state benchmarks as a starting point. A state average is not your utility tariff. The 20¢ rate in this guide is illustrative; it is not presented as a national or state average.",
      ],
      links: [
        {
          href: "/guides/electricity-rates-by-state-2026",
          label: "Find and interpret the electricity rate on your bill",
        },
      ],
      sourceIndexes: [2, 4],
    },
    {
      id: "thermostat-runtime",
      heading: "Switched-on time can differ from time at full power",
      paragraphs: [
        "Heater controls work differently. Vornado describes its VH10 switching heat and fan off at the selected temperature, then restarting as the room cools. Its AVH10 can reduce wattage and fan speed instead.",
        "For a heater that cycles, estimate time drawing the selected power rather than automatically counting the entire period it is enabled. For a model that varies its draw, an observed average power over the period or measured energy is more informative than assuming maximum wattage throughout.",
        "Do not apply a universal percentage discount for thermostat cycling. If you lack measurements, label the result as a constant-power scenario and compare a shorter runtime to see how sensitive the estimate is. That comparison does not predict your heater's cycling.",
        "If you want to measure consumption, ask the manufacturer or your utility for a method compatible with your heater and follow its instructions. Do not assume an inline smart plug or timer is suitable.",
      ],
      sourceIndexes: [3],
    },
    {
      id: "heater-types",
      heading: "Do ceramic, oil-filled and infrared heaters cost different amounts?",
      paragraphs: [
        "At the same actual electrical power, runtime and electricity rate, the calculated electricity cost is the same. A heater drawing 1.5 kW for one hour uses 1.5 kWh regardless of its marketing category.",
        "That does not mean different models provide identical comfort or consume identical energy over an evening. Controls and heat delivery differ. Compare the electrical energy used over the period you care about, rather than assuming one heater category is automatically cheaper.",
      ],
      sourceIndexes: [0, 3, 5],
    },
    {
      id: "calculator-example",
      heading: "Use the calculator with your numbers",
      paragraphs: [
        "Choose wattage and hours, enter your model's wattage, set hours and operating days, and use quantity one for one heater. The electricity-rate field uses cents/kWh: enter 20 for $0.20/kWh. Leave the optional alternative annual kWh blank for this example.",
      ],
      example: true,
      sourceIndexes: [2],
    },
    {
      id: "heating-season",
      heading: "Keep a heating-season budget separate from the annual result",
      paragraphs: [
        "For a seasonal budget, calculate only the days you expect to use the heater. If runtime or rates change between months, calculate those months separately and add them. For illustration, four identical $72 months total $288; four months is an assumption, not a typical heating season.",
        "The calculator repeats a monthly schedule twelve times for annual results: 30 days per month becomes 360 operating days. Its weekly schedule uses a different convention, 365.2425 ÷ 7 weeks per year. Neither option predicts your local heating season.",
        "This estimates the heater's electricity charge. It does not establish savings against central heating: that requires a separate comparison of the heat displaced, heating system, fuel prices, efficiency and conditions. The present calculator does not model that comparison.",
        "Prepared by RealCostTools with AI-assisted research and drafting. Sources and the stated calculator example were checked September 15, 2026. These examples are calculations, not laboratory measurements of a heater.",
      ],
      links: [
        {
          href: "/methodology/appliance-electricity",
          label: "Read the calculation assumptions and exclusions",
        },
      ],
      sourceIndexes: [2],
    },
  ],
  sources: [
    {
      title: "EIA: Measuring electricity",
      url: "https://www.eia.gov/energyexplained/electricity/measuring-electricity.php",
      context:
        "Undated reference, checked September 15, 2026. Power and energy units; no household usage average taken from this source.",
    },
    {
      title: "CPSC: Portable electric heater safety alert",
      url: "https://www.cpsc.gov/s3fs-public/heaters.pdf",
      context:
        "Publication 098, checked September 15, 2026. Sleeping and unattended-use guidance. Historical fire statistics are not used here.",
    },
    {
      title: "RealCostTools: Appliance electricity methodology",
      url: "https://realcosttools.online/methodology/appliance-electricity",
      context:
        "Live model and implementation checked September 15, 2026. Monthly and annual conventions; example costs use the calculator engine.",
    },
    {
      title: "Vornado: Heater FAQs",
      url: "https://vornado.com/pages/faqs",
      context:
        "Undated manufacturer documentation checked September 15, 2026. VH10 settings and cycling; AVH10 variable-power controls. Model examples, not market averages or product endorsements.",
    },
    {
      title: "RealCostTools: Electricity rates and bill guidance",
      url: "https://realcosttools.online/guides/electricity-rates-by-state-2026",
      context:
        "Checked September 15, 2026. Consumption-dependent charges, fixed charges, benchmark limits and single-rate model exclusions.",
    },
    {
      title: "Mason County PUD 3: Space heater explanation",
      url: "https://www.pud3.org/ways-to-save/tools-tips/sneaky-little-space-heaters/",
      context:
        "Undated utility explanation checked September 15, 2026. Equal-power comparison and heat delivery; its broad wattage assumptions are not adopted.",
    },
  ],
};
