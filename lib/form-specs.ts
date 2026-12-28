export type Option = { value: string; label: string };
export type FieldSpec = {
  key: string;
  label: string;
  unit?: string;
  hint?: string;
  options?: Option[];
  optional?: boolean;
  min?: number;
  max?: number;
  step?: string;
  type?: "date" | "text";
};
export type GroupSpec = {
  title: string;
  description?: string;
  /** Starts closed. */
  advanced?: boolean;
  fields: FieldSpec[];
};
/**
 * `main` holds the few inputs that move the result most. They sit at the top of the page, and on a
 * phone the result comes straight after them. `more` holds everything else, after the result.
 */
export type FormSpec = { main: FieldSpec[]; more: GroupSpec[] };
export const formFields = (form: FormSpec) => [
  ...form.main,
  ...form.more.flatMap((group) => group.fields),
];
const dollars = (key: string, label: string, hint?: string): FieldSpec => ({
  key,
  label,
  unit: "$",
  hint,
});
export const forms: Record<"car" | "rent" | "commute", FormSpec> = {
  car: {
    main: [
      dollars("repair", "Repair quote"),
      dollars("sale", "Current sale or trade-in value"),
      dollars("purchase", "Replacement purchase price"),
      { key: "miles", label: "Miles driven each year", unit: "miles" },
      { key: "years", label: "Compare costs over", unit: "years", min: 1, max: 10, step: "1" },
      {
        key: "life",
        label: "Years it will last once repaired",
        unit: "years",
        min: 1,
        max: 30,
      },
    ],
    more: [
      {
        title: "Running costs and resale values",
        advanced: true,
        description: "These examples change the result a lot. Check them for both cars.",
        fields: [
          dollars("otherRepairs", "Other known near-term repairs"),
          dollars("gas", "Gas price per gallon"),
          dollars("oldMaintenance", "Current car: annual maintenance"),
          dollars("newMaintenance", "Replacement: annual maintenance"),
          dollars("oldInsurance", "Current car: annual insurance"),
          dollars("newInsurance", "Replacement: annual insurance"),
          { key: "oldMpg", label: "Current car: fuel economy", unit: "MPG", min: 0.1 },
          { key: "newMpg", label: "Replacement: fuel economy", unit: "MPG", min: 0.1 },
          dollars("oldResidual", "Current car: value at end of comparison"),
          dollars("newResidual", "Replacement: value at end of comparison"),
          dollars("fees", "Replacement taxes and acquisition fees"),
        ],
      },
      {
        title: "Paying with a loan (optional)",
        advanced: true,
        description:
          "The purchase price is already counted, so only the interest during your comparison is added.",
        fields: [
          {
            key: "financing",
            label: "How will you pay?",
            options: [
              { value: "cash", label: "Cash / no new financing" },
              { value: "loan", label: "Finance the replacement" },
            ],
          },
          dollars("downPayment", "Cash down payment", "Your trade-in is credited separately."),
          { key: "apr", label: "Loan APR", unit: "%", max: 100 },
          { key: "term", label: "Loan term", unit: "months", min: 1, max: 120, step: "1" },
          dollars(
            "oldInterest",
            "Other keep-side financing charges",
            "Interest or charges on your current car. Leave out the balance you owe.",
          ),
          dollars(
            "replacementPayment",
            "Quoted monthly replacement payment",
            "For reference only. It doesn’t change the totals.",
          ),
        ],
      },
    ],
  },
  rent: {
    main: [
      dollars("income", "Gross income"),
      {
        key: "incomePeriod",
        label: "Income frequency",
        options: [
          { value: "annual", label: "Per year" },
          { value: "monthly", label: "Per month" },
          { value: "hourly", label: "Per hour" },
        ],
      },
      { key: "hours", label: "Hours worked per week", unit: "hours", max: 168 },
      { key: "weeks", label: "Paid weeks per year", unit: "weeks", max: 52 },
      dollars("rent", "Monthly rent"),
      dollars("utilities", "Monthly utilities you pay"),
      dollars("security", "Security deposit"),
      dollars("lastMonth", "Last month’s rent, if due upfront"),
    ],
    more: [
      {
        title: "Other cash before you get the keys",
        description:
          "Use the amounts in your lease. The calculator doesn’t assume any state’s limits.",
        fields: [
          {
            key: "proration",
            label: "Rent due at move-in",
            options: [
              { value: "full", label: "Full month of rent" },
              { value: "calendar", label: "Actual calendar-day proration" },
              { value: "thirty", label: "30-day proration" },
              { value: "custom", label: "Enter a custom amount" },
            ],
          },
          { key: "moveDate", label: "Move-in date", type: "date" },
          dollars("customRent", "Custom rent due"),
          dollars("moving", "Moving company or truck"),
          dollars("application", "Application / screening fee"),
          dollars("utilitySetup", "Utility setup and deposits"),
        ],
      },
      {
        title: "More deposits, fees and credits",
        advanced: true,
        fields: [
          dollars("admin", "Administrative fee"),
          dollars("holding", "Holding fee", "Only if it isn’t credited somewhere else."),
          dollars("petDeposit", "Refundable pet deposit"),
          dollars("petFee", "Non-refundable pet fee"),
          dollars("petRent", "First-month pet rent"),
          dollars("parkingDeposit", "Refundable parking deposit"),
          dollars(
            "insuranceUpfront",
            "Renters insurance due upfront",
            "Leave out anything already in the rent due.",
          ),
          dollars("other", "Other move-in costs"),
          dollars(
            "credits",
            "Credits and concessions",
            "Only credits that apply before you move in.",
          ),
        ],
      },
      {
        title: "Take-home pay and monthly bills",
        advanced: true,
        description: "Add these to see what’s left each month after the rent.",
        fields: [
          {
            ...dollars(
              "takeHome",
              "Monthly take-home income",
              "Leave blank if you don’t know. We don’t guess your taxes.",
            ),
            optional: true,
          },
          dollars("debt", "Monthly debt payments"),
          dollars(
            "essentials",
            "Other essential monthly expenses",
            "Food, healthcare, childcare and so on.",
          ),
          dollars("savings", "Monthly savings target"),
          dollars("insurance", "Monthly renters insurance"),
          dollars("parking", "Monthly housing parking cost"),
          dollars("otherHousing", "Other monthly housing costs"),
          {
            key: "benchmark",
            label: "Share of income for housing",
            unit: "% of gross",
            min: 1,
            max: 100,
          },
        ],
      },
    ],
  },
  commute: {
    main: [
      { key: "distance", label: "One-way distance", unit: "miles", max: 1000 },
      {
        key: "days",
        label: "Office days each week",
        options: [0, 1, 2, 3, 4, 5].map((n) => ({
          value: String(n),
          label: `${n} ${n === 1 ? "day" : "days"} / week`,
        })),
      },
      { key: "mpg", label: "Vehicle fuel economy", unit: "MPG", min: 0.1 },
      dollars("gas", "Gas price per gallon"),
      dollars("parking", "Parking each office day"),
      dollars("tolls", "Round-trip tolls each day"),
    ],
    more: [
      {
        title: "Weeks, time and wear",
        fields: [
          { key: "weeks", label: "Working weeks per year", unit: "weeks", max: 52 },
          { key: "minutes", label: "One-way commute time", unit: "minutes", max: 720 },
          {
            key: "wear",
            label: "Maintenance and wear per mile",
            unit: "$ / mi",
            max: 10,
            hint: "AAA’s 2026 average for a new car is $0.117.",
          },
          dollars(
            "timeValue",
            "Value of an hour of your time",
            "Leave at $0 to skip. It’s shown apart from the cash costs.",
          ),
          dollars(
            "benefit",
            "Employer driving reimbursement per year",
            "The same for every schedule, and never more than the driving cost.",
          ),
        ],
      },
      {
        title: "Compare transit or a job offer (optional)",
        advanced: true,
        description:
          "Transit fares are counted for 12 months. The job offer uses this same route with different office days.",
        fields: [
          {
            ...dollars("transitMonthly", "Monthly public transit fare", "Leave blank to skip."),
            optional: true,
          },
          { key: "transitMinutes", label: "Transit: one-way travel time", unit: "minutes" },
          {
            ...dollars(
              "offerRaise",
              "Job offer: annual increase in take-home pay",
              "After tax, not the difference in advertised salary.",
            ),
            optional: true,
          },
          {
            key: "offerDays",
            label: "Job offer: office days per week",
            options: [0, 1, 2, 3, 4, 5].map((n) => ({
              value: String(n),
              label: `${n} days / week`,
            })),
          },
        ],
      },
    ],
  },
};
