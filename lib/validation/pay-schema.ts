import { z } from "zod";
// Salary ↔ hourly inputs. Kept out of schemas.ts so the other calculators never load them.
export const payPeriods = ["hour", "week", "biweek", "semimonth", "month", "year"] as const;
export const paySchema = z
  .object({
    amount: z.number().positive().max(10000000),
    period: z.enum(payPeriods),
    hours: z.number().positive().max(168),
    weeks: z.number().positive().max(52),
    // Federal overtime: time and a half for hours over 40 in a workweek. Applies to hourly pay.
    overtime: z.enum(["none", "federal"]),
    weeksOff: z.number().min(0).max(52),
    unpaidHours: z.number().min(0).max(168),
  })
  .refine((d) => d.weeksOff < d.weeks, {
    path: ["weeksOff"],
    message: "Enter fewer paid weeks off than paid weeks a year.",
  })
  .refine((d) => d.hours + d.unpaidHours <= 168, {
    path: ["unpaidHours"],
    message: "Paid and unpaid hours together can’t be more than 168, the hours in a week.",
  });
export type PayInput = z.infer<typeof paySchema>;
export type PayPeriod = PayInput["period"];
