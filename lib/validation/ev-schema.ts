import { z } from "zod";
import electricity from "../../data/eia-residential-electricity-rates.json";
// EV charging cost inputs. Kept out of schemas.ts so the other calculators never load them.
const places = electricity.rates.map((r) => r.code) as [string, ...string[]];
export const evSchema = z
  .object({
    /** A state code, or "US". Sets both prices unless the visitor types their own. */
    state: z.enum(places),
    rateSource: z.enum(["eia", "own"]),
    /** Cents per kWh at home. */
    rate: z.number().min(0).max(200),
    /** Miles a month. */
    miles: z.number().positive().max(20000),
    /** kWh per 100 miles, as on the EPA label. */
    kwh100: z.number(),
    gasSource: z.enum(["eia", "own"]),
    gas: z.number().positive().max(100),
    mpg: z.number().positive().min(0.1).max(300),
    /** EPA range on a full charge, in miles. */
    range: z.number().positive().max(2000),
    /** Percent of miles charged away from home. */
    awayShare: z.number().min(0).max(100),
    /** Dollars per kWh away from home. */
    awayRate: z.number().min(0).nullable(),
  })
  .refine((d) => !(d.rate > 0 && d.rate < 1), {
    path: ["rate"],
    message: "This is in cents. For $0.19 per kWh, type 19.",
  })
  .refine((d) => d.kwh100 >= 10, {
    path: ["kwh100"],
    message: "Enter 10 or more. If you know miles per kWh, divide 100 by it.",
  })
  .refine((d) => d.kwh100 <= 90, {
    path: ["kwh100"],
    message: "Enter 90 or less. If your number is MPGe, divide 3,370 by it.",
  })
  .refine((d) => d.awayShare === 0 || d.awayRate !== null, {
    path: ["awayRate"],
    message: "Enter the price per kWh, or 0 if it’s free.",
  })
  .refine((d) => d.awayRate === null || d.awayRate <= 5, {
    path: ["awayRate"],
    message: "This is in dollars. For 48 cents per kWh, type 0.48.",
  });
export type EvInput = z.infer<typeof evSchema>;
