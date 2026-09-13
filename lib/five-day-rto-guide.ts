import type { Guide } from "./guides";
import { calculateCommute } from "./calculations/commute";
import { D } from "./calculations/shared";
import { money, number } from "./results";

// Authored fictional inputs, not national averages or a real employee's costs.
export const rtoGuideInput = {
  distance: 20,
  days: 3,
  weeks: 48,
  mpg: 30,
  gas: 3.6,
  parking: 8,
  tolls: 2,
  wear: 0.1,
  minutes: 40,
  timeValue: 0,
  benefit: 0,
  transitMonthly: null,
  transitMinutes: 45,
  offerRaise: null,
  offerDays: 5,
};
const old = calculateCommute(rtoGuideInput);
const five = calculateCommute({ ...rtoGuideInput, days: 5 });
const delta = (a: number, b: number) => new D(a).minus(b).toNumber();
const usd = (n: number) => money(n, 2);
const monthlyAdded = new D(old.cashSaved).div(12).toNumber();
const tripSpending = new D(five.fuel)
  .plus(five.parking)
  .plus(five.tolls)
  .minus(old.fuel)
  .minus(old.parking)
  .minus(old.tolls)
  .toNumber();
const schedules = [2, 3, 4].map((days) => calculateCommute({ ...rtoGuideInput, days }));

