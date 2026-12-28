import type { Guide } from "./guides";
import { wholeCents } from "./format";
import { D } from "./calculations/shared";
import { calculateElectricity } from "./calculations/electricity";
import { electricityDefault } from "./defaults";
import {
  btuPerKwh,
  byRate,
  cents,
  energyPeriod,
  number,
  perTherm,
  us,
  usRate,
  usd,
} from "./energy-guide-data";

/** Monthly result for one heater at full power, from the calculator's engine. */
export const heater = (watts: number, hoursPerDay: number, rate = usRate) =>
  calculateElectricity({
    ...electricityDefault,
    rate,
    appliances: [
      {
        ...electricityDefault.appliances[0],
        name: "Space heater",
        mode: "watts",
        watts,
        hours: hoursPerDay,
        days: 30,
        schedule: "monthly",
        quantity: 1,
      },
    ],
  });
export const perHour = (watts: number, rate = usRate) =>
  new D(watts).div(1000).mul(rate).div(100).toNumber();

// Heat in the same unit: dollars per million Btu. EIA conversions; furnace efficiency is an example.
export const electricHeat = new D(1_000_000).div(btuPerKwh).mul(usRate).div(100).toNumber();
export const gasHeat = new D(perTherm(us.gas)).mul(10).toNumber();
export const furnaceEfficiency = 0.8;
export const gasHeatDelivered = gasHeat / furnaceEfficiency;
export const heatRatio = electricHeat / gasHeatDelivered;

const watts = [750, 1000, 1500];
const cheap = byRate.slice(0, 3);
const dear = byRate.slice(-3).reverse();
const eight = heater(1500, 8);

