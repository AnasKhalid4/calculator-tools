import type { z } from "zod";
import type { CoreToolId } from "../catalog";
import { formGroups } from "../form-specs";

// Labels for the electricity form, which is built in components/calculator/energy-fields.tsx
// rather than from formGroups. Keep these identical to the visible field labels there.
const electricityLabels: Record<string, string> = {
  rate: "Electricity rate",
  alternativeAnnualKwh: "Alternative appliance annual electricity",
};
// Appliance rows repeat, so the summary names the row: "Appliance 2 power consumption".
const applianceLabels: Record<string, string> = {
  name: "name",
  watts: "power consumption",
  hours: "hours used per day",
  days: "days used per month",
  daysWeek: "days used per week",
  annualKwh: "annual electricity from label",
  quantity: "quantity",
};

/** The visible label of the field a validation path points at. */
export function fieldLabel(id: CoreToolId, path: PropertyKey[]): string {
  const [first, index, key] = path.map(String);
  if (id === "electricity") {
    if (first === "appliances" && key)
      return `Appliance ${Number(index) + 1} ${applianceLabels[key] ?? key}`;
    return electricityLabels[first] ?? first;
  }
  for (const group of formGroups[id])
    for (const field of group.fields) if (field.key === first) return field.label;
  return first;
}

const limit = (n: unknown) => new Intl.NumberFormat("en-US").format(Number(n));

/** A plain-language message that states the limit instead of naming a schema rule. */
export function issueText(issue: z.core.$ZodIssue): string {
  if (issue.code === "too_small") {
    if (issue.origin === "string") return "Enter a name.";
    return issue.inclusive === false
      ? `Enter a number greater than ${limit(issue.minimum)}.`
      : `Enter ${limit(issue.minimum)} or more.`;
  }
  if (issue.code === "too_big") return `Enter ${limit(issue.maximum)} or less.`;
  if (issue.code === "invalid_type")
    return issue.expected === "int" ? "Enter a whole number." : "Enter a number.";
  return issue.message;
}

/**
 * One message per field, keyed by the dotted path. When several minimums fail on the same field
 * (for example "greater than 0" and "0.1 or more"), the strictest one is kept.
 */
export function fieldErrors(issues: z.core.$ZodIssue[]): Record<string, string> {
  const out: Record<string, string> = {};
  const floor: Record<string, number> = {};
  for (const issue of issues) {
    const key = issue.path.join(".");
    if (issue.code === "too_small" && issue.origin !== "string") {
      const min = Number(issue.minimum);
      if (key in floor && floor[key] >= min) continue;
      floor[key] = min;
    } else if (key in out) continue;
    out[key] = issueText(issue);
  }
  return out;
}
