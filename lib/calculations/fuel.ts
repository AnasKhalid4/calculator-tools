import type Decimal from "decimal.js";
import { D } from "./shared";
// The one fuel formula every tool uses: miles ÷ miles per gallon × price per gallon.
// Commute, car and trip results all come from here, so the same inputs give the same dollars.
export function fuelCost(miles: Decimal.Value, mpg: Decimal.Value, pricePerGallon: Decimal.Value) {
  return new D(miles).div(mpg).mul(pricePerGallon);
}
