import { calculateSplit } from "./calculations/split";
import { splitDefault } from "./split-tool";
import type { ToolId } from "./catalog";
import { calculateCar } from "./calculations/car";
import { calculateCommute } from "./calculations/commute";
import { calculateRent } from "./calculations/rent";
import { calculateAppliance } from "./calculations/electricity";
import { carDefault, commuteDefault, defaults, rentDefault } from "./defaults";
import { eiaPeriodLabel } from "./eia-period";
import { money, number } from "./results";
import { wholeCents } from "./format";
import { calculateTrip } from "./calculations/trip";
import { tripToolDefault, usGas, gasWeek, perGallon } from "./trip-tool";
import { calculatePay } from "./calculations/salary";
import { payToolDefault } from "./salary-tool";
import { calculateMileage } from "./calculations/mileage";
import { irsLatest, irsPeriods, mileageToolDefault, perMile, periodName } from "./mileage-tool";
import { calculateEv, kwh100FromMpge } from "./calculations/ev";
import {
  cheapestHome,
  dearestHome,
  evToolDefault,
  gasFor,
  homePrices,
  usHomePrice,
} from "./ev-tool";

// Answers to the questions Google showed under "People also ask" on 23 Sep 2026. Every amount
// is computed from the calculators and this page's own example inputs, never typed.
const rent70k = calculateRent({ ...rentDefault, income: 70000 });
const rent100k = calculateRent({ ...rentDefault, income: 100000 });
const exampleHousing = calculateRent(rentDefault).housing;
// One apartment's full move-in bill, shown in the rent calculator's cost examples.
export const moveInExample = {
  ...rentDefault,
  proration: "custom" as const,
  customRent: 900,
  lastMonth: 1800,
  application: 50,
  admin: 200,
  petDeposit: 300,
  utilitySetup: 150,
  moving: 500,
};
export const moveInCash = calculateRent(moveInExample).moveIn;
export const salaryFor1500Rent = ((1500 + exampleHousing) * 12 * 100) / rentDefault.benchmark;
const hourly = (weeks: number) =>
  calculateRent({ ...rentDefault, income: 20, incomePeriod: "hourly", hours: 40, weeks });
const hourly52 = hourly(52),
  hourly48 = hourly(48);
const commuteExample = calculateCommute(commuteDefault);
const carExample = calculateCar(carDefault);
const openingRate = defaults.electricity.rate;
const heater = { ...defaults.electricity.appliances[0], watts: 1500, hours: 5, days: 30 };
// One hour on one day a month: its monthly cost is the cost of a single operating hour.
const heaterHour = calculateAppliance({ ...heater, hours: 1, days: 1 }, openingRate);
const heaterMonth = calculateAppliance(heater, openingRate);

// Trip answers use the calculator's own opening price: EIA's latest weekly U.S. average.
const tripAt = (distance: number, mpg: number, people = 1) =>
  calculateTrip({ ...tripToolDefault, distance, mpg, people, tripType: "oneWay" });
const trip500 = tripAt(500, 30),
  trip1000 = [25, 30, 35].map((mpg) => ({ mpg, r: tripAt(1000, mpg) })),
  twoHours = tripAt(120, 30, 2);
const usPrice = `EIA’s U.S. average of ${perGallon(usGas.value)} a gallon for the week of ${gasWeek}`;

// Salary ↔ hourly answers, all from the salary engine (People also ask, 27 Sep 2026).
const payAt = (amount: number, over: Partial<typeof payToolDefault> = {}) =>
  calculatePay({ ...payToolDefault, amount, period: "year", ...over });
const hourlyAt = (over: Partial<typeof payToolDefault> = {}) =>
  calculatePay({ ...payToolDefault, ...over });
export const payFaq = {
  s50: payAt(50000),
  s50at45: payAt(50000, { hours: 45 }),
  s40: payAt(40000),
  s40at45: payAt(40000, { hours: 45 }),
  s60: payAt(60000),
  s60at45: payAt(60000, { hours: 45 }),
  s70: payAt(70000),
  h20: hourlyAt(),
  h20at50weeks: hourlyAt({ weeks: 50 }),
  h20at32: hourlyAt({ hours: 32 }),
  h20ot45: hourlyAt({ hours: 45, overtime: "federal" }),
};

