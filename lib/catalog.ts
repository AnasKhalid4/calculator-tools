import { isLive } from "./public-pages";

export const reviewed = "2026-09-05";
// The four parts of life the tools cover, in the order the site shows them. Each tool keeps a
// permanent number in launch order (docs/PROJECT_MEMORY.md, "Plan for 12 tools"); never renumber.
export const toolGroups = [
  { id: "car-driving", title: "Car & driving" },
  { id: "housing-rent", title: "Housing & rent" },
  { id: "home-energy", title: "Home energy" },
  { id: "work-pay", title: "Work & pay" },
] as const;
export type ToolGroupId = (typeof toolGroups)[number]["id"];
/** Every finished calculator, live or still waiting. The site shows `tools`. */
export const allTools = [
  {
    id: "car",
    slug: "car-repair-vs-replace",
    number: "01",
    category: "YOUR CAR",
    title: "Car repair vs. replace",
    question: "Should I repair my car or replace it?",
    description:
      "Compare the full cost of keeping your car, repair included, with buying another over the same years.",
    action: "Compare my options",
    unit: "Ownership, over time",
    methodology: "car-repair-vs-replace",
    group: "car-driving",
    methodologyVersion: "1.1",
    methodologyReviewed: "2026-09-08",
  },
  {
    id: "rent",
    slug: "rent-affordability-move-in",
    number: "02",
    category: "YOUR HOME",
    title: "Rent affordability & move-in",
    question: "How much rent can I afford, and what cash do I need to move in?",
    description:
      "See what rent fits your income and what you’ll actually need in cash before you get the keys.",
    action: "Plan my move",
    unit: "Monthly budget + upfront cash",
    methodology: "rent-affordability",
    group: "housing-rent",
    methodologyVersion: "1.0",
    methodologyReviewed: "2026-09-05",
  },
  {
    id: "electricity",
    slug: "appliance-electricity-cost",
    number: "03",
    category: "YOUR ENERGY",
    title: "Appliance electricity cost",
    question: "What does an appliance cost to run?",
    description:
      "Turn watts and hours, or the yearly kWh on the label, into dollars a month at your own rate or your state’s average.",
    action: "Check my energy costs",
    unit: "One appliance or the whole home",
    methodology: "appliance-electricity",
    group: "home-energy",
    methodologyVersion: "1.0",
    methodologyReviewed: "2026-09-05",
  },
  {
    id: "commute",
    slug: "commute-cost",
    number: "04",
    category: "YOUR WORKDAY",
    title: "Commute & hybrid work costs",
    question: "What does my commute cost a year?",
    description:
      "Add up gas, parking, tolls and wear for your office days, and see what one more or one fewer day a week changes.",
    action: "Calculate my commute",
    unit: "Cash, time + hybrid schedules",
    methodology: "commute",
    group: "work-pay",
    methodologyVersion: "1.0",
    methodologyReviewed: "2026-09-05",
  },
  {
    id: "trip",
    slug: "trip-gas-cost",
    number: "05",
    category: "YOUR TRIP",
    title: "Trip gas cost",
    question: "What will the drive cost in gas?",
    description:
      "Turn miles, MPG and a dated gas price into the trip’s fuel cost, then split it between everyone in the car.",
    action: "Price my trip",
    unit: "One trip, split per person",
    methodology: "trip-gas-cost",
    group: "car-driving",
    methodologyVersion: "1.0",
    methodologyReviewed: "2026-09-27",
  },
  {
    id: "salary",
    slug: "salary-to-hourly",
    number: "06",
    category: "YOUR PAY",
    title: "Salary to hourly",
    question: "What does this pay come to per hour, month or year?",
    description:
      "Convert a salary, paycheck or hourly wage into every other pay unit, with overtime, paid time off and the hours you actually work.",
    action: "Convert my pay",
    unit: "Hourly, monthly and yearly pay",
    methodology: "salary-to-hourly",
    group: "work-pay",
    methodologyVersion: "1.0",
    methodologyReviewed: "2026-09-27",
  },
  {
    id: "mileage",
    slug: "mileage-reimbursement",
    number: "07",
    category: "YOUR WORK MILES",
    title: "Mileage reimbursement",
    question: "How much should I be paid for work miles, and does it cover the drive?",
    description:
      "Multiply your work miles by the IRS rate or your employer’s own, then see what gas and upkeep take out of it.",
    action: "Check my mileage pay",
    unit: "Mileage pay, gas and upkeep",
    methodology: "mileage-reimbursement",
    group: "car-driving",
    methodologyVersion: "1.0",
    methodologyReviewed: "2026-12-28",
  },
  {
    id: "ev",
    slug: "ev-charging-cost",
    number: "08",
    category: "YOUR ELECTRIC CAR",
    title: "EV charging cost",
    question: "What does it cost to charge an electric car at home?",
    description:
      "Price a month of driving and a full charge at your state’s electricity rate, next to the same miles in a gas car.",
    action: "Price my charging",
    unit: "Per month, per charge and per mile",
    methodology: "ev-charging-cost",
    group: "home-energy",
    methodologyVersion: "1.0",
    methodologyReviewed: "2026-12-28",
  },
  {
    id: "split",
    slug: "rent-split",
    number: "09",
    category: "YOUR RENT",
    title: "Rent split",
    question: "How much should each roommate pay?",
    description: "Compare equal rent, bedroom size and income side by side. Include shared bills and individual costs like parking.",
    action: "Split my rent",
    unit: "Per person per month",
    methodology: "rent-split",
    group: "housing-rent",
    methodologyVersion: "1.0",
    methodologyReviewed: "2027-01-02",
  },
] as const;
export type ToolId = (typeof allTools)[number]["id"];
/** The live calculators. */
export const tools = allTools.filter((t) => isLive("/tools/" + t.slug));
// The four calculators that share lib/results.ts, lib/defaults.ts and lib/validation/schemas.ts.
// Tools added from week 01 on bring their own engine, defaults and schema, loaded only on their page.
export type CoreToolId = Exclude<ToolId, "trip" | "salary" | "mileage" | "ev" | "split">;
export const toolsInGroup = (group: ToolGroupId) => tools.filter((t) => t.group === group);
export const longDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(iso + "T12:00:00Z"),
  );
