import type Decimal from "decimal.js";
import { D } from "./shared";
// The one hourly-to-yearly pay formula every tool uses: rate × (hours a week × paid weeks a year).
// The rent tool divides it by 12 for monthly income; the salary ↔ hourly tool builds on it, so the
// same wage, hours and weeks give the same dollars on both.
export function annualFromHourly(rate: Decimal.Value, hours: Decimal.Value, weeks: Decimal.Value) {
  return new D(rate).mul(new D(hours).mul(weeks));
}
