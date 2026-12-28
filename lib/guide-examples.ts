import { rentDefault, commuteDefault } from "./defaults";
import { calculateRent } from "./calculations/rent";
import { calculateCommute } from "./calculations/commute";
import { weekend } from "./gas-money-guide";
import { i80 } from "./drive-or-fly-guide";
import { guideGas } from "./trip-guide-data";
import { salary } from "./pay-guide-data";
import {
  offerKept,
  offerLeft,
  offerMiles,
  offerMinutes,
  offerPerHour,
  offerRaise,
  offerRoute,
} from "./commute-raise-guide";
import { savedOn } from "./commuter-benefit-guide";

// The one worked example a guide can show inline (`exampleId` plus a section with `example`).
// Inputs are illustrative, not averages; results come from the calculators' own engines.
export type GuideExampleId =
  | "rent"
  | "commuter-benefit"
  | "commute-raise"
  | "trip-gas-money"
  | "trip-cross-country"
  | "pay-60k";

export const rentGuideInput = {
  ...rentDefault,
  proration: "calendar" as const,
  moveDate: "2026-09-16",
  petRent: 100,
};
export const commuterBenefitGuideInput = { ...commuteDefault, transitMonthly: 200 };
export const sixtyReal = salary(60000, { hours: 45, weeksOff: 3, unpaidHours: 5 });

const currency = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const count = (n: number, digits = 0) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(n);
const gallonPrice = `$${guideGas.us.toFixed(3)} a gallon`;

export function guideExample(id: GuideExampleId): {
  caption: string;
  rows: [string, string][];
  notes: string[];
} {
  switch (id) {
    case "pay-60k":
      return {
        caption: "$60,000 a year, 45 hours a week, 3 paid weeks off, a 5-hour weekly commute",
        rows: [
          ["Per paid hour: $60,000 ÷ (45 × 52)", currency(sixtyReal.perPaidHour)],
          ["Hours you give the job: (45 + 5) × 49 weeks", `${count(sixtyReal.workedHours)} hours`],
          ["Per hour of work and commute: $60,000 ÷ 2,450", currency(sixtyReal.perWorkedHour)],
        ],
        notes: ["Before tax. The hours, time off and commute are examples."],
      };
    case "trip-gas-money":
      return {
        caption: `120 miles each way, 30 MPG, ${gallonPrice}`,
        rows: [
          ["Miles driven", `${count(weekend.miles)} miles`],
          ["Gallons", `${count(weekend.gallons, 1)} gallons`],
          ["Gas for the car", currency(weekend.fuel)],
          ["Each of 3 people, driver included", currency(weekend.shares[2].everyone!)],
          ["Each of 2 passengers, driver free", currency(weekend.shares[2].passengers!)],
        ],
        notes: [`Gas price: EIA’s U.S. average for the week of ${guideGas.week}.`],
      };
    case "trip-cross-country":
      return {
        caption: `I-80 end to end: 2,891.59 miles one way, 25 MPG, ${gallonPrice}`,
        rows: [
          ["Gallons", `${count(i80.gallons, 1)} gallons`],
          ["Gas for the car", currency(i80.fuel)],
          ["Each of 2 people", currency(i80.shares[1].everyone!)],
        ],
        notes: ["Gas only. Hotels, food, tolls and upkeep come on top."],
      };
    case "commute-raise":
      return {
        caption: `A ${currency(offerRaise).replace(".00", "")} raise with ${offerMiles} more miles and ${offerMinutes} more minutes each way`,
        rows: [
          ["Raise after 22% federal and 7.65% payroll tax", currency(offerKept)],
          ["Extra gas and upkeep in a year", currency(offerRoute.direct)],
          ["What’s left", currency(offerLeft)],
          ["Extra hours on the road", `${count(offerRoute.hours)} hours`],
          ["What the raise pays per extra hour", currency(offerPerHour)],
        ],
        notes: [
          "Five days a week for 48 weeks. State income tax, parking and tolls aren’t included.",
        ],
      };
    case "commuter-benefit": {
      const fares = calculateCommute(commuterBenefitGuideInput).transit!.annual;
      const saved = savedOn(fares, 22);
      return {
        caption: "A $200 monthly pass for a year, set aside before tax in the 22% bracket",
        rows: [
          ["Fares for the year: $200 × 12", currency(fares)],
          ["Tax you don’t pay: 29.65%", currency(saved)],
          ["What the pass really costs you", currency(fares - saved)],
        ],
        notes: ["Federal income tax and payroll tax only. Any plan fee would reduce the saving."],
      };
    }
    case "rent": {
      const r = calculateRent(rentGuideInput);
      return {
        caption: "Moving in on September 16: $1,800 rent, a $1,800 deposit and $100 pet rent",
        rows: [
          ["Rent for 15 of 30 days: $1,800 ÷ 30 × 15", currency(r.due.amount)],
          ["Security deposit", currency(r.deposits)],
          ["First month’s pet rent", currency(rentGuideInput.petRent)],
          ["Cash needed before the keys", currency(r.moveIn)],
        ],
        notes: [
          "Moving-in day counts as a day you pay for. Movers, utilities and other fees would come on top.",
        ],
      };
    }
  }
}