export const fiveDayRtoGuide: Guide = {
  slug: "five-day-rto-commute-cost",
  tool: "commute",
  title: "5-Day Return-to-Office Cost: Compare Your Old Schedule With Five Days",
  heading: "Your company went to five days. Here’s what the extra days cost.",
  description:
    "Compare the added commute cost and travel hours of moving from hybrid to five office days, with an engine-backed example and clear cost boundaries.",
  intro: `Moving from three office days to five adds two round trips each working week. Your added commute cost is the five-day estimate minus what you already spend under your current schedule. In the fictional driving example below, that change adds ${usd(old.cashSaved)} a year, averaging ${usd(monthlyAdded)} a month, including a maintenance and wear allowance. It also adds ${number(old.hoursSaved)} hours of travel.`,
  cta: "Compare my office schedules",
  ctaNote:
    "Your result depends on your route, working weeks, parking, tolls and reimbursement. Replace the example inputs with your own.",
  published: "2026-09-13",
  reviewed: "2026-09-13",
  image: {
    src: "/images/guides/five-office-days.webp",
    alt: "Five office days and higher commute costs illustrated by a car approaching a city, with annual cost, monthly cost and extra travel hours.",
    caption:
      "Illustration of the fictional three-to-five-day example below. Exact added costs are $1,804.80 per year and $150.40 per month, with 128 additional travel hours.",
    width: 1672,
    height: 941,
  },
  exampleId: "five-day-rto",
  sections: [
    {
      id: "additional-office-days",
      heading: "What changes when you go from hybrid to five days?",
      paragraphs: [
        "Count the office days you are adding. Someone moving from four days to five faces a different change from someone moving from two days to five, even if both drive the same route.",
        "The calculator multiplies office days per week by working weeks per year. Using 48 working weeks as a fictional assumption:",
      ],
      table: {
        caption: "Additional office days in a fictional 48-week working year",
        headers: [
          "Previous schedule",
          "New schedule",
          "Extra days each week",
          "Extra office days per year",
        ],
        rows: schedules.map((r) => [
          `${r.days} days`,
          "5 days",
          String(5 - r.days),
          number(delta(five.officeDays, r.officeDays)),
        ]),
        notes: [
          "Replace 48 with a working-year assumption that reflects your schedule. Account for time away from commuting, and use the same period for both estimates.",
          "A full-year comparison describes the ongoing effect of the policy. If the mandate starts partway through the year, it does not describe only the months remaining. Keep those two budgeting questions separate.",
        ],
      },
    },
    {
      id: "calculate-added-cost",
      heading: "How to calculate the added commute cost",
      paragraphs: [
        "Open the RealCostTools commute-cost calculator and enter your previous office schedule.",
        "Use one-way distance and one-way travel time. The engine doubles both for each office day. Parking should cover the office day; tolls should cover the round trip. Those dollar inputs are not doubled.",
        "Enter your vehicle’s fuel economy, the gasoline price you want to model and a maintenance and wear allowance per mile. Use your own receipts and vehicle information where available. The example gasoline price below is an assumption, not a current US national average.",
        "Select “Calculate my estimate,” then read “How office days change annual costs.” Compare your previous schedule with the five-day row.",
        "The section labeled “Compared with five office days” expresses the difference as savings under your selected schedule. When your employer removes those hybrid days, the same difference becomes the added modeled cost and travel time.",
        "The calculator’s definition matters here: direct cost includes fuel, parking, tolls and a maintenance and wear allowance, less applicable driving reimbursement. Wear represents an allowance for vehicle use; it is not a bill paid after each commute.",
        "For monthly planning, divide the annual difference by 12. That produces an annualized monthly average. A particular month’s spending can differ because its commuting days differ.",
      ],
      links: [
        {
          href: "/tools/commute-cost#calculator",
          label: "Calculate the cost of my additional office days",
        },
        { href: "/methodology/commute", label: "Read the commute methodology and cost boundaries" },
      ],
    },
    {
      id: "fictional-inputs",
      heading: "A worked 3-day vs 5-day example",
      paragraphs: [
        "Consider this fictional US driving scenario. Every input below is an authored example, not a national average or a description of a real employee.",
      ],
      table: {
        caption: "Fictional inputs: keep the route and costs unchanged",
        headers: ["Input", "Fictional value"],
        rows: [
          ["One-way distance", `${rtoGuideInput.distance} miles`],
          ["One-way commute time", `${rtoGuideInput.minutes} minutes`],
          ["Previous / new office days per week", "3 / 5"],
          ["Working weeks per year", String(rtoGuideInput.weeks)],
          ["Vehicle fuel economy", `${rtoGuideInput.mpg} MPG`],
          ["Gasoline price", `${usd(rtoGuideInput.gas)} per gallon`],
          ["Parking each office day", usd(rtoGuideInput.parking)],
          ["Round-trip tolls each office day", usd(rtoGuideInput.tolls)],
          ["Maintenance and wear allowance", `${usd(rtoGuideInput.wear)} per mile`],
          ["Annual employer driving reimbursement", usd(rtoGuideInput.benefit)],
          ["Assigned hourly time value", usd(rtoGuideInput.timeValue)],
        ],
        notes: [
          "Leave the optional transit fare and take-home-pay increase blank. Calculate with three office days, then change only office days to five and calculate again.",
        ],
      },
    },
    {
      id: "worked-example",
      heading: "Old schedule, new schedule and the difference",
      paragraphs: [
        "The existing calculation engine produces the following results. These amounts retain cents, as the calculator’s detailed cost breakdown does. Its headline and schedule table round monetary results to whole dollars.",
      ],
      table: {
        caption: "Engine-generated annual costs and travel: three office days versus five",
        headers: ["Measure", "Old: 3 days", "New: 5 days", "Added"],
        rows: [
          [
            "Office days per year",
            number(old.officeDays),
            number(five.officeDays),
            number(delta(five.officeDays, old.officeDays)),
          ],
          ["Annual commute miles", number(old.miles), number(five.miles), number(old.milesSaved)],
          ...(
            [
              ["Annual fuel cost", "fuel"],
              ["Annual parking", "parking"],
              ["Annual tolls", "tolls"],
              ["Annual maintenance and wear allowance", "wear"],
              ["Annual direct cost, including wear", "direct"],
              ["Monthly average direct cost", "monthly"],
            ] as const
          ).map(([label, key]) => [
            label,
            usd(old[key]),
            usd(five[key]),
            usd(delta(five[key], old[key])),
          ]),
          ["Annual commute hours", number(old.hours), number(five.hours), number(old.hoursSaved)],
        ],
        notes: [
          `Subtract the old result from the new result: ${usd(five.direct)} − ${usd(old.direct)} = ${usd(old.cashSaved)} a year.`,
          `The full five-day cost is ${usd(five.direct)}. Charging that entire amount to the mandate would include spending already present under the three-day schedule.`,
          `Of the added amount, ${usd(tripSpending)} comes from modeled fuel, parking and tolls. The remaining ${usd(delta(five.wear, old.wear))} is the maintenance and wear allowance. Keeping those components visible gives you a clearer spending budget.`,
        ],
      },
    },
    {
      id: "calculation-logic",
      heading: "The calculation logic you can inspect",
      paragraphs: [
        "Office days equal weekly office days multiplied by working weeks. Miles equal one-way distance multiplied by two and by office days. Fuel equals miles divided by MPG, multiplied by gasoline price.",
        "Parking and tolls equal their daily inputs multiplied by office days. Wear equals miles multiplied by the per-mile allowance. Direct cost adds those expenses and subtracts the applied reimbursement.",
      ],
      example: true,
    },
    {
      id: "additional-travel-time",
      heading: "The time cost belongs beside the money",
      paragraphs: [
        `In this example, the engine doubles the 40-minute one-way trip and applies it to each schedule’s office days. Annual commuting rises from ${number(old.hours)} hours to ${number(five.hours)} hours, adding ${number(old.hoursSaved)} hours.`,
        `That is equivalent to sixteen eight-hour days: ${number(old.hoursSaved)} ÷ 8 = ${number(new D(old.hoursSaved).div(8).toNumber())}. This is a time-equivalence illustration. It does not represent paid workdays or lost wages.`,
        "The calculator allows a personal hourly time value, but this example sets it to zero. Travel hours remain visible without assigning them a dollar price.",
        "Use a travel-time input that reflects the journey you expect to make. If the additional office days involve a different route or materially different travel times, the shared-route table will not capture those differences automatically.",
      ],
    },
    {
      id: "previous-schedule",
      heading: "Your previous schedule changes the answer",
      paragraphs: [
        "Holding every other fictional input above constant, the engine produces these additional costs and hours:",
      ],
      table: {
        caption: "Added costs and travel under the same fictional route assumptions",
        headers: [
          "Schedule change",
          "Added annual miles",
          "Added annual direct cost, including wear",
          "Monthly average added cost",
          "Added annual hours",
        ],
        rows: schedules.map((r) => [
          `${r.days} → 5 days`,
          number(r.milesSaved),
          usd(r.cashSaved),
          usd(new D(r.cashSaved).div(12).toNumber()),
          number(r.hoursSaved),
        ]),
        notes: [
          "These are variations of one fictional route. They are not a range of expected costs for US workers.",
          "Parking deserves particular attention in this example: its added annual cost exceeds the added fuel cost. Check your actual parking arrangement before using a daily figure. An unchanged monthly permit does not create an additional parking charge merely because you use it more often.",
          "Employer reimbursement also needs care. The calculator holds the entered annual driving reimbursement constant across schedules and caps the amount applied at modeled driving costs. If your employer changes the reimbursement with the mandate, calculate separate scenarios using the applicable amount for each.",
        ],
      },
    },
    {
      id: "transit-fares",
      heading: "Transit needs a separate fare check",
      paragraphs: [
        "The optional transit comparison multiplies the entered monthly fare by 12. Changing office days changes modeled transit travel time, but it does not change that annual fare automatically. Transit reimbursement is excluded.",
        "If you already buy the same pass throughout the year and its price stays unchanged, extra office days add no pass-purchase expense. If you pay per ride, buy passes seasonally or change ticket products, establish the actual fare under each schedule separately.",
        "The driving schedule table should not be read as a transit-fare comparison.",
      ],
    },
    {
      id: "excluded-costs",
      heading: "What this estimate does not include",
      paragraphs: [
        "The commute model excludes fixed insurance, financing, depreciation and tax consequences. It also excludes meals, coffee, childcare, pet care, clothing and home-office expenses. Review those separately when they change.",
        "For broader office-day spending, count the difference between arrangements. If you buy lunch near the office, compare it with what you would otherwise spend on that meal. Assigning the entire office purchase to the mandate can overstate the change.",
        "Do not substitute an IRS business mileage rate for your personal commute expense. The IRS publishes rates for specified tax purposes; they do not measure your route’s actual costs.",
        "With unchanged take-home pay, additional spending leaves less money available elsewhere in your budget. That alone does not establish that your salary was reduced. If compensation is changing too, use the separate guide to weigh a salary increase against commuting costs.",
        "Before discussing the mandate with your employer, bring the old schedule, the new schedule and their difference. Keep travel hours on a separate line. Ask about the expense your calculation identifies, such as parking assistance, rather than relying on a generic return-to-office cost estimate.",
      ],
      sourceIndexes: [1],
      links: [
        {
          href: "/guides/salary-increase-vs-longer-commute",
          label: "Weigh a salary increase against commuting costs",
        },
      ],
    },
  ],
  sources: [
    {
      title: "RealCostTools: commute methodology",
      url: "https://realcosttools.online/methodology/commute",
      context:
        "Opened September 13, 2026. Defines the actual engine’s driving costs, wear allowance, reimbursement cap, working weeks, travel time and fixed twelve-month transit assumption. Fictional outputs were reproduced twice.",
    },
    {
      title: "IRS: standard mileage rates",
      url: "https://www.irs.gov/tax-professionals/standard-mileage-rates",
      context:
        "Opened September 13, 2026, including the July–December 2026 period. Tax-purpose reference only; no IRS mileage rate is used as a personal commute-cost estimate.",
    },
  ],
};
