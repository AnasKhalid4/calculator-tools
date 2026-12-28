import { z } from "zod";
import irs from "../../data/irs-mileage-rates.json";
// Mileage reimbursement inputs. Kept out of schemas.ts so the other calculators never load them.
const periodIds = irs.periods.map((p) => p.id) as [string, ...string[]];
const notDollars = (n: number) => !(n > 0 && n < 1);
export const mileageSchema = z
  .object({
    miles: z.number().positive().max(200000),
    /** Date range the miles were driven in: an id from data/irs-mileage-rates.json. */
    period: z.enum(periodIds),
    rateSource: z.enum(["irs", "own"]),
    /** Cents a mile. Follows the IRS rate for the date range unless rateSource is "own". */
    rate: z.number().min(0).max(500),
    mpg: z.number().positive().min(0.1).max(300),
    gas: z.number().positive().max(100),
    /** Cents a mile for maintenance, repairs and tires. */
    upkeep: z.number().min(0).max(500),
    tolls: z.number().min(0).max(100000),
    tollsPaid: z.enum(["yes", "no"]),
    miles2: z.number().min(0).max(200000),
    period2: z.enum(periodIds),
  })
  .refine((d) => notDollars(d.rate), {
    path: ["rate"],
    message: "This is in cents. For $0.76 a mile, type 76.",
  })
  .refine((d) => notDollars(d.upkeep), {
    path: ["upkeep"],
    message: "This is in cents. For $0.12 a mile, type 12.",
  })
  .refine((d) => d.miles2 === 0 || d.period2 !== d.period, {
    path: ["miles2"],
    message: "Pick different dates for these miles, or add them to your work miles above.",
  });
export type MileageInput = z.infer<typeof mileageSchema>;
