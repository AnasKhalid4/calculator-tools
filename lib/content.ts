import type { ToolId } from "./catalog";
import { eiaPeriodLabel, eiaReleaseLabel } from "./eia-period";
import type { SourceKey } from "./sources";
import { calculateMileage } from "./calculations/mileage";
import { irsLatest, mileageToolDefault, perMile } from "./mileage-tool";
import { cheapestHome, dearestHome } from "./ev-tool";
import { usGas, perGallon } from "./trip-tool";
export const toolContent: Record<
  ToolId,
  {
    intro: string;
    guideTitle: string;
    guide: string[];
    formula: string[];
    assumptions: string[];
    faq: { q: string; a: string }[];
    sources: SourceKey[];
    related: ToolId;
    relatedCopy: string;
  }
> = {
  car: {
    intro:
      "Compare the full financial picture of repairing your current car and buying a replacement over the same period.",
    guideTitle: "What to compare before you repair or replace a car",
    guide: [
      "A repair can look expensive next to what the car is worth and still cost less than replacing it. Compare both over the same years, and count fuel, maintenance, insurance, loan interest and what each car will be worth at the end.",
      "Get the repair quote in writing, a real sale or trade-in offer, and an insurance quote for the replacement. Nobody knows future resale values, so try a lower one before you trust a small difference.",
      "The money from selling your car counts toward the replacement, so it appears only on that side. Both totals subtract what the car is worth at the end. A total can come out negative when a car keeps more value than it costs to run; it doesn’t mean money in your pocket.",
    ],
    formula: [
      "Keep = repair + known near-term costs + years × (maintenance + insurance + fuel) + other keep-side financing charges − ending value.",
      "Replace = purchase + acquisition fees + interest through comparison period − current-car sale + years × (maintenance + insurance + fuel) − replacement ending value.",
      "Repair advantage = replace − keep. A positive number favors repair under the inputs supplied.",
      "Annual fuel = annual miles ÷ MPG × gas price. Loan payment = P × r × (1+r)^n ÷ ((1+r)^n − 1), or P/n at zero APR.",
    ],
    assumptions: [
      "No inflation, investment return, discounting, or tax deduction is modeled. Running costs are held constant in each year.",
      "The financing model assumes a fixed APR, monthly payments, and no extra payments. Interest is accumulated through the shorter of the loan term and the comparison period. Principal is not counted twice.",
      "The current vehicle is assumed owned free of a principal balance for this comparison. If it has outstanding principal, use a fuller debt and cash-flow model. Do not subtract a loan payoff from the gross sale value in this tool; that would make the two sides inconsistent.",
      "A period longer than expected usable life is flagged as incomplete. The calculator withholds a cheaper-option recommendation, monthly advantage and sensitivity results because later transportation is not modeled. Shorten the period or use a model that includes later transportation. Safety, mechanical condition, downtime, and reliability remain separate decisions.",
    ],
    faq: [
      {
        q: "Should I replace a car when repairs exceed half its value?",
        a: "Not automatically. That rule looks at the repair and the car’s value, and leaves out what replacing it costs: the purchase, insurance, financing and depreciation. Compare both over the same years.",
      },
      {
        q: "Why is the result different from a monthly payment comparison?",
        a: "Because a loan payment mixes principal and interest. This comparison already counts the purchase price, so it adds only the interest you’d pay during the years you choose.",
      },
      {
        q: "What if I don’t know the resale values?",
        a: "Use a cautious guess, then save a second scenario with a lower one. If the cheaper option changes, your decision depends on resale value, and it’s worth getting a real trade-in offer.",
      },
    ],
    sources: ["aaaCosts"],
    related: "commute",
    relatedCopy: "Keeping the car? See what your commute costs in a year",
  },
  rent: {
    intro:
      "Find a realistic monthly rent benchmark and the cash you’ll need before move-in, in one place.",
    guideTitle: "Monthly rent and move-in cash are two separate budgets",
    guide: [
      "A percentage of your income is a quick first check. Your take-home pay and the bills you already have decide what you can really spend. Count the utilities, renters insurance, parking and anything else you pay on top of the rent.",
      "Move-in cash is due earlier. A deposit, application fee, last month’s rent, truck and utility setup can all come before your first normal month. Take each amount from the lease or a written estimate.",
      "Ask which fees you get back, which credits apply before you move in, and whether the first rent is prorated. The calculator doesn’t assume any state’s deposit law or decide what a landlord may charge.",
    ],
    formula: [
      "Gross monthly income = annual income ÷ 12, or hourly pay × hours/week × working weeks/year ÷ 12.",
      "Rent-only benchmark = max(0, gross monthly × benchmark percentage − non-rent housing costs).",
      "Cash-flow rent ceiling = take-home pay − debt − essentials − savings target − non-rent housing costs.",
      "Move-in cash = rent due + deposits + fees + last month’s rent + pet rent + moving/setup − credits, with cash due floored at $0.",
    ],
    assumptions: [
      "The 30% total-housing figure is a comparison benchmark, not a legal limit or landlord approval. The 25% comparison is an editorial planning reference.",
      "Take-home pay is optional. No tax rate is invented when it is blank. A negative cash-flow ceiling or remaining budget is preserved as a shortfall.",
      "Calendar proration includes the move-in day and all days through month-end. The 30-day convention uses a 30-day month and treats the 31st as day 30. Your lease may use another method; custom amount is available.",
      "Credits are capped at modeled costs for cash due. Extra credits are reported without assuming a refund. Utility deposits are included in setup costs and may be refundable under their own terms.",
    ],
    faq: [
      {
        q: "Does the 30% benchmark include utilities?",
        a: "Yes. It covers rent plus the utilities, renters insurance, parking and other housing costs you enter, so the amount left for rent is lower than 30% of your pay.",
      },
      {
        q: "Can I leave take-home income blank?",
        a: "Yes. You’ll still see the rent that fits your income and the move-in cash. What’s left each month after bills appears once you enter your take-home pay.",
      },
      {
        q: "What does the cash-flow ceiling mean?",
        a: "It’s what remains for rent from your take-home pay after the debts, bills, savings and housing costs you entered. It isn’t a recommended rent, and anything you leave out makes it look higher than it is.",
      },
    ],
    sources: ["hudBurden"],
    related: "commute",
    relatedCopy: "Moving farther out to save on rent? See what the commute would cost",
  },
  electricity: {
    intro:
      "See what your appliances cost to run, compare energy use, and put your own electricity rate to work.",
    guideTitle: "Watts and hours, or yearly kWh: which one to enter",
    guide: [
      "Watts tell you how fast a device uses power. The cost depends on how long it runs. Watts × hours works for something that draws steady power, like a heater or a light. It doesn’t work for a refrigerator, which switches itself on and off.",
      "On an EnergyGuide label, use the yearly kWh, not the printed dollars. The label uses a reference price for energy; your own price per kWh gives a closer answer.",
      "The list adds up only the appliances you enter, so it won’t match your whole bill. Other devices, standby power, fixed charges, taxes and time-of-use prices make up the difference.",
    ],
    formula: [
      "Monthly kWh = watts ÷ 1,000 × hours/day × days/month × quantity. Explicit monthly schedules are multiplied by 12 for annual results.",
      "Weekly annual kWh = watts ÷ 1,000 × hours/day × days/week × (365.2425 ÷ 7) × quantity. Monthly average = annual ÷ 12.",
      "EnergyGuide annual kWh = label annual kWh × quantity.",
      "Energy cost = kWh × rate in cents ÷ 100. Household costs are summed before display rounding.",
    ],
    assumptions: [
      "Example heater and EnergyGuide values come from the product’s worked examples. They are not measured device specifications or a catalog of typical appliance wattages.",
      `State rates are EIA residential averages for ${eiaPeriodLabel}, released ${eiaReleaseLabel}. They are averages, not your utility tariff. Prefer a current bill.`,
      "A 30-day monthly schedule annualizes to 360 operating days. A seven-day weekly schedule uses 365.2425 days. These are intentionally different conventions.",
      "Comparing an alternative shows modeled energy savings only. Purchase price, disposal, installation, service life, and manufacturing impacts are excluded.",
    ],
    faq: [
      {
        q: "Can I enter a refrigerator’s watts for 24 hours a day?",
        a: "No, that would overstate the cost. The compressor switches on and off, so it doesn’t draw its full watts all day. Use the yearly kWh on the EnergyGuide label, or a reading from a plug-in meter.",
      },
      {
        q: "Where do I find my electricity rate?",
        a: "On your bill, either as a price per kWh or as several charges per kWh to add together. Leave out the fixed monthly charge, because you pay it whatever the appliance uses.",
      },
      {
        q: "Why do monthly and weekly schedules differ?",
        a: "Because they count days differently. A 30-day month repeated 12 times is 360 days, and a weekly schedule covers the whole year, 365.2425 days on average. Choose the one closer to how you use the appliance.",
      },
    ],
    sources: ["eiaElectricity", "eiaMeasuring", "energyGuide"],
    related: "rent",
    relatedCopy: "Planning a move? Add utilities to your rent budget",
  },
  commute: {
    intro:
      "Compare office schedules with fuel, parking, tolls, vehicle wear, and the time you spend getting there.",
    guideTitle: "What a commute costs besides gas",
    guide: [
      "Gas is only part of it. Parking and tolls can cost more than the gas, and every mile wears the car. The yearly total counts the days you actually go in, not five days a week all year.",
      "Your time counts too, even though no bill arrives for it. You can put a value on an hour. It’s shown next to the cash cost, never mixed into it.",
      "For a job offer on the same route, enter the raise in take-home pay and the new office days. If the workplace is somewhere else, save a second scenario with its distance, parking and travel time.",
    ],
    formula: [
      "Office days/year = office days/week × working weeks/year. Annual miles = one-way distance × 2 × office days/year.",
      "Fuel = annual miles ÷ MPG × gas price. Parking and tolls = daily amount × office days/year. Wear allowance = annual miles × cost/mile.",
      "Direct annual cost = fuel + parking + tolls + wear − employer reimbursement, with reimbursement capped at modeled expenses.",
      "Annual commute hours = one-way minutes × 2 × office days/year ÷ 60. Time value = annual hours × assigned hourly value.",
    ],
    assumptions: [
      "Working weeks, gas price, and default usage values are examples. Replace them with your own data. The default $0.10 a mile for wear is an example; AAA’s 2026 average for new vehicles is $0.117.",
      "The model excludes fixed insurance, financing, depreciation, lunch, childcare, and tax consequences. Wear is an allowance, not an immediate out-of-pocket bill.",
      "Employer benefit is an annual reimbursement, held constant across office-day scenarios and capped at modeled cost. Unused benefit is reported; no cash surplus is assumed.",
      "Transit comparison uses 12 monthly fares and the same annual office days for travel time. No employer reimbursement is assumed for transit. Job-offer income is an after-tax estimate.",
    ],
    faq: [
      {
        q: "Why not just use the IRS mileage rate?",
        a: "Because it’s a tax figure, not your cost. The IRS sets it for business, medical, charity and military moving deductions. It doesn’t measure your own gas, parking or tolls.",
      },
      {
        q: "Are time costs included in the main number?",
        a: "No. The main number is money only. If you put a value on an hour of your time, it’s shown separately, next to the cash cost.",
      },
      {
        q: "Can I compare fully remote work?",
        a: "Yes. Choose 0 office days, and the trip costs and travel time drop to zero. The calculator doesn’t estimate what working from home adds to your own bills.",
      },
    ],
    sources: ["aaaCosts", "irsMileage"],
    related: "rent",
    relatedCopy: "Thinking of living closer to work? See what rent fits your pay",
  },
  trip: {
    intro:
      "Work out the gas for one trip from the miles, your car’s MPG and a dated EIA gas price, then split it between the people in the car.",
    guideTitle: "How to work out the gas for a trip and split it",
    guide: [
      "Your map app gives the miles, but not how many gallons the trip will burn. Miles divided by MPG gives the gallons; gallons times the price per gallon gives the gas cost. That is all this calculator does, and it shows each step.",
      "The split is a choice. You can divide the gas among everyone, the driver included, or let the passengers cover it because the driver brings the car. The calculator shows both, so the group can agree on one before anyone fills up.",
      "The price matters as much as the MPG. The calculator opens on EIA’s latest weekly U.S. average and lets you choose one of EIA’s regional averages, or one of the nine states and ten cities it reports, for the same week, each labeled with its date. On a long drive you’ll buy gas in more than one place, so use the average for the area where you’ll fill up most, or type the price you expect.",
    ],
    formula: [
      "Miles driven = one-way miles × 2 for a round trip, or one-way miles for a one-way trip.",
      "Gallons = miles driven ÷ MPG. Gas cost = miles driven ÷ MPG × price per gallon (the same fuel formula the commute and car calculators use).",
      "Trip total = gas cost + tolls and parking entered for the whole trip.",
      "Each share = trip total ÷ people paying, where people paying = everyone in the car, or everyone except the driver.",
      "Cost per mile = price per gallon ÷ MPG. Miles per $20 = $20 ÷ price per gallon × MPG.",
    ],
    assumptions: [
      "You type the miles; the calculator doesn’t plan routes, check distances or add detours.",
      "One MPG and one price apply to the whole trip. Real fuel economy changes with speed, load, terrain and weather, and prices change along the way.",
      "EIA’s weekly prices are averages of Monday retail prices for an area, with all taxes included. They are not the price at a particular station, and they are updated once a week.",
      "Only gas and the tolls or parking you enter are counted. Wear, maintenance, insurance, depreciation, food and lodging are not. No IRS mileage rate is used.",
      "Amounts keep full precision until display; shares are rounded to the cent.",
    ],
    faq: [
      {
        q: "Should the driver pay a share of the gas?",
        a: "There’s no rule, so agree before you leave. If everyone shares, the driver pays an equal part. If only the passengers pay, that recognizes the driver’s car and the wear on it. The calculator shows both amounts side by side.",
      },
      {
        q: "Why not charge the IRS mileage rate?",
        a: "Because it covers much more than gas. The IRS business rate stands in for the whole cost of running a car, including maintenance, insurance and depreciation. If your group wants to share the wear too, agree on an amount openly. This calculator counts gas, tolls and parking only.",
      },
    ],
    sources: ["eiaGasoline", "epaRatings", "efficientDriving", "irsMileage"],
    related: "commute",
    relatedCopy: "Driving the same route every workday? See what it costs in a year",
  },
  salary: {
    intro:
      "Convert pay between an hourly wage, a paycheck and a yearly salary, before tax, from the hours you work and the weeks you’re paid.",
    guideTitle: "Why hours and paid weeks change what your pay is worth",
    guide: [
      "$20 an hour is $41,600 a year only at 40 hours for 52 paid weeks. Change either number and the yearly pay changes with it: two unpaid weeks take $1,600 off, and a 32-hour week takes a fifth. The calculator asks for both, and shows the same wage at other weekly hours.",
      "A salary works the other way. It stays the same whether you work 40 hours or 50, so the more you work, the less each hour pays. Paid vacation and holidays do the opposite: you’re paid for weeks you don’t work, so each hour you do work pays more. Unpaid time the job takes, such as unpaid extra hours or a long commute, lowers it again.",
      "Overtime is where hourly and salaried pay part ways. Federal law requires at least time and a half for hours over 40 in a workweek for covered employees who aren’t exempt, and being paid a salary doesn’t by itself make a job exempt. The calculator adds federal overtime to hourly pay when you ask it to, and says what it can’t decide.",
    ],
    formula: [
      "From an hourly rate: yearly pay = rate × hours a week × paid weeks a year (the same formula the rent calculator uses for hourly income).",
      "With federal overtime: yearly pay = rate × hours × paid weeks + rate × 0.5 × hours over 40 × weeks worked (paid weeks − paid weeks off). Paid weeks off count at the straight rate, with no overtime.",
      "From a paycheck: yearly pay = weekly pay × paid weeks, pay every two weeks × 26, pay twice a month × 24, or monthly pay × 12.",
      "Per paid hour = yearly pay ÷ (hours a week × paid weeks). Per month = yearly ÷ 12; every two weeks = yearly ÷ 26; twice a month = yearly ÷ 24. Per day = yearly ÷ paid weeks ÷ 5.",
      "Per hour you actually work = yearly pay ÷ ((hours a week + unpaid hours) × (paid weeks − paid weeks off)).",
      "On a 2,080-hour year = yearly pay ÷ 2,080 (40 hours × 52 weeks), for comparison only.",
    ],
    assumptions: [
      "All amounts are before tax and deductions. The calculator doesn’t estimate income tax, Social Security, Medicare or take-home pay.",
      "Every paid week has the same hours. Federal overtime is counted week by week, and hours can’t be averaged across weeks.",
      "The overtime option applies the federal rule to hourly pay only. State rules, employer policies, shift premiums and bonuses aren’t modeled, and the calculator doesn’t decide whether a job is exempt.",
      "Pay every two weeks, twice a month and per month are averages of the yearly pay; real paychecks can differ when hours or paid weeks change.",
      "Amounts keep full precision until display and are rounded to the cent.",
      "The 2,080-hour line is a comparison only. Federal pay uses 2,087 hours (OPM, 5 U.S.C. 5504(b)); this calculator divides by the hours and paid weeks you enter.",
    ],
    faq: [
      {
        q: "Does this calculator work out my take-home pay?",
        a: "No. Every amount is before tax and deductions, because taxes depend on your filing status, state, other income and benefits. The IRS Tax Withholding Estimator works out federal withholding from your pay stub; your pay stub shows the actual deductions.",
      },
      {
        q: "Is a salaried job always exempt from overtime?",
        a: "No. The Department of Labor says exemption generally requires both a salary of at least $684 a week and meeting job-duties tests, and that job titles don’t decide exempt status. This calculator doesn’t decide it; the overtime option applies to hourly pay.",
      },
    ],
    sources: ["dolOvertime", "dolSalaryLevel", "dolExemption", "opmDivisor", "irsWithholding"],
    related: "commute",
    relatedCopy: "Does the job come with a commute? See what it costs in money and time",
  },
  mileage: {
    intro:
      "Multiply work miles by the IRS rate or an employer’s own rate, then compare the payment with the gas and upkeep for those miles.",
    guideTitle: "What a mileage rate has to cover",
    guide: [
      `The IRS business rate stands in for the whole cost of running a car: gas, oil, maintenance, insurance, registration and depreciation. That’s why it’s much higher than the gas alone. At ${mileageToolDefault.mpg} MPG and ${perGallon(usGas.value)} a gallon, gas takes ${perMile(calculateMileage(mileageToolDefault).gasCents, 1)} of the ${perMile(irsLatest.business)}.`,
      "An employer can pay a different rate. What matters is whether it covers what the miles cost you. You pay for gas right away. Insurance and the value the car loses come later and are easy to forget.",
      "Keep a log with the date, the miles, where you went and why. Your employer needs those details for the payment to stay tax-free, and they help you check that it’s right.",
    ],
    formula: [
      "Mileage pay = work miles × rate per mile. With two sets of dates, each uses its own IRS rate.",
      "Gas = work miles ÷ MPG × price per gallon (the same fuel formula the trip and commute calculators use). Upkeep = work miles × upkeep per mile.",
      "Left over = mileage pay + parking and tolls paid back − gas − upkeep − parking and tolls you paid.",
      "Rate that covers gas and upkeep = price per gallon ÷ MPG + upkeep per mile.",
      "Taxed as wages = work miles × (rate paid − IRS rate), when the rate paid is higher.",
    ],
    assumptions: [
      "The rates are the IRS’s for business miles in the dates shown. The calculator doesn’t decide whether a trip counts as business.",
      "What’s left isn’t profit. It still has to pay for insurance, registration and the value the car loses, which depend on your car.",
      `One MPG and one gas price apply to all the miles. The upkeep it opens with, ${perMile(mileageToolDefault.upkeep)} a mile, is AAA’s 2026 average for new vehicles over five years and 75,000 miles. Yours can be higher or lower.`,
      "The tax notes follow IRS Publication 463 for employees. State rules, plans that pay a fixed amount plus a rate per mile, and deductions for actual car costs aren’t modeled.",
      "Amounts keep full precision until display and are rounded to the cent.",
    ],
    faq: [
      {
        q: "Which miles count as work miles?",
        a: "Trips between workplaces, to a client, or to a business meeting away from your regular workplace. The IRS counts the drive between home and your regular workplace as commuting, even if you take work calls on the way.",
      },
      {
        q: "Can I use this calculator if I’m self-employed?",
        a: "Yes, for miles × rate. For you the result is a tax deduction, not money someone pays you: it lowers the profit you’re taxed on. IRS Publication 463 explains when you can use the rate and when to use your actual costs.",
      },
    ],
    sources: ["irsMileage", "irsMileageHistory", "irsPub463", "aaaCosts", "eiaGasoline", "caWorkCosts"],
    related: "commute",
    relatedCopy: "Driving to your own workplace? See what the commute costs in a year",
  },
  split: {
    intro: "Compare monthly rent shares for roommates paying one household bill in U.S. dollars.",
    guideTitle: "What changes when one bedroom is larger?",
    guide: [
      "Read across your row before you agree. A larger room can raise your share by size while a smaller paycheck lowers it by income. Decide together whether a private bathroom, a quieter room or more storage changes what you would accept.",
      "The bedroom method gives all the rent to bedrooms. If most of the space is shared, compare that result with equal rent before picking a number. For one shared bedroom, divide its area among its occupants first.",
      "Write down who pays which bills, when each payment is due and how you’ll handle a bill that changes. Winthrop University’s roommate template has separate lines for rent and utilities. The three formulas here are our comparisons.",
    ],
    formula: [
      "Equal rent = monthly rent divided by people paying.",
      "Bedroom rent = rent × assigned bedroom area ÷ total assigned bedroom area.",
      "Income rent = rent × individual monthly take-home pay ÷ combined monthly take-home pay.",
      "Each monthly total = allocated rent + equal share of shared bills + that person’s separate charges.",
      "For rent and shared bills separately, round shares down to cents, then give one cent at a time to the largest fractional remainders. Break ties in letter order.",
    ],
    assumptions: [
      "The worked amounts are hypothetical. Use the same month for all inputs. Count each charge once.",
      "Every person needs positive area for the size method. For income, zero pay gives zero rent if someone else earns money. A blank means unknown. Shared bills and personal charges still apply.",
      "This comparison leaves out deposits, moving costs and one-time fees. It does not decide what the lease requires or what you can afford.",
    ],
    faq: [
      {
        q: "Which split should we use?",
        a: "Choose one column together. Mixing each person’s lowest amount can leave part of the rent unpaid.",
      },
    ],
    sources: ["roommateAgreement"],
    related: "rent",
    relatedCopy: "Check whether your share fits your monthly budget and move-in cash",
  },
  ev: {
    intro:
      "Price the electricity for a month of driving, and compare it with the gas for the same miles.",
    guideTitle: "What decides the cost of charging",
    guide: [
      `Two numbers do most of the work: your price per kWh and how many kWh the car uses per 100 miles. Average home prices run from ${cheapestHome.value}¢ in ${cheapestHome.state} to ${dearestHome.value}¢ in ${dearestHome.state}, so the same driving costs ${(dearestHome.value / cheapestHome.value).toFixed(1)} times as much in ${dearestHome.state}.`,
      "Your utility may have a lower night price or an EV plan. If you charge on a timer, use that price instead of the state average. If extra electricity is billed at a higher tier, use the price of that tier.",
      "This compares fuel, not cars. The price, the charger, insurance and upkeep can make either car the cheaper one to own.",
    ],
    formula: [
      "Electricity = miles × kWh per 100 miles ÷ 100.",
      "Charging = kWh at home × home price + kWh away from home × away price. The away share applies to miles.",
      "One full charge at home = EPA range × kWh per 100 miles ÷ 100 × home price.",
      "Gas car = miles ÷ MPG × price per gallon (the same fuel formula the trip and commute calculators use).",
      "Electricity price at which both cost the same = (gas price ÷ MPG) ÷ (kWh per 100 miles ÷ 100).",
    ],
    assumptions: [
      `Home prices are EIA’s averages for ${eiaPeriodLabel}, with fixed charges spread over every kWh. An extra kWh on your own bill can cost less than that average.`,
      "Gas prices are EIA’s weekly averages. EIA reports nine states on their own. For the others, the calculator uses the smallest EIA region the state belongs to.",
      "kWh per 100 miles follows EPA’s rating: city and highway driving combined, measured at the outlet with Level 2 charging.",
      "Public charging uses the same kWh per 100 miles. Session, parking and idle fees aren’t counted.",
      "Energy only. The price of the car, the charger and its installation, insurance, maintenance, taxes and state EV fees are left out.",
      "Amounts keep full precision until display and are rounded to the cent.",
    ],
    faq: [
      {
        q: "Why does it ask for kWh per 100 miles instead of battery size?",
        a: "Because you pay for the energy that comes out of the outlet, and that’s what EPA’s number measures. Battery size leaves out the energy lost while charging.",
      },
      {
        q: "Can I use it for a plug-in hybrid?",
        a: "Yes, for the miles you drive on electricity. Enter those miles and the car’s electric kWh per 100 miles. Price the gas miles with the trip gas cost calculator.",
      },
    ],
    sources: ["eiaElectricity", "eiaGasoline", "epaEvEnergy", "epaEvLabel"],
    related: "electricity",
    relatedCopy: "What else is on the electric bill? Price your appliances",
  },
};