export const spaceHeaterGuide: Guide = {
  slug: "space-heater-electricity-cost",
  tool: "electricity",
  title: "How Much Does a Space Heater Cost to Run? Hour & Month",
  heading: "How much does it cost to run a space heater?",
  description:
    "What a 750, 1,000 or 1,500-watt space heater costs per hour, day and month, in cheap and expensive states, and when it’s cheaper than your furnace.",
  intro: `A 1,500-watt space heater costs about ${wholeCents(perHour(1500))} cents an hour at the average U.S. electricity price. Run it 8 hours a day for a month and it adds about ${usd(eight.monthlyCost)} to your bill. A 750-watt low setting costs half as much per hour.`,
  quickAnswer: [
    `1,500 watts: about ${usd(perHour(1500))} an hour, or ${usd(eight.monthlyCost / 30)} for 8 hours.`,
    `In ${dear[0].state} the same heater costs ${usd(perHour(1500, dear[0].current))} an hour; in ${cheap[0].state}, ${usd(perHour(1500, cheap[0].current))}.`,
    `Heat from electricity costs about ${number(heatRatio, 0)} times as much as heat from a gas furnace, so a space heater saves money only if it lets you turn the furnace down.`,
    "Ceramic, infrared or oil-filled: at the same watts and hours, they cost the same to run.",
  ],
  cta: "Price my heater at my rate",
  ctaNote:
    "You need the watts from the label, your hours a day and the price per kWh from your bill.",
  published: "2026-09-18",
  reviewed: "2026-12-28",
  image: {
    src: "/images/guides/space-heater-electricity-cost.webp",
    alt: "A portable electric space heater running in a living room beside a coffee table holding a calculator and an electricity bill, with snow outside the window.",
    caption: "Illustration. The bill in the picture is decoration.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "hour-day-month",
      heading: "Cost per hour, day and month",
      paragraphs: [
        "Find the watts on the heater’s label. Many heaters have two settings, such as 1,500 watts on high and 750 on low.",
      ],
      table: {
        caption: `Cost at full power, at the U.S. average of ${cents(usRate)} per kWh`,
        headers: [
          "Watts",
          "Per hour",
          "8 hours",
          "A month at 4 hours a day",
          "A month at 8 hours a day",
        ],
        rows: watts.map((w) => [
          `${number(w, 0)} watts`,
          usd(perHour(w)),
          usd(perHour(w) * 8),
          usd(heater(w, 4).monthlyCost),
          usd(heater(w, 8).monthlyCost),
        ]),
        notes: [
          `Average U.S. home price for ${energyPeriod.current}. A month is 30 days.`,
          "These are costs, not advice on hours. The Consumer Product Safety Commission says to turn a portable heater off when you go to sleep or leave the room.",
        ],
      },
      sourceIndexes: [0, 1, 2, 5],
    },
    {
      id: "by-state",
      heading: "What it costs where you live",
      paragraphs: [
        "The price of electricity is the only thing that changes from state to state. Here are the three cheapest and three most expensive.",
      ],
      table: {
        caption: `A 1,500-watt heater by state, ${energyPeriod.current} prices`,
        headers: ["State", "Price per kWh", "Per hour", "A month at 8 hours a day"],
        rows: [...cheap, ...dear].map((s) => [
          s.state,
          cents(s.current),
          usd(perHour(1500, s.current)),
          usd(heater(1500, 8, s.current).monthlyCost),
        ]),
        notes: [],
      },
      sourceIndexes: [0],
      links: [
        {
          href: "/guides/electricity-rates-by-state-2026",
          label: "See all 50 states and D.C.",
        },
      ],
    },
    {
      id: "heater-or-furnace",
      heading: "Is a space heater cheaper than the furnace?",
      paragraphs: [
        `Not for the same amount of heat. A million Btu of heat costs about ${usd(electricHeat)} from electricity. From natural gas it costs about ${usd(gasHeat)}, or ${usd(gasHeatDelivered)} once you allow for a furnace that turns 80% of the gas into useful heat.`,
        `So a space heater wins only when it heats much less space. If it keeps you warm in one room and you turn the thermostat down for the rest of the house, you can come out ahead. If the furnace runs as before, the heater is simply an extra ${usd(eight.monthlyCost)} a month.`,
      ],
      sourceIndexes: [0, 3, 4],
    },
    {
      id: "your-own-number",
      heading: "Work out your own number",
      paragraphs: [
        "Watts ÷ 1,000 × hours = kWh. Then multiply by the price per kWh on your bill.",
        `For 1,500 watts over 8 hours: 1.5 × 8 = 12 kWh. At ${cents(usRate)}, that’s ${usd(perHour(1500) * 8)}.`,
        "A thermostat makes the heater switch off and on. Count only the time it’s really drawing power, or treat the full-power figure as the most it can cost.",
      ],
      links: [
        {
          href: "/tools/appliance-electricity-cost#calculator",
          label: "Price my heater at my rate",
        },
      ],
      sourceIndexes: [1, 5],
    },
    {
      id: "heater-types",
      heading: "Which type of heater is cheapest to run?",
      paragraphs: [
        "None of them, watt for watt. A 1,500-watt infrared heater and a 1,500-watt oil-filled one use the same electricity in an hour and turn it into the same heat.",
        "What differs is comfort. An infrared heater warms you directly, which suits a short stay in a cold room. An oil-filled one keeps giving off heat after it switches off. Buy the one that lets you use fewer hours or a lower setting.",
      ],
      sourceIndexes: [1, 6],
    },
  ],
  sources: [
    {
      title: "EIA: residential electricity prices, Table 5.6.A",
      url: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a",
      context: `${energyPeriod.current} averages by state, released ${energyPeriod.released}. Preliminary. Checked ${energyPeriod.checked}.`,
    },
    {
      title: "EIA: measuring electricity",
      url: "https://www.eia.gov/energyexplained/electricity/measuring-electricity.php",
      context: "Watts, kilowatts and kilowatt-hours. Checked September 15, 2026.",
    },
    {
      title: "CPSC: portable electric heater safety",
      url: "https://www.cpsc.gov/s3fs-public/heaters.pdf",
      context:
        "Turn portable heaters off when sleeping or leaving the area. Checked September 15, 2026.",
    },
    {
      title: "EIA: residential natural gas prices",
      url: "https://www.eia.gov/dnav/ng/ng_pri_sum_a_EPG0_PRS_DMcf_a.htm",
      context: `U.S. average for ${energyPeriod.gasYear}, released November 30, 2026. Checked ${energyPeriod.checked}.`,
    },
    {
      title: "EIA: energy conversion calculators",
      url: "https://www.eia.gov/energyexplained/units-and-calculators/energy-conversion-calculators.php",
      context:
        "One kWh is 3,412 Btu; one cubic foot of gas is 1,036 Btu. The 80% furnace is our example. Checked December 28, 2026.",
    },
    {
      title: "Vornado: heater questions and answers",
      url: "https://vornado.com/pages/faqs",
      context:
        "High and low settings, and how a thermostat cycles the heat. One maker’s models. Checked September 15, 2026.",
    },
    {
      title: "Mason County PUD 3: space heaters",
      url: "https://www.pud3.org/ways-to-save/tools-tips/sneaky-little-space-heaters/",
      context:
        "A public utility’s explanation that heaters of equal wattage use equal electricity. Checked September 15, 2026.",
    },
  ],
};
