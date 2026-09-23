import type { CarInput, RentInput, ElectricityInput, CommuteInput } from "./validation/schemas";
import eiaSnapshot from "../data/eia-residential-electricity-rates.json";
// All monetary and usage inputs below are illustrative examples from the brief, not market averages.
export const carDefault: CarInput = {
  repair: 3000,
  sale: 5000,
  life: 3,
  years: 3,
  purchase: 22000,
  otherRepairs: 500,
  miles: 12000,
  oldMaintenance: 1200,
  oldInsurance: 1500,
  oldMpg: 25,
  gas: 3.5,
  oldResidual: 3000,
  newMaintenance: 600,
  newInsurance: 1900,
  newMpg: 32,
  newResidual: 13000,
  fees: 1800,
  downPayment: 0,
  apr: 6,
  term: 60,
  financing: "cash",
  oldInterest: 0,
  replacementPayment: 0,
};
export const rentDefault: RentInput = {
  income: 72000,
  incomePeriod: "annual",
  hours: 40,
  weeks: 48,
  takeHome: null,
  debt: 0,
  essentials: 0,
  savings: 0,
  utilities: 200,
  insurance: 25,
  parking: 0,
  otherHousing: 0,
  benchmark: 30,
  rent: 1800,
  proration: "full",
  moveDate: "2026-09-16",
  customRent: 900,
  security: 1800,
  lastMonth: 0,
  application: 0,
  admin: 0,
  holding: 0,
  petDeposit: 0,
  petFee: 0,
  petRent: 0,
  parkingDeposit: 0,
  utilitySetup: 0,
  moving: 0,
  insuranceUpfront: 0,
  other: 0,
  credits: 0,
};
export const electricityDefault: ElectricityInput = {
  rate: 18.44,
  rateSource: "bill",
  state: "US",
  appliances: [
    {
      id: "appliance-1",
      name: "Space heater example",
      mode: "watts",
      watts: 1500,
      hours: 5,
      days: 30,
      daysWeek: 7,
      schedule: "monthly",
      annualKwh: 550,
      quantity: 1,
    },
  ],
  alternativeAnnualKwh: null,
};
export const commuteDefault: CommuteInput = {
  distance: 15,
  days: 3,
  weeks: 48,
  mpg: 30,
  gas: 3.5,
  parking: 10,
  tolls: 4,
  wear: 0.1,
  minutes: 35,
  timeValue: 30,
  benefit: 0,
  transitMonthly: null,
  transitMinutes: 45,
  offerRaise: null,
  offerDays: 5,
};
// Guides build their worked examples on the fixtures above, so those must not move. The
// calculators open with the values below: the electricity tool starts from the bundled, dated
// EIA U.S. average instead of the 18.44¢ fixture, and the commute tool puts no value on the
// visitor's time until they enter one.
const eiaUnitedStates = eiaSnapshot.rates.find((r) => r.code === "US")!;
export const toolElectricityDefault: ElectricityInput = {
  ...electricityDefault,
  rate: eiaUnitedStates.value,
  rateSource: "state",
  state: "US",
};
export const toolCommuteDefault: CommuteInput = { ...commuteDefault, timeValue: 0 };
export const defaults = {
  car: carDefault,
  rent: rentDefault,
  electricity: toolElectricityDefault,
  commute: toolCommuteDefault,
};
