export const reviewed = "2026-09-05";
export const tools = [
  {
    id: "car",
    slug: "car-repair-vs-replace",
    number: "01",
    category: "YOUR CAR",
    title: "Car repair vs. replace",
    question: "Keep the car. Or turn the page?",
    description:
      "Put the repair bill in perspective. Compare the full cost of keeping your car with buying another.",
    action: "Compare my options",
    unit: "Ownership, over time",
    methodology: "car-repair-vs-replace",
  },
  {
    id: "rent",
    slug: "rent-affordability-move-in",
    number: "02",
    category: "YOUR HOME",
    title: "Rent affordability & move-in",
    question: "Find room in your budget.",
    description:
      "See what rent fits your income and what you’ll actually need in cash before you get the keys.",
    action: "Plan my move",
    unit: "Monthly budget + upfront cash",
    methodology: "rent-affordability",
  },
  {
    id: "electricity",
    slug: "appliance-electricity-cost",
    number: "03",
    category: "YOUR ENERGY",
    title: "Appliance electricity cost",
    question: "What’s really running up the bill?",
    description:
      "Turn watts and hours into dollars. Find your biggest energy users and compare alternatives.",
    action: "Check my energy costs",
    unit: "One appliance or the whole home",
    methodology: "appliance-electricity",
  },
  {
    id: "commute",
    slug: "commute-cost",
    number: "04",
    category: "YOUR WORKDAY",
    title: "Commute & hybrid work costs",
    question: "The price of showing up.",
    description:
      "Account for gas, parking, wear, and your time. See how office days change the cost of your workweek.",
    action: "Calculate my commute",
    unit: "Cash, time + hybrid schedules",
    methodology: "commute",
  },
] as const;
export type ToolId = (typeof tools)[number]["id"];
