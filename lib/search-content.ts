import type { ToolId } from "./catalog";

// These phrases describe supported tasks; search volume and ranking difficulty are unverified.
export const searchContent: Record<
  ToolId,
  {
    title: string;
    heading: string;
    description: string;
    intro: string;
    steps: string[];
    faq: { q: string; a: string }[];
  }
> = {
  car: {
    title: "Car Repair vs. Replace Calculator | Compare Costs",
    heading: "Car repair vs. replace calculator",
    description:
      "Should you repair your car or buy another? Compare repair, replacement, fuel, insurance, resale value, and financing over the same ownership period.",
    intro:
      "Should you repair your car or buy another? Compare both options in U.S. dollars, including running costs, financing interest, and future resale values.",
    steps: [
      "Enter your repair quote, current car’s sale value, expected remaining life, and replacement budget.",
      "Choose the same comparison period for both cars. Open the additional inputs to adjust miles, MPG, gas, insurance, resale values, and financing.",
      "Compare the estimated ownership costs. Try a higher repair bill or lower resale value, then save scenarios to see how the decision changes.",
    ],
    faq: [
      {
        q: "Is it worth repairing a car with high mileage?",
        a: "Mileage alone cannot answer that. Enter your mechanic’s repair estimate, expected usable life, annual driving, and likely future repairs. Compare the cost with a realistic replacement over the same years. If the car may not last that long, the comparison is incomplete; condition and safety need a mechanic’s assessment.",
      },
      {
        q: "Can I compare repairing my car with buying a used car?",
        a: "Yes. Enter the used car’s purchase price, acquisition fees, insurance, maintenance, MPG, and expected ending value. Use that specific vehicle’s numbers. The calculator does not assume a replacement must be new.",
      },
    ],
  },
  rent: {
    title: "Apartment Move-In Cost & Rent Affordability Calculator",
    heading: "Apartment move-in cost & rent affordability calculator",
    description:
      "Add rent, deposits, fees and moving costs to estimate your apartment move-in cash. Check monthly affordability with utilities, debt and take-home pay.",
    intro:
      "Know how much cash you need before you get the keys. Add rent, deposits, fees and moving costs, then check whether the ongoing housing payment fits your budget.",
    steps: [
      "Enter annual, monthly, or hourly gross income and the apartment’s monthly rent. Adjust utilities, renters insurance, and other housing expenses.",
      "Add monthly take-home pay, debts, essentials, and savings to see the cash left for rent after your own commitments.",
      "Itemize move-in deposits, fees, moving costs, and credits. Choose full-month, prorated, or custom rent due, then review recurring costs separately from upfront cash.",
    ],
    faq: [
      {
        q: "How much rent can I afford on a $60,000 salary?",
        a: "With $60,000 in annual gross income, the 30% total-housing benchmark is $1,500 a month. If utilities and renters insurance total $225, that leaves a $1,275 rent-only benchmark. This illustration does not account for your take-home pay, debts, or savings; enter those to check cash flow.",
      },
      {
        q: "How much money do I need to move into an apartment?",
        a: "Add the rent actually due before move-in, security and other deposits, application and administration fees, moving and utility setup costs, and any last month’s rent. Subtract only applicable credits. Charges vary; use the lease and written fee schedule rather than assuming every landlord collects the same amounts.",
      },
      {
        q: "Does this calculator use the 3-times-rent income rule?",
        a: "No. Its adjustable percentage compares total housing costs with gross income, and its optional cash-flow result uses your actual take-home pay. A landlord’s income requirement is a separate screening policy. This tool does not predict rental approval.",
      },
      {
        q: "Can I calculate prorated rent for a mid-month move?",
        a: "Yes. In the move-in inputs, choose calendar-day or 30-day proration and enter your move-in date. Both include the move-in day. If the lease specifies another amount or method, choose the custom rent-due option.",
      },
    ],
  },
  electricity: {
    title: "Appliance Electricity Cost Calculator | U.S. Rates",
    heading: "Appliance electricity cost calculator",
    description:
      "Calculate appliance running costs from watts and hours or annual EnergyGuide kWh. Use your bill rate or dated U.S. state averages to compare monthly costs.",
    intro:
      "Calculate the cost to run an appliance per month and year. Use watts and hours or annual EnergyGuide kWh, with your bill rate or a dated U.S. state average.",
    steps: [
      "Enter your electricity price in cents per kWh, or select a state benchmark and check its reference period.",
      "For constant power draw, enter watts and operating time. For a cycling appliance such as a refrigerator, use annual EnergyGuide kWh when available.",
      "Add the appliances you want to compare and adjust quantities. Review monthly and annual costs, then try an alternative annual energy-use figure.",
    ],
    faq: [
      {
        q: "How much does a 1,500-watt space heater cost to run?",
        a: "At an illustrative 18.44 cents per kWh, a heater drawing 1,500 watts continuously costs about $0.28 per operating hour. Five hours per day for 30 days uses 225 kWh and costs $41.49. Actual use depends on your rate, thermostat cycling, and operating schedule.",
      },
      {
        q: "Can I use this as a kWh cost calculator?",
        a: "Yes. The underlying cost formula is energy in kWh multiplied by the price per kWh in dollars. This tool accepts annual kWh directly or calculates kWh from watts and operating time. A rate of 18.44 cents means $0.1844 per kWh; enter 18.44 in the cents field.",
      },
      {
        q: "Are the state electricity rates my exact utility price?",
        a: "No. They are dated EIA residential averages, not a utility quote. Your service area, plan, time-of-use periods, and charges can differ. Use your own variable bill rate for a more relevant appliance estimate; this model excludes fixed monthly charges.",
      },
    ],
  },
  commute: {
    title: "Commute Cost Calculator | Office Days & Take-Home Pay",
    heading: "Commute cost calculator",
    description:
      "Calculate gas, parking, tolls, vehicle wear and commute time. Compare office-day schedules and see how much of a take-home raise remains on the same route.",
    intro:
      "Compare the cost of commuting for remote, hybrid, and return-to-office (RTO) schedules. See gas, parking, tolls, and vehicle wear in dollars, with travel time shown separately.",
    steps: [
      "Enter one-way miles and minutes, office days per week, working weeks, MPG, and your gas price per gallon.",
      "Add daily parking and round-trip tolls, a wear allowance per mile, and any annual employer reimbursement. Assign a time value only if useful to you.",
      "Compare office-day schedules. Open the transit or job-offer options for another comparison, or save a second scenario for a different route.",
    ],
    faq: [
      {
        q: "How much does a hybrid work schedule save on commuting?",
        a: "Savings depend on your route and the office days avoided. Compare the same miles, parking, tolls, working weeks, and reimbursement under each schedule. The example below the calculator shows the annual cost and time difference between three and five office days.",
      },
      {
        q: "Can I estimate the cost of a return-to-office requirement?",
        a: "Yes. Enter your current office days and compare the one-to-five-day schedule table. For a job offer, add the annual take-home pay increase and proposed office days. That comparison changes the schedule on the same route; save another scenario if the workplace location also changes.",
      },
      {
        q: "Should commute distance be one way or round trip?",
        a: "Enter one-way miles and one-way travel minutes. The calculator doubles both for each office day. Parking and toll entries should cover the full day’s commute; those amounts are not doubled.",
      },
    ],
  },
};
