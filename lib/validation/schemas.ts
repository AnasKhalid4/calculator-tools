import { z } from "zod";
const amount = z.number().min(0).max(1_000_000_000);
const positive = amount.positive();
export const carSchema = z
  .object({
    repair: amount,
    sale: amount,
    life: z.number().min(1).max(30),
    years: z.number().int().min(1).max(10),
    purchase: amount,
    otherRepairs: amount,
    miles: amount.max(200000),
    oldMaintenance: amount,
    oldInsurance: amount,
    oldMpg: positive.min(0.1).max(300),
    gas: amount.max(100),
    oldResidual: amount,
    newMaintenance: amount,
    newInsurance: amount,
    newMpg: positive.min(0.1).max(300),
    newResidual: amount,
    fees: amount,
    downPayment: amount,
    apr: amount.max(100),
    term: z.number().int().min(1).max(120),
    financing: z.enum(["cash", "loan"]),
    oldInterest: amount,
    replacementPayment: amount,
  })
  .refine((d) => d.financing === "cash" || d.downPayment + d.sale <= d.purchase + d.fees, {
    path: ["downPayment"],
    message: "Down payment plus trade-in cannot exceed the purchase price and fees.",
  });
export const rentSchema = z
  .object({
    income: amount,
    incomePeriod: z.enum(["annual", "monthly", "hourly"]),
    hours: amount.max(168),
    weeks: amount.max(52),
    takeHome: amount.nullable(),
    debt: amount,
    essentials: amount,
    savings: amount,
    utilities: amount,
    insurance: amount,
    parking: amount,
    otherHousing: amount,
    benchmark: z.number().min(1).max(100),
    rent: positive.min(0.01),
    proration: z.enum(["full", "calendar", "thirty", "custom"]),
    moveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    customRent: amount,
    security: amount,
    lastMonth: amount,
    application: amount,
    admin: amount,
    holding: amount,
    petDeposit: amount,
    petFee: amount,
    petRent: amount,
    parkingDeposit: amount,
    utilitySetup: amount,
    moving: amount,
    insuranceUpfront: amount,
    other: amount,
    credits: amount,
  })
  .superRefine((d, c) => {
    if (d.proration === "calendar" || d.proration === "thirty") {
      const dt = new Date(d.moveDate + "T12:00:00Z");
      if (!Number.isFinite(dt.getTime()) || dt.toISOString().slice(0, 10) !== d.moveDate)
        c.addIssue({ code: "custom", path: ["moveDate"], message: "Enter a valid move-in date." });
    }
  });
export const applianceSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().trim().min(1).max(80),
  mode: z.enum(["watts", "annual"]),
  watts: amount.max(100000),
  hours: amount.max(24),
  days: amount.max(31),
  daysWeek: amount.max(7),
  schedule: z.enum(["monthly", "weekly"]),
  annualKwh: amount,
  quantity: z.number().int().min(1).max(1000),
});
export const electricitySchema = z.object({
  rate: amount.max(1000),
  rateSource: z.enum(["bill", "state"]),
  state: z.string().min(2).max(3),
  appliances: z.array(applianceSchema).min(1).max(20),
  alternativeAnnualKwh: amount.nullable(),
});
export const commuteSchema = z.object({
  distance: amount.max(1000),
  days: z.number().int().min(0).max(5),
  weeks: amount.max(52),
  mpg: positive.min(0.1).max(300),
  gas: amount.max(100),
  parking: amount,
  tolls: amount,
  wear: amount.max(10),
  minutes: amount.max(720),
  timeValue: amount.max(10000),
  benefit: amount,
  transitMonthly: amount.nullable(),
  transitMinutes: amount,
  offerRaise: amount.nullable(),
  offerDays: z.number().int().min(0).max(5),
});
export type CarInput = z.infer<typeof carSchema>;
export type RentInput = z.infer<typeof rentSchema>;
export type ElectricityInput = z.infer<typeof electricitySchema>;
export type ApplianceInput = z.infer<typeof applianceSchema>;
export type CommuteInput = z.infer<typeof commuteSchema>;
export const schemas = {
  car: carSchema,
  rent: rentSchema,
  electricity: electricitySchema,
  commute: commuteSchema,
};
