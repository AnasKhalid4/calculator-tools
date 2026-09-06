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
  advanced?: boolean;
  fields: FieldSpec[];
};
const dollars = (key: string, label: string, hint?: string): FieldSpec => ({
  key,
  label,
  unit: "$",
  hint,
});
export const formGroups: Record<"car" | "rent" | "commute", GroupSpec[]> = {
  car: [
    {
      title: "Start with the big numbers",
      description: "Example amounts are filled in. Replace them with your own estimates.",
      fields: [
        dollars("repair", "Repair quote"),
        dollars("sale", "Current sale or trade-in value"),
        dollars("purchase", "Replacement purchase price"),
        { key: "years", label: "Compare costs over", unit: "years", min: 1, max: 10, step: "1" },
        {
          key: "life",
          label: "Usable time after repair",
          unit: "years",
          min: 1,
          max: 30,
          hint: "If shorter than your comparison period, the estimate is incomplete.",
        },
      ],
    },
    {
      title: "Improve this estimate: ownership costs",
      advanced: true,
      description:
        "These example assumptions materially affect the result. Check both vehicles on the same basis.",
      fields: [
        dollars("otherRepairs", "Other known near-term repairs"),
        { key: "miles", label: "Miles driven each year", unit: "mi / year" },
        dollars("gas", "Gas price per gallon"),
        dollars("oldMaintenance", "Current car: annual maintenance"),
        dollars("oldInsurance", "Current car: annual insurance"),
        { key: "oldMpg", label: "Current car: fuel economy", unit: "MPG", min: 0.1 },
        dollars("oldResidual", "Current car: value at end of comparison"),
        dollars("newMaintenance", "Replacement: annual maintenance"),
        dollars("newInsurance", "Replacement: annual insurance"),
        { key: "newMpg", label: "Replacement: fuel economy", unit: "MPG", min: 0.1 },
        dollars("newResidual", "Replacement: value at end of comparison"),
        dollars("fees", "Replacement taxes and acquisition fees"),
      ],
    },
    {
      title: "Financing (optional)",
      advanced: true,
      description:
        "Purchase price is already counted. Only loan interest through your comparison period is added.",
      fields: [
        {
          key: "financing",
          label: "How will you pay?",
          options: [
            { value: "cash", label: "Cash / no new financing" },
            { value: "loan", label: "Finance the replacement" },
          ],
        },
        dollars("downPayment", "Cash down payment", "Trade-in is credited separately."),
        { key: "apr", label: "Loan APR", unit: "%", max: 100 },
        { key: "term", label: "Loan term", unit: "months", min: 1, max: 120, step: "1" },
        dollars(
          "oldInterest",
          "Other keep-side financing charges",
          "Include interest or charges only. This tool does not model an existing principal balance.",
        ),
        dollars(
          "replacementPayment",
          "Quoted monthly replacement payment",
          "Optional context only; does not change ownership totals.",
        ),
      ],
    },
  ],
  rent: [
    {
      title: "01 / Your monthly budget",
      description:
        "Start with income. Add take-home pay and commitments for a cash-flow comparison.",
      fields: [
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
        dollars("rent", "Monthly rent you’re considering"),
        {
          key: "benchmark",
          label: "Total-housing benchmark",
          unit: "% of gross",
          min: 1,
          max: 100,
        },
        dollars("utilities", "Monthly tenant-paid utilities"),
        dollars("insurance", "Monthly renters insurance"),
      ],
    },
    {
      title: "Take-home pay & monthly commitments",
      advanced: true,
      fields: [
        {
          ...dollars(
            "takeHome",
            "Monthly take-home income",
            "Leave blank if unknown. We do not estimate your tax rate.",
          ),
          optional: true,
        },
        dollars("debt", "Monthly debt payments"),
        dollars(
          "essentials",
          "Other essential monthly expenses",
          "Food, healthcare, childcare, and other non-housing needs.",
        ),
        dollars("savings", "Monthly savings target"),
        dollars("parking", "Monthly housing parking cost"),
        dollars("otherHousing", "Other monthly housing costs"),
        { key: "hours", label: "If hourly: hours worked per week", unit: "hours", max: 168 },
        { key: "weeks", label: "If hourly: working weeks per year", unit: "weeks", max: 52 },
      ],
    },
    {
      title: "02 / Cash before you get the keys",
      description:
        "Enter amounts from the lease. Optional fees start at $0; no state deposit limits are assumed.",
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
        dollars("customRent", "Custom rent due", "Used only when you choose a custom amount."),
        dollars("security", "Security deposit"),
        dollars("lastMonth", "Last month’s rent due upfront"),
        dollars("moving", "Moving company or truck"),
      ],
    },
    {
      title: "Other deposits, fees & credits",
      advanced: true,
      fields: [
        dollars("application", "Application / screening fee"),
        dollars("admin", "Administrative fee"),
        dollars("holding", "Holding fee", "Enter only if not credited elsewhere."),
        dollars("petDeposit", "Refundable pet deposit"),
        dollars("petFee", "Non-refundable pet fee"),
        dollars("petRent", "First-month pet rent"),
        dollars("parkingDeposit", "Refundable parking deposit"),
        dollars("utilitySetup", "Utility setup and deposits"),
        dollars(
          "insuranceUpfront",
          "Renters insurance due upfront",
          "Avoid double counting amounts already included in rent due.",
        ),
        dollars("other", "Other move-in costs"),
        dollars(
          "credits",
          "Credits and concessions",
          "Only credits applying before move-in; do not include later discounts.",
        ),
      ],
    },
  ],
  commute: [
    {
      title: "Your regular trip to work",
      description: "Use a typical office day. These editable starting amounts are examples.",
      fields: [
        { key: "distance", label: "One-way commute distance", unit: "miles", max: 1000 },
        {
          key: "days",
          label: "Office days each week",
          options: [0, 1, 2, 3, 4, 5].map((n) => ({
            value: String(n),
            label: `${n} ${n === 1 ? "day" : "days"} / week`,
          })),
        },
        { key: "weeks", label: "Working weeks per year", unit: "weeks", max: 52 },
        { key: "minutes", label: "One-way commute time", unit: "minutes", max: 720 },
        { key: "mpg", label: "Vehicle fuel economy", unit: "MPG", min: 0.1 },
        dollars("gas", "Gas price per gallon"),
      ],
    },
    {
      title: "Daily expenses & time",
      fields: [
        dollars("parking", "Parking each office day"),
        dollars("tolls", "Round-trip tolls each office day"),
        {
          key: "wear",
          label: "Maintenance and wear per mile",
          unit: "$ / mi",
          max: 10,
          hint: "Example: $0.10/mi. AAA’s 2025 new-car reference is $0.1104/mi.",
        },
        dollars(
          "timeValue",
          "Hourly value of your personal time",
          "Use $0 to omit. This is shown separately from cash costs.",
        ),
        dollars(
          "benefit",
          "Employer driving reimbursement per year",
          "Held constant across schedules, capped at driving costs. Transit fares exclude benefits.",
        ),
      ],
    },
    {
      title: "Compare transit or a job offer (optional)",
      advanced: true,
      description:
        "Transit fares are annualized over 12 months. Job-offer comparison changes office days on this same route.",
      fields: [
        {
          ...dollars(
            "transitMonthly",
            "Monthly public transit fare",
            "Leave blank to skip this comparison.",
          ),
          optional: true,
        },
        { key: "transitMinutes", label: "Transit: one-way travel time", unit: "minutes" },
        {
          ...dollars(
            "offerRaise",
            "Job offer: annual increase in take-home pay",
            "Use an after-tax estimate, not the advertised gross salary difference.",
          ),
          optional: true,
        },
        {
          key: "offerDays",
          label: "Job offer: office days per week",
          options: [0, 1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n} days / week` })),
        },
      ],
    },
  ],
};