// Mileage answers, all from the mileage engine and data/irs-mileage-rates.json.
const workMiles = calculateMileage(mileageToolDefault);
const irsYear = irsLatest.from.slice(0, 4);
/** The IRS changed its rate in the middle of some years, so a year can have two. */
const irsThisYear = irsPeriods.filter((p) => p.from.startsWith(irsYear));
const perDates = (pick: (p: (typeof irsPeriods)[number]) => number) =>
  irsThisYear.length === 1
    ? perMile(pick(irsLatest))
    : irsThisYear.map((p) => `${perMile(pick(p))} from ${periodName(p.id)}`).join(" and ");

// EV answers: the opening example, priced in the cheapest and dearest places and in all 51.
const evAt = (code: string) =>
  calculateEv({
    ...evToolDefault,
    state: code,
    rate: homePrices.find((r) => r.code === code)!.value,
    gas: gasFor(code).value,
  });
const evUs = evAt("US");
/** Places where charging costs more than gas for the opening example's two cars. */
export const evCostsMore = homePrices.filter(
  (r) => r.code !== "US" && evAt(r.code).month.saved < 0,
);
const listed = (names: string[]) =>
  names.length < 2 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names.at(-1);
/** The first words of the EV answer, true however many places there are. */
function evBeatsGas(places: string[]) {
  if (places.length === 0) return "Yes, at average prices in every state.";
  if (places.length <= 6) return `Yes, at average prices in every state except ${listed(places)}.`;
  if (places.length <= 25)
    return `Yes, at average prices in most states. It costs more in ${listed(places)}.`;
  return `No, not at today’s average prices. It costs more than gas in ${places.length} of 51 places.`;
}

// These phrases describe supported tasks; search volume and ranking difficulty are unverified.
const pair = calculateSplit(splitDefault);
const thirds = calculateSplit({ ...splitDefault, count: 3, rent: 1000, extraA: 0, utilities: 0 });
export const searchContent: Record<
  ToolId,
  {
    title: string;
    heading: string;
    description: string;
    intro: string;
    steps: string[];
    costOverTime?: { heading: string; paragraphs: string[]; note: string };
    faq: { q: string; a: string }[];
  }
