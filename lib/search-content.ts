import type { ToolId } from "./catalog";
import { calculateCar } from "./calculations/car";
import { calculateCommute } from "./calculations/commute";
import { calculateRent } from "./calculations/rent";
import { calculateAppliance } from "./calculations/electricity";
import { carDefault, commuteDefault, defaults, rentDefault } from "./defaults";
import { eiaPeriodLabel } from "./eia-period";
import { money, number } from "./results";
import { calculateTrip } from "./calculations/trip";
import { tripToolDefault, usGas, gasWeek, perGallon } from "./trip-tool";
import { calculatePay } from "./calculations/salary";
import { payToolDefault } from "./salary-tool";

// Answers to the questions Google showed under "People also ask" on 23 Sep 2026. Every amount
// is computed from the calculators and this page's own example inputs, never typed.
const rent70k = calculateRent({ ...rentDefault, income: 70000 });
const rent100k = calculateRent({ ...rentDefault, income: 100000 });
const exampleHousing = calculateRent(rentDefault).housing;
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

// These phrases describe supported tasks; search volume and ranking difficulty are unverified.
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
      "Start with the repair quote from your mechanic. See what keeping the car costs over the years you plan to drive it, then compare that with buying another.",
    steps: [
      "Enter your repair quote, current car’s sale value, expected remaining life, and replacement budget.",
      "Choose the same comparison period for both cars. Open the additional inputs to adjust miles, MPG, gas, insurance, resale values, and financing.",
      "Compare the estimated ownership costs. Try a higher repair bill or lower resale value, then save scenarios to see how the decision changes.",
    ],
    costOverTime: {
      heading: "What will this repair cost you over the next few years?",
      paragraphs: [
        "A repair quote is one number on one day. The number that decides anything is what keeping the car totals over the years you still plan to drive it: the quote itself, repairs you already expect, fuel, maintenance and insurance across those years, less whatever the car is still worth at the end.",
        "The calculator reports that total for the period you choose, then divides it into a yearly and a monthly figure so it can sit beside what a replacement would cost each month.",
      ],
      note: "The amounts below are the illustrative inputs this page opens with. They are not national average repair prices, current repair-shop quotes or typical ownership costs. Enter your own quote and running costs to replace every one of them.",
    },
    faq: [
      {
        q: "Is my car worth fixing?",
        a: "This calculator answers that as a money question: the quote plus the cost of running your current car for the years you choose, against the full cost of replacing it over those same years. It cannot judge safety or mechanical condition. A repair that is cheaper on these numbers can still be the wrong decision if a mechanic says the car is not safe to drive.",
      },
      {
        q: "Is this a car repair cost estimator?",
        a: "Not in the sense of pricing a repair you have not had quoted. It holds no labor rates or parts prices and will not tell you what a given job should cost. It estimates what a quote you already have will cost you over the years you keep the car, and whether replacing the car costs less over the same period. Get the quote in writing first, then bring that number here.",
      },
      {
        q: "Is it cheaper to fix or replace a car?",
        a: `Only over a stated period, and only with both cars' running costs counted. With this page's example inputs, a ${money(carDefault.repair)} repair quote against a ${money(carDefault.purchase)} replacement over ${carDefault.years} years, keeping the car costs ${money(carExample.keep, 2)} and replacing it ${money(carExample.replace, 2)}, so ${carExample.difference > 0 ? "repairing" : "replacing"} costs ${money(Math.abs(carExample.difference), 2)} less. A different period, replacement price or resale value can change which option costs less; enter your own numbers to see by how much.`,
      },
      {
        q: "Is it worth repairing a car with high mileage?",
        a: "Mileage alone cannot answer that. Enter your mechanic’s repair estimate, expected usable life, annual driving, and likely future repairs. Compare the cost with a realistic replacement over the same years. If the car may not last that long, the comparison is incomplete; condition and safety need a mechanic’s assessment.",
      },
      {
        q: "Can I compare repairing my car with buying a used car?",
        a: "Yes. Enter the used car’s purchase price, acquisition fees, insurance, maintenance, MPG, and expected ending value. Use that specific vehicle’s numbers. The calculator does not assume a replacement must be new.",
      },
    ],
  },
  rent: {
    title: "Apartment Move-In Cost & Rent Affordability Calculator",
    heading: "Apartment move-in cost & rent affordability calculator",
    description:
      "Add rent, deposits, fees and moving costs to estimate your apartment move-in cash. Check monthly affordability with utilities, debt and take-home pay.",
    intro:
      "Know how much cash you need before you get the keys. Add rent, deposits, fees and moving costs, then check whether the ongoing housing payment fits your budget.",
    steps: [
      "Enter annual, monthly, or hourly gross income and the apartment’s monthly rent. Adjust utilities, renters insurance, and other housing expenses.",
      "Add monthly take-home pay, debts, essentials, and savings to see the cash left for rent after your own commitments.",
      "Itemize move-in deposits, fees, moving costs, and credits. Choose full-month, prorated, or custom rent due, then review recurring costs separately from upfront cash.",
    ],
    faq: [
      {
        q: "How much rent can you afford making $70,000 a year?",
        a: `With $70,000 in annual gross income, 30% is ${money(rent70k.benchmark)} a month for total housing. With this page's example ${money(rentDefault.utilities)} of utilities and ${money(rentDefault.insurance)} of renters insurance, ${money(rent70k.rentBenchmark)} is left for rent. On $100,000 the same inputs leave ${money(rent100k.rentBenchmark)}. This does not account for your take-home pay, debts or savings; enter those to check cash flow.`,
      },
      {
        q: "What salary do I need to afford $1,500 rent?",
        a: `At a 30% total-housing benchmark and this page's example ${money(exampleHousing)} a month of utilities and renters insurance, $1,500 of rent needs ${money(salaryFor1500Rent)} a year in gross income: ($1,500 + ${money(exampleHousing)}) × 12 ÷ 30%. Lower utilities, or a higher percentage, lower that figure. It is a budgeting comparison, not a landlord's income requirement.`,
      },
      {
        q: "Can I afford $1,000 rent making $20 an hour?",
        a: `It depends on your hours and paid weeks as much as on the wage. At 40 hours a week and 52 paid weeks, $20 an hour is ${money(hourly52.gross, 2)} a month before tax; 30% of that is ${money(hourly52.benchmark)} for total housing, which leaves ${money(hourly52.rentBenchmark)} for rent after this page's example ${money(exampleHousing)} of utilities and insurance. At 48 paid weeks it leaves ${money(hourly48.rentBenchmark)}. ${hourly52.rentBenchmark < 1000 && hourly48.rentBenchmark < 1000 ? "On both schedules $1,000 is above that benchmark" : "Compare $1,000 with both figures"}; whether it still fits depends on your take-home pay and commitments, which the calculator checks separately.`,
      },
      {
        q: "What is the 30% rent rule?",
        a: "In this calculator, 30% is a benchmark for total housing costs, meaning rent plus utilities, renters insurance and other housing costs, measured against gross income; you can change the percentage. HUD describes housing cost burdens of 30 to 50 percent of income as moderate and above 50 percent as severe (HUD USER, Worst Case Housing Needs, checked September 23, 2026). The benchmark is not a legal limit or a landlord's approval rule.",
      },
      {
        q: "How much money do I need to move into an apartment?",
        a: "Add the rent actually due before move-in, security and other deposits, application and administration fees, moving and utility setup costs, and any last month’s rent. Subtract only applicable credits. Charges vary; use the lease and written fee schedule rather than assuming every landlord collects the same amounts.",
      },
      {
        q: "Does this calculator use the 3-times-rent income rule?",
        a: "No. Its adjustable percentage compares total housing costs with gross income, and its optional cash-flow result uses your actual take-home pay. A landlord’s income requirement is a separate screening policy. This tool does not predict rental approval.",
      },
      {
        q: "Can I calculate prorated rent for a mid-month move?",
        a: "Yes. In the move-in inputs, choose calendar-day or 30-day proration and enter your move-in date. Both include the move-in day. If the lease specifies another amount or method, choose the custom rent-due option.",
      },
    ],
  },
  electricity: {
    title: "Appliance Electricity Cost Calculator | U.S. Rates",
    heading: "Appliance electricity cost calculator",
    description:
      "Calculate appliance running costs from watts and hours or annual EnergyGuide kWh. Use your bill rate or dated U.S. state averages to compare monthly costs.",
    intro:
      "Calculate the cost to run an appliance per month and year. Use watts and hours or annual EnergyGuide kWh, with your bill rate or a dated U.S. state average.",
    steps: [
      "Enter your electricity price in cents per kWh, or select a state benchmark and check its reference period.",
      "For constant power draw, enter watts and operating time. For a cycling appliance such as a refrigerator, use annual EnergyGuide kWh when available.",
      "Add the appliances you want to compare and adjust quantities. Review monthly and annual costs, then try an alternative annual energy-use figure.",
    ],
    faq: [
      {
        q: "How much does a 1,500-watt space heater cost to run?",
        a: `At the EIA U.S. residential average of ${openingRate} cents per kWh for ${eiaPeriodLabel}, a heater drawing 1,500 watts continuously costs ${money(heaterHour.monthlyCost, 4)} per operating hour: 1.5 kWh × $${(openingRate / 100).toFixed(4)}. Five hours a day for 30 days uses ${number(heaterMonth.monthlyKwh)} kWh and costs ${money(heaterMonth.monthlyCost, 2)} a month. Your own rate, thermostat cycling and schedule change the answer.`,
      },
      {
        q: "Does this work as a space heater cost calculator or a dryer energy cost calculator?",
        a: "Yes, for both, with different inputs. A space heater draws close to its nameplate wattage while the element is on, so enter its watts and the hours it actually runs rather than the hours it is switched on. A clothes dryer cycles and varies by load, so and dryers carry no EnergyGuide label, so use the ENERGY STAR estimated annual kWh for a certified model, or your own measured figures, instead of a constant draw. A gas dryer still uses electricity for the motor and controls; this tool prices only the electricity you enter, never the gas.",
      },
      {
        q: "How do you calculate electricity cost?",
        a: `Multiply the energy in kWh by the price per kWh in dollars. For a device rated in watts: watts ÷ 1,000 × hours used = kWh. A rate of ${openingRate} cents means $${(openingRate / 100).toFixed(4)} per kWh; enter ${openingRate} in the cents field. This tool accepts annual kWh directly or calculates kWh from watts and operating time.`,
      },
      {
        q: "Are the state electricity rates my exact utility price?",
        a: "No. They are dated EIA residential averages, not a utility quote. Your service area, plan, time-of-use periods, and charges can differ. Use your own variable bill rate for a more relevant appliance estimate; this model excludes fixed monthly charges.",
      },
    ],
  },
  commute: {
    title: "Commute Cost Calculator | Office Days & Take-Home Pay",
    heading: "Commute cost calculator",
    description:
      "Calculate gas, parking, tolls, vehicle wear and commute time. Compare office-day schedules and see how much of a take-home raise remains on the same route.",
    intro:
      "Compare the cost of commuting for remote, hybrid, and return-to-office (RTO) schedules. See gas, parking, tolls, and vehicle wear in dollars, with travel time shown separately.",
    steps: [
      "Enter one-way miles and minutes, office days per week, working weeks, MPG, and your gas price per gallon.",
      "Add daily parking and round-trip tolls, a wear allowance per mile, and any annual employer reimbursement. Assign a time value only if useful to you.",
      "Compare office-day schedules. Open the transit or job-offer options for another comparison, or save a second scenario for a different route.",
    ],
    faq: [
      {
        q: "How do I calculate my monthly commute cost?",
        a: `Work out a year, then divide by 12. With this page's example of ${commuteDefault.distance} one-way miles, ${commuteDefault.days} office days a week and ${commuteDefault.weeks} working weeks, you drive ${number(commuteExample.miles)} miles a year. At ${commuteDefault.mpg} MPG and ${money(commuteDefault.gas, 2)} a gallon, fuel is ${money(commuteExample.fuel, 2)}. Add ${money(commuteDefault.parking)} parking and ${money(commuteDefault.tolls)} tolls each office day and a ${money(commuteDefault.wear, 2)}-per-mile wear allowance, and the year costs ${money(commuteExample.direct, 2)}, or ${money(commuteExample.monthly, 2)} a month.`,
      },
      {
        q: "How much does a hybrid work schedule save on commuting?",
        a: "Savings depend on your route and the office days avoided. Compare the same miles, parking, tolls, working weeks, and reimbursement under each schedule. The example below the calculator shows the annual cost and time difference between three and five office days.",
      },
      {
        q: "Can I estimate the cost of a return-to-office requirement?",
        a: "Yes. Enter your current office days and compare the one-to-five-day schedule table. For a job offer, add the annual take-home pay increase and proposed office days. That comparison changes the schedule on the same route; save another scenario if the workplace location also changes.",
      },
      {
        q: "Should commute distance be one way or round trip?",
        a: "Enter one-way miles and one-way travel minutes. The calculator doubles both for each office day. Parking and toll entries should cover the full day’s commute; those amounts are not doubled.",
      },
    ],
  },
  trip: {
    title: "Gas Calculator for Trips | Split the Cost Per Person",
    heading: "Gas calculator for trips: cost and each person’s share",
    description:
      "Type the miles, your MPG and who’s riding. A 500-mile drive at 30 MPG burns 16.7 gallons; price it at EIA’s weekly gas average and split it per person.",
    intro:
      "Work out what a drive will cost in gas and what each person owes. You type the miles from your map app; the calculator uses your car’s MPG and a dated EIA gas price: the U.S. average, a regional average, or one of the states and cities EIA reports.",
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
        a: `At ${usPrice}: ${trip1000.map(({ mpg, r }) => `${money(r.fuel, 2)} in a car that gets ${mpg} MPG (${number(r.gallons, 1)} gallons)`).join("; ")}. Your MPG and the prices along your route change the answer.`,
      },
      {
        q: "How far will $20 of gas get me?",
        a: `At ${usPrice}, $20 buys ${number(20 / usGas.value, 2)} gallons. That’s about ${number(tripAt(100, 25).milesPer20, 0)} miles at 25 MPG, ${number(tripAt(100, 30).milesPer20, 0)} miles at 30 MPG and ${number(tripAt(100, 40).milesPer20, 0)} miles at 40 MPG. The calculator shows it for your car and price.`,
      },
      {
        q: "How much gas money should I give for a 2-hour drive?",
        a: `Turn the time into miles first; your map app shows both. For example, if a 2-hour drive covers 120 miles (an average of 60 mph, used here only as an example), a car that gets 30 MPG burns 4 gallons. At ${usPrice}, that’s ${money(twoHours.fuel, 2)}, or ${money(twoHours.perPerson, 2)} each if you and the driver split it. If only you pay, it’s the full ${money(twoHours.fuel, 2)}.`,
      },
      {
        q: "Should I enter one-way or round-trip miles?",
        a: "Enter the one-way miles and choose Round trip; the calculator doubles them. For a trip with several stops, add up all the legs and choose One way.",
      },
    ],
  },
  salary: {
    title: "Salary to Hourly Calculator | Convert Pay Both Ways",
    heading: "Salary to hourly calculator: convert your pay both ways",
    description: `Convert a salary to an hourly wage or an hourly wage to a salary. $60,000 a year is ${money(payFaq.s60.perPaidHour, 2)} an hour at 40 hours a week, ${money(payFaq.s60at45.perPaidHour, 2)} at 45. Add overtime and paid time off.`,
    intro:
      "Turn an hourly wage, a paycheck or a yearly salary into every other pay unit, before tax. Enter the hours you really work and the weeks you’re paid; add federal overtime, paid time off or unpaid hours to see what each hour you work actually pays.",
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
};
