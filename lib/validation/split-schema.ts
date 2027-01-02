import { z } from "zod";
import { D } from "../calculations/shared";

export const people = ["A", "B", "C", "D", "E", "F"];
const quantity = z
  .number()
  .min(0)
  .max(1000000)
  .refine((n) => new D(n).decimalPlaces() <= 2, "Use at most two decimal places.");
const personFields: Record<string, typeof quantity | ReturnType<typeof quantity.nullable>> = {};
for (const id of people) {
  personFields["area" + id] = quantity.nullable();
  personFields["income" + id] = quantity.nullable();
  personFields["extra" + id] = quantity;
}
export const splitSchema = z.object({
  ...personFields,
  count: z.number().int().min(2).max(people.length),
  rent: quantity.min(0.01),
  utilities: quantity,
});
export type SplitInput = Record<string, number | null> & {
  rent: number;
  utilities: number;
  count: number;
};
