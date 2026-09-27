import { z } from "zod";
// Trip gas cost inputs. Kept out of schemas.ts so the other calculators never load them.
export const tripSchema = z
  .object({
    distance: z.number().positive().max(10000),
    tripType: z.enum(["round", "oneWay"]),
    mpg: z.number().positive().min(0.1).max(300),
    // An EIA area id from data/eia-gasoline-weekly.json, or "own" for a typed price.
    priceArea: z.string().min(1).max(20),
    gas: z.number().positive().max(100),
    people: z.number().int().min(1).max(15),
    split: z.enum(["everyone", "passengers"]),
    tolls: z.number().min(0).max(100000),
  })
  .refine((d) => d.split === "everyone" || d.people >= 2, {
    path: ["people"],
    message: "When only passengers pay, count at least 2 people: the driver and one passenger.",
  });
export type TripInput = z.infer<typeof tripSchema>;