> = {
  car: {
    title: "Car Repair Cost Calculator | Repair or Replace?",
    heading: "Car repair cost calculator: is the repair worth it?",
    description:
      "Turn a repair quote into the total cost of keeping your car, then compare it with buying another over the same years, including fuel, insurance and resale.",
    intro:
      "Enter your repair quote to compare the full cost of keeping your car with buying another.",
    steps: [
      "Enter the repair quote, what your car would sell for today, how long it should last once it’s repaired, and the price of the replacement.",
      "Choose how many years to compare. Under “Running costs and resale values”, check gas, insurance, maintenance and what each car will be worth at the end.",
      "Compare the two totals. Then try a higher repair bill or a lower resale value, and save both scenarios to see whether the answer changes.",
    ],
    costOverTime: {
      heading: "What will this repair cost you over the next few years?",
      paragraphs: [
        "The quote is only the first cost. Add the repairs you already expect and the fuel, maintenance and insurance for the years ahead, then subtract what the car will still be worth at the end.",
        "The calculator shows that total for the years you choose. It also splits it into a yearly and a monthly figure you can hold against a car payment.",
      ],
      note: "These are the example numbers this page opens with, not average repair prices. Type your own quote and running costs above.",
    },
    faq: [
      {
        q: "Is my car worth fixing?",
        a: "It’s worth fixing when the repair, plus the cost of running the car for the years it has left, comes to less than replacing it over the same years. Enter your quote above to compare the two. Only a mechanic can say whether the car is safe to keep driving.",
      },
      {
        q: "Is it cheaper to fix or replace a car?",
        a: `In this page’s example, ${carExample.difference > 0 ? "fixing" : "replacing"} is cheaper by ${money(Math.abs(carExample.difference), 2)} over ${carDefault.years} years. Keeping the car with a ${money(carDefault.repair)} repair costs ${money(carExample.keep, 2)}, and replacing it with a ${money(carDefault.purchase)} car costs ${money(carExample.replace, 2)}. A shorter period, a cheaper replacement or a different resale value can reverse that, so enter your own numbers.`,
      },
      {
        q: "Is it worth repairing a car with high mileage?",
        a: "Mileage alone can’t tell you. What matters is how many more years the car will last once it’s repaired, and what else is likely to need work. Ask your mechanic both, enter the answers, and compare with a realistic replacement over the same years.",
      },
      {
        q: "Can I compare repairing my car with buying a used car?",
        a: "Yes. Enter the used car’s price, taxes and fees, insurance, maintenance, MPG and what you expect it to be worth at the end. The replacement doesn’t have to be new.",
      },
      {
        q: "Is this a car repair cost estimator?",
        a: "No. It doesn’t price repairs, because it holds no labor rates or parts prices. It takes a quote you already have and shows what keeping the car would cost over the years, next to replacing it. Get the quote in writing first.",
      },
    ],
  },
  rent: {
    title: "Apartment Move-In Cost & Rent Affordability Calculator",
    heading: "Apartment move-in cost & rent affordability calculator",
    description:
      "Add rent, deposits, fees and moving costs to estimate your apartment move-in cash. Check monthly affordability with utilities, debt and take-home pay.",
    intro: "See the cash you need before you get the keys, and how much rent fits your income.",
    steps: [
      "Enter your pay before tax and the monthly rent, plus the utilities, insurance and parking you’d pay yourself.",
      "Add your take-home pay, debts, other bills and savings to see what’s left each month.",
      "List what you owe before you get the keys: deposits, fees, moving costs and the first rent, full or prorated. Take off any credits that apply before you move in.",
    ],
    faq: [
      {
        q: "How much rent can you afford making $70,000 a year?",
        a: `About ${money(rent70k.rentBenchmark)} a month, if rent, utilities and renters insurance together stay at 30% of your pay before tax. 30% of $70,000 is ${money(rent70k.benchmark)} a month, and this page’s example ${money(rentDefault.utilities)} of utilities and ${money(rentDefault.insurance)} of renters insurance come out of that. On $100,000 a year it’s ${money(rent100k.rentBenchmark)}. Taxes and debts can make that too much for you; enter them to check.`,
      },
      {
        q: "What salary do I need to afford $1,500 rent?",
        a: `${money(salaryFor1500Rent)} a year before tax, if rent, utilities and renters insurance together stay at 30% of your pay: ($1,500 + ${money(exampleHousing)}) × 12 ÷ 30%. With lower utilities you’d need less. This is a budget comparison, not a landlord’s income rule.`,
      },
      {
        q: "Can I afford $1,000 rent making $20 an hour?",
        a: `${hourly52.rentBenchmark < 1000 && hourly48.rentBenchmark < 1000 ? "Not within 30% of your pay, even at full-time hours." : "It depends on your hours and paid weeks."} At 40 hours a week for 52 paid weeks, you earn ${money(hourly52.gross, 2)} a month before tax. 30% of that is ${money(hourly52.benchmark)}, which leaves ${money(hourly52.rentBenchmark)} for rent after this page’s example ${money(exampleHousing)} of utilities and insurance. With 48 paid weeks it leaves ${money(hourly48.rentBenchmark)}. It can still work if your take-home pay covers your other bills, which the calculator checks separately.`,
      },
      {
        q: "What is the 30% rent rule?",
        a: "It says to keep housing costs at or under 30% of your pay before tax. Here that means rent plus utilities, renters insurance and other housing costs, and you can change the percentage. HUD calls housing costs of 30 to 50 percent of income a moderate burden and more than 50 percent a severe one (HUD USER, checked September 23, 2026). It isn’t a law or a landlord’s approval rule.",
      },
      {
        q: "How much money do I need to move into an apartment?",
        a: `In the example above, a ${money(moveInExample.rent)} apartment takes ${money(moveInCash)} before you get the keys: ${money(moveInExample.customRent)} of prorated rent, two deposits, last month’s rent, fees, utility setup and moving. Add up what your own lease asks for before move-in, then take off any credits. Charges differ by landlord and state, so use the lease and the written fee list.`,
      },
      {
        q: "Does this calculator use the 3-times-rent income rule?",
        a: "No. It compares your housing costs with your pay before tax, and separately checks what’s left of your take-home pay. Asking for three times the rent is a landlord’s own screening policy, and this calculator doesn’t predict approval.",
      },
      {
        q: "Can I calculate prorated rent for a mid-month move?",
        a: "Yes. Under “Rent due at move-in”, choose calendar-day or 30-day proration and enter your move-in date. Both count the move-in day. If your lease gives its own amount, choose “Enter a custom amount”.",
      },
    ],
  },
  electricity: {
    title: "Appliance Electricity Cost Calculator | U.S. Rates",
    heading: "Appliance electricity cost calculator",
    description:
      "Calculate appliance running costs from watts and hours or annual EnergyGuide kWh. Use your bill rate or dated U.S. state averages to compare monthly costs.",
    intro:
      "See what an appliance costs to run each month and year, at your own rate or your state’s average.",
    steps: [
      "Choose your state’s average price, or type the price per kWh from your bill.",
      "For a heater or a light, enter watts and hours. For a refrigerator, or anything else that switches itself on and off, use the yearly kWh on its EnergyGuide label.",
      "Add more appliances to compare them. To see what a more efficient model would save, enter its yearly kWh as the alternative.",
    ],
    faq: [
      {
        q: "How much does a 1,500-watt space heater cost to run?",
        a: `About ${wholeCents(heaterHour.monthlyCost)} cents an hour at EIA’s U.S. average of ${openingRate}¢ per kWh for ${eiaPeriodLabel}: 1.5 kWh × $${(openingRate / 100).toFixed(4)} = ${money(heaterHour.monthlyCost, 4)}. Five hours a day for 30 days uses ${number(heaterMonth.monthlyKwh)} kWh and costs ${money(heaterMonth.monthlyCost, 2)}. Your own price, the thermostat and your hours change that.`,
      },
      {
        q: "How do you calculate electricity cost?",
        a: `Multiply the kWh used by your price per kWh. For a device rated in watts, kWh = watts ÷ 1,000 × hours. A 100-watt device left on for 10 hours uses 1 kWh, which costs about ${number(openingRate, 0)} cents at the U.S. average of ${openingRate}¢.`,
      },
      {
        q: "Does this work as a space heater cost calculator or a dryer energy cost calculator?",
        a: "Yes, for both. For a heater, enter its watts and the hours the element is actually on, which are fewer than the hours it’s switched on if it has a thermostat. For an electric dryer, use the yearly kWh ENERGY STAR lists for a certified model or your own meter reading, because dryers carry no EnergyGuide label. For a gas dryer, this prices only the electricity, not the gas.",
      },
      {
        q: "Are the state electricity rates my exact utility price?",
        a: "No. They’re EIA’s average prices for homes in each state, for the month shown, with fixed charges spread over every kWh sold. The price per kWh on your own bill, without the fixed monthly charge, gives a better answer for one appliance.",
      },
    ],
  },
  commute: {
    title: "Commute Cost Calculator | Office Days & Take-Home Pay",
    heading: "Commute cost calculator",
    description:
      "Calculate gas, parking, tolls, vehicle wear and commute time. Compare office-day schedules and see how much of a take-home raise remains on the same route.",
    intro:
      "Add up gas, parking, tolls and wear for the days you go to the office. Travel time is shown separately.",
    steps: [
      "Enter the miles one way, your office days each week, your car’s MPG and the gas price. Add parking and tolls for each day.",
      "Under “Weeks, time and wear”, add your travel minutes, wear per mile and anything your employer pays back.",
      "Compare one to five days a week in the table. Open the last section to compare a transit pass or a job offer.",
    ],
    faq: [
      {
        q: "How do I calculate my monthly commute cost?",
        a: `Add up a year of gas, parking, tolls and wear, then divide by 12. In this page’s example that’s ${money(commuteExample.monthly, 2)} a month. Driving ${commuteDefault.distance} miles each way, ${commuteDefault.days} days a week for ${commuteDefault.weeks} weeks is ${number(commuteExample.miles)} miles a year. At ${commuteDefault.mpg} MPG and ${money(commuteDefault.gas, 2)} a gallon, gas is ${money(commuteExample.fuel, 2)}. With ${money(commuteDefault.parking)} of parking and ${money(commuteDefault.tolls)} of tolls a day, and ${money(commuteDefault.wear, 2)} a mile for wear, the year costs ${money(commuteExample.direct, 2)}.`,
      },
      {
        q: "How much does a hybrid work schedule save on commuting?",
        a: `In this page’s example, going in ${commuteDefault.days} days a week instead of five saves ${money(commuteExample.cashSaved)} a year and ${number(commuteExample.hoursSaved, 0)} hours of travel. The saving grows with distance, parking and tolls. Enter your route to see one to five days side by side.`,
      },
      {
        q: "Can I estimate the cost of a return-to-office requirement?",
        a: "Yes. Enter your route, and the schedule table shows what one to five office days a week would cost. For a job offer, open the comparison section and add the raise in take-home pay and the new office days. If the workplace moves too, save a second scenario with the new distance.",
      },
      {
        q: "Should commute distance be one way or round trip?",
        a: "One way. The calculator doubles the miles and the minutes for each office day. Enter parking and tolls for the whole day; they aren’t doubled.",
      },
    ],
  },
  trip: {
    title: "Gas Calculator for Trips | Split the Cost Per Person",
    heading: "Gas calculator for trips: cost and each person’s share",
    description:
      "Type the miles, your MPG and who’s riding. A 500-mile drive at 30 MPG burns 16.7 gallons; price it at EIA’s weekly gas average and split it per person.",
    intro:
      "Find out what the gas will cost, at EIA’s latest average price or your own, and what each person owes.",
    steps: [
      "Enter the one-way miles from your map app, choose round trip or one way, and enter your car’s MPG.",
      "Keep EIA’s weekly U.S. average, pick your region (or your state or city if EIA reports it), or type the price you expect to pay.",
      "Enter how many people are in the car and whether the driver pays a share. Add tolls and parking if you want them split too.",
    ],
    faq: [
      {
        q: "How do I calculate the gas cost for a trip?",
        a: `Divide the miles by your car’s MPG to get gallons, then multiply by the price per gallon. For example, 500 miles ÷ 30 MPG = ${number(trip500.gallons, 2)} gallons. At ${usPrice}, that’s ${money(trip500.fuel, 2)}. The calculator does the same math and shows each step.`,
      },
      {
        q: "How much will gas cost for a 1,000-mile trip?",
        a: `${money(trip1000[1].r.fuel, 2)} in a car that gets 30 MPG, at ${usPrice}. At 25 MPG it’s ${money(trip1000[0].r.fuel, 2)}, and at 35 MPG it’s ${money(trip1000[2].r.fuel, 2)}. Your MPG and the prices along your route change the answer.`,
      },
      {
        q: "How far will $20 of gas get me?",
        a: `About ${number(tripAt(100, 30).milesPer20, 0)} miles in a car that gets 30 MPG. At ${usPrice}, $20 buys ${number(20 / usGas.value, 2)} gallons. That’s about ${number(tripAt(100, 25).milesPer20, 0)} miles at 25 MPG and ${number(tripAt(100, 40).milesPer20, 0)} miles at 40 MPG.`,
      },
      {
        q: "How much gas money should I give for a 2-hour drive?",
        a: `About ${money(twoHours.perPerson, 2)} if you and the driver split it, or ${money(twoHours.fuel, 2)} if you pay for all the gas. That’s for 120 miles, or two hours at an average of 60 mph, in a car that gets 30 MPG. It burns 4 gallons, priced at ${usPrice}. Your map app shows the real miles.`,
      },
      {
        q: "Should I enter one-way or round-trip miles?",
        a: "One way. Choose Round trip and the calculator doubles them. For a trip with several stops, add up all the legs and choose One way.",
      },
    ],
  },
  salary: {
    title: "Salary to Hourly Calculator | Convert Pay Both Ways",
    heading: "Salary to hourly calculator: convert your pay both ways",
    description: `Convert a salary to an hourly wage or an hourly wage to a salary. $60,000 a year is ${money(payFaq.s60.perPaidHour, 2)} an hour at 40 hours a week, ${money(payFaq.s60at45.perPaidHour, 2)} at 45. Add overtime and paid time off.`,
    intro:
      "Turn an hourly wage, a paycheck or a yearly salary into every other pay unit, before tax.",
    steps: [
      "Enter your pay before tax and how it’s quoted: per hour, per week, every two weeks, twice a month, per month or per year.",
      "Enter the hours you work in a typical week and the weeks a year you’re paid. For hourly pay, choose whether you’re paid time and a half over 40 hours.",
      "Optional: add paid weeks off and unpaid hours to see what you earn per hour you actually work.",
    ],
    faq: [
      {
        q: "How do I calculate my hourly rate from my salary?",
        a: `Divide the yearly salary by the hours you’re paid for in a year: hours a week × paid weeks. At 40 hours for 52 weeks that’s 2,080 hours, so $50,000 a year is ${money(payFaq.s50.perPaidHour, 2)} an hour. If you actually work 45 hours a week, the same salary pays ${money(payFaq.s50at45.perPaidHour, 2)} for each hour.`,
      },
      {
        q: "What is a $40,000 salary per hour?",
        a: `${money(payFaq.s40.perPaidHour, 2)} an hour at 40 hours a week for 52 weeks (2,080 hours), before tax. At 45 hours a week it’s ${money(payFaq.s40at45.perPaidHour, 2)}. Paid every two weeks, $40,000 is ${money(payFaq.s40.biweekly, 2)} a paycheck before deductions.`,
      },
      {
        q: "What is $70,000 a year hourly?",
        a: `${money(payFaq.s70.perPaidHour, 2)} an hour on a 2,080-hour year, before tax. That’s ${money(payFaq.s70.monthly, 2)} a month and ${money(payFaq.s70.biweekly, 2)} every two weeks.`,
      },
      {
        q: "How much is $20 an hour a year?",
        a: `${money(payFaq.h20.annual, 2)} before tax at 40 hours a week for 52 paid weeks. With two unpaid weeks (50 paid) it’s ${money(payFaq.h20at50weeks.annual, 2)}; at 32 hours a week for 52 weeks it’s ${money(payFaq.h20at32.annual, 2)}.`,
      },
      {
        q: "How much is time and a half for $20 an hour?",
        a: `$30 an hour for each overtime hour. A 45-hour week at $20 an hour with federal overtime pays ${money(payFaq.h20ot45.straightWeek!, 2)} for the 45 hours at the regular rate, plus half the rate again for the 5 hours over 40 (${money(payFaq.h20ot45.perPaidWeek - payFaq.h20ot45.straightWeek!, 2)}), or ${money(payFaq.h20ot45.perPaidWeek, 2)} for the week: ${money(payFaq.h20ot45.annual, 2)} a year over 52 paid weeks.`,
      },
    ],
  },
  mileage: {
    title: `Mileage Reimbursement Calculator | ${irsYear} IRS Rates`,
    heading: "Mileage reimbursement calculator: does your rate cover the drive?",
    description: `At the ${irsYear} IRS business rate of ${perMile(irsLatest.business)} a mile, ${number(mileageToolDefault.miles)} miles pay ${money(workMiles.paid, 2)}. Compare your employer’s rate and see what’s left after gas and upkeep.`,
    intro: `Mileage reimbursement for ${number(mileageToolDefault.miles)} business miles at the ${irsYear} IRS rate of ${perMile(irsLatest.business)} a mile is ${money(workMiles.paid, 2)}. Enter the dates you drove and the rate your employer pays to see what’s left after gas and upkeep.`,
    steps: [
      "Enter the work miles from your log and when you drove them. The IRS rate for those dates fills in by itself.",
      "If your employer pays its own rate, type it in cents per mile. Then check your car’s MPG, the gas price and the upkeep.",
      "Did you pay for parking or tolls, or drive while another IRS rate applied? Add those in the section below the result.",
    ],
    faq: [
      {
        q: "How do I calculate mileage reimbursement?",
        a: `Multiply your work miles by the rate per mile. For ${number(mileageToolDefault.miles)} miles at the ${irsYear} IRS business rate of ${perMile(irsLatest.business)}, that comes to ${money(workMiles.paid, 2)}. Add business parking and tolls if your employer pays those back. Leave out the drive between home and your regular workplace.`,
      },
      {
        q: `What is the IRS mileage rate for ${irsYear}?`,
        a: `The IRS business rate for ${irsYear} is ${perDates((p) => p.business)} per mile. The rate for medical travel and qualifying moves is ${perDates((p) => p.medical)} per mile. For charity it’s ${perMile(irsLatest.charity)} per mile. Only certain military and intelligence community moves qualify.`,
      },
      {
        q: "Does the IRS mileage rate include gas?",
        a: "Yes. It covers gas, oil, maintenance, repairs, insurance, registration, and depreciation or lease payments. So you can’t claim the rate and your gas receipts for the same miles. Business parking and tolls are separate.",
      },
      {
        q: "Is mileage reimbursement taxable?",
        a: "Not up to the IRS rate, as long as you report the miles, dates and business reason to your employer and return anything extra. The part above the IRS rate counts as wages and goes in box 1 of your W-2. Without those records, the IRS treats the whole payment as pay.",
      },
      {
        q: "Does my employer have to pay the IRS mileage rate?",
        a: "No. The IRS rate is a tax figure, so an employer can pay less or more. A state can still make employers cover work costs. California does: they must pay back necessary expenses. Check your own state’s rule and your employer’s policy.",
      },
      {
        q: "Can I deduct the difference if my employer pays less than the IRS rate?",
        a: "No, most employees can’t deduct the shortfall on a federal return. Special rules apply to some workers, including eligible educators, Armed Forces reservists, qualified performing artists and certain state or local officials paid by fees. A lower reimbursement alone doesn’t qualify you.",
      },
    ],
  },
  split: {
    title: "Rent Split Calculator | Room Size, Income or Equal",
    heading: "Rent split calculator for roommates",
    description:
      "Split rent for 2 to 6 roommates. Compare monthly costs by bedroom size, take-home pay and equal shares, including shared utilities and individual parking.",
    intro: `Split $1,800 monthly rent equally between two roommates and each pays ${money(pair.rent[0])} in rent. In our January 2, 2027 example, $100 in shared bills and $75 for A’s parking bring A to ${money(pair.equal[0])} and B to ${money(pair.equal[1])} per month.`,
    steps: [
      "Choose how many people pay rent. Enter the whole apartment’s monthly rent and only the shared bills you pay separately.",
      "Use one letter per person. Replace every example. Leave pay or bedroom area blank to skip that method.",
      "Add charges paid by just one person, then compare each row across the three methods. Read down one column for the household’s plan.",
    ],
    faq: [
      {
        q: "How do you split rent by bedroom size?",
        a: `Divide each bedroom’s area by the total bedroom area and multiply by rent. For 150 and 100 square feet, A pays ${money(pair.area![0] - pair.bills[0] - pair.extras[0])} of $1,800 rent. With $50 for shared bills and $75 for parking, A pays ${money(pair.area![0])} per month. This gives no separate value to shared space.`,
      },
      {
        q: "How do you split rent by income?",
        a: `Multiply rent by each person’s share of combined monthly take-home pay. With $3,000 and $4,500, A pays ${money(pair.income![0] - pair.bills[0] - pair.extras[0])} of $1,800 in rent. B pays ${money(pair.income![1] - pair.bills[1])}. Shared bills still split equally.`,
      },
      {
        q: "How do three roommates divide $1,000 without losing a cent?",
        a: `For rent alone, A pays ${money(thirds.equal[0], 2)}, B pays ${money(thirds.equal[1], 2)} and C pays ${money(thirds.equal[2], 2)}. All three shares have the same fractional remainder, so letter order decides who pays the extra cent.`,
      },
      {
        q: "What if only one roommate pays for parking?",
        a: `Put separately billed parking under that person’s charges. With $1,800 equal rent between two people, $100 in shared bills and $75 parking for A, B still pays ${money(pair.equal[1])}. Leave parking out if it’s already in the rent.`,
      },
      {
        q: "Can two people share one bedroom?",
        a: "Yes. Enter each person separately and divide their room’s square footage between them. Counting the full room twice would inflate their combined share. Shared bills are per person.",
      },
    ],
  },
  ev: {
    title: "EV Charging Cost Calculator | At Home, by State",
    heading: "EV charging cost calculator: what a month of driving costs",
    description:
      "Work out what it costs to charge an electric car at home, per month, per full charge and per mile, at your state’s electricity price. Compare it with gas.",
    intro:
      "See what charging at home costs at your state’s electricity price, and what the same miles would cost in gas.",
    steps: [
      "Choose your state. EIA’s average prices for home electricity and for gas in your area fill in. You can type your own instead.",
      "Enter the miles you drive a month and your EV’s kWh per 100 miles, from its window sticker.",
      "Enter the MPG of the gas car you’d drive instead. For a full charge or public charging, use the section below the result.",
    ],
    faq: [
      {
        q: "How much does it cost to charge an electric car at home?",
        a: `About ${money(evUs.month.charging, 2)} a month for ${number(evToolDefault.miles)} miles, or ${number(evUs.centsPerMile, 1)} cents a mile. That’s a car that uses ${evToolDefault.kwh100} kWh per 100 miles, at EIA’s U.S. average of ${usHomePrice.value}¢ per kWh for ${eiaPeriodLabel}. The same driving costs ${money(evAt(cheapestHome.code).month.charging, 2)} in ${cheapestHome.state} and ${money(evAt(dearestHome.code).month.charging, 2)} in ${dearestHome.state}, the cheapest and most expensive states.`,
      },
      {
        q: "How much does it cost to fully charge an electric car?",
        a: `About ${money(evUs.fullCharge, 2)} at home for a car with ${number(evToolDefault.range)} miles of range that uses ${evToolDefault.kwh100} kWh per 100 miles. It takes ${number(evUs.fullKwh, 0)} kWh from the outlet, priced at EIA’s U.S. average of ${usHomePrice.value}¢ for ${eiaPeriodLabel}. To work out yours, multiply the range by the kWh per 100 miles, divide by 100, and multiply by your price.`,
      },
      {
        q: "Is charging an EV at home cheaper than buying gas?",
        a: `${evBeatsGas(evCostsMore.map((r) => r.state))} That compares an EV that uses ${evToolDefault.kwh100} kWh per 100 miles with a gas car that gets ${evToolDefault.mpg} MPG. At U.S. averages, ${number(evToolDefault.miles)} miles cost ${money(evUs.month.charging, 2)} in electricity (${eiaPeriodLabel}) and ${money(evUs.month.gas, 2)} in gas (week of ${gasWeek}).${evCostsMore.some((r) => gasFor(r.code).kind === "region") ? " EIA doesn’t report a gas price for every state, so some are measured against their region’s." : ""}`,
      },
      {
        q: "How do I find my EV’s kWh per 100 miles?",
        a: `It’s on the window sticker, next to MPGe. If you only know the MPGe, divide 3,370 by it: 112 MPGe is about ${number(kwh100FromMpge(112), 0)} kWh per 100 miles. EPA counts 33.7 kWh as the energy in a gallon of gas.`,
      },
      {
        q: "Does kWh per 100 miles include charging losses?",
        a: "Yes. EPA measures the energy at the outlet, so what’s lost while charging is already in the number. If you use the figure on your car’s screen instead, check whether it counts those losses.",
      },
      {
        q: "What does public charging cost?",
        a: "It depends on the station, and we haven’t found an official national average. Take the price per kWh from the charger or its app. Enter it with the share of your miles you charge away from home, and the calculator adds both together.",
      },
    ],
  },
};
