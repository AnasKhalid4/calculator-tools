import { defaults } from "../defaults";
import type { CoreToolId } from "../catalog";
const nullable = ["takeHome", "alternativeAnnualKwh", "transitMonthly", "offerRaise"];
export function normalizeInput(id: CoreToolId, raw: Record<string, unknown>) {
  const template = defaults[id] as unknown as Record<string, unknown>;
  const d = Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [
      k,
      nullable.includes(k)
        ? v === "" || v === null
          ? null
          : Number(v)
        : typeof template[k] === "number"
          ? v === ""
            ? NaN
            : Number(v)
          : v,
    ]),
  );
  // Inactive controls do not influence a calculation or prevent another mode from being used.
  // Raw form values stay untouched, so returning to that mode restores the user's draft.
  const reset = (keys: string[]) => {
    for (const k of keys) d[k] = template[k];
  };
  if (id === "car" && d.financing === "cash") reset(["downPayment", "apr", "term"]);
  if (id === "rent") {
    if (d.incomePeriod !== "hourly") reset(["hours", "weeks"]);
    if (d.proration !== "custom") reset(["customRent"]);
    if (d.proration !== "calendar" && d.proration !== "thirty") reset(["moveDate"]);
  }
  if (id === "electricity" && Array.isArray(d.appliances))
    d.appliances = d.appliances.map((value: unknown) => {
      if (typeof value !== "object" || value === null) return value;
      const a = { ...value } as Record<string, unknown>;
      if (a.mode === "annual") {
        Object.assign(a, { watts: 0, hours: 0, days: 30, daysWeek: 7, schedule: "monthly" });
      } else {
        a.annualKwh = 0;
        if (a.schedule === "weekly") a.days = 30;
        else a.daysWeek = 7;
      }
      return a;
    });
  return d;
}
