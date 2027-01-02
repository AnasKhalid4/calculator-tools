import { eiaPeriodLabel, eiaReleaseLabel } from "./eia-period";
import electricity from "../data/eia-residential-electricity-rates.json";
import gasSnapshot from "../data/eia-gasoline-weekly.json";
import irs from "../data/irs-mileage-rates.json";
import { longDate } from "./catalog";
import { isLive } from "./public-pages";

export type Source = {
  org: string;
  title: string;
  url: string;
  /** What the calculators use it for. */
  used: string;
  period: string;
  why: string;
  /** U.S. date the page was last opened and compared. Never move it without a real check. */
  checked: string;
};

const eia = "U.S. Energy Information Administration";
const fuelEconomy = "FuelEconomy.gov (U.S. Department of Energy and EPA)";
const wageAndHour = "U.S. Department of Labor, Wage and Hour Division";

/**
 * Sources behind the calculators. Each guide lists its own sources in its own module; the Sources
 * page shows both, so nothing has to be typed twice.
 */
export const toolSources = {
  eiaElectricity: {
    org: eia,
    title: "Electric Power Monthly, Table 5.6.A",
    url: "https://www.eia.gov/electricity/monthly/",
    used: "State electricity prices",
    period: `${eiaPeriodLabel} · released ${eiaReleaseLabel}`,
    why: "Average price homes paid per kWh in every state, D.C. and the U.S. Preliminary monthly data, not a utility’s own rate.",
    checked: electricity.retrievedAt,
  },
  eiaMeasuring: {
    org: eia,
    title: "Measuring electricity",
    url: "https://www.eia.gov/energyexplained/electricity/measuring-electricity.php",
    used: "Turning watts and hours into kWh",
    period: "Undated reference",
    why: "Explains watts, kilowatts and kilowatt-hours.",
    checked: "2026-09-05",
  },
  energyGuide: {
    org: "Federal Trade Commission",
    title: "How to use the EnergyGuide label",
    url: "https://consumer.ftc.gov/articles/how-use-energyguide-label-shop-home-appliances",
    used: "Appliances entered by yearly kWh",
    period: "August 2022",
    why: "The label shows the kWh a product is expected to use in a year. The calculator prices that kWh at your rate.",
    checked: "2026-12-28",
  },
  hudBurden: {
    org: "HUD USER",
    title: "Worst Case Housing Needs: definitions",
    url: "https://www.huduser.gov/portal/worstcase.html",
    used: "The 30% comparison in the rent calculator",
    period: "Undated definitions",
    why: "HUD calls housing costs of 30 to 50 percent of income a moderate burden and more than 50 percent a severe one. A comparison, not a legal limit or an approval rule.",
    checked: "2026-09-23",
  },
  aaaCosts: {
    org: "AAA",
    title: "Your Driving Costs 2026 fact sheet",
    url: "https://newsroom.aaa.com/asset/2026_factsheet_your_driving_cost/",
    used: "The reference for upkeep per mile, and which costs count as owning a car",
    period: "2026 edition",
    why: "Maintenance, repairs and tires average 11.7 cents a mile for new vehicles over five years and 75,000 miles. Fuel, insurance, depreciation and financing are separate.",
    checked: "2026-12-28",
  },
  irsMileage: {
    org: "Internal Revenue Service",
    title: "Standard mileage rates for 2027 (Notice 2027-2)",
    url: irs.sourceUrl,
    used: isLive("/tools/mileage-reimbursement")
      ? "The mileage reimbursement calculator. The other calculators don’t use this rate"
      : "Why the calculators don’t use the IRS rate",
    period: `${longDate(irs.periods[0].from)} through ${longDate(irs.validThrough)} at ${irs.periods[0].business} cents per business mile`,
    why: "These rates are for tax deductions and reimbursements. They aren’t what a commute or a trip’s gas costs you.",
    checked: irs.retrievedAt,
  },
  irsMileageHistory: {
    org: "Internal Revenue Service",
    title: "Standard mileage rates for earlier years",
    url: irs.historyUrl,
    used: "The business rate for miles driven before 2027",
    period: "2024 through 2026",
    why: "The rate changed on July 1, 2026. Select the period that includes the day you drove.",
    checked: "2026-12-28",
  },
  irsPub463: {
    org: "Internal Revenue Service",
    title: "Publication 463: Travel, Gift, and Car Expenses",
    url: "https://www.irs.gov/publications/p463",
    used: "What the IRS rate covers, which miles count and when mileage pay is taxed",
    period: "For 2025 tax returns",
    why: "The rules for employees and the self-employed. It doesn’t say what an employer has to pay.",
    checked: "2026-12-28",
  },
  caWorkCosts: {
    org: "California Legislative Information",
    title: "Labor Code section 2802",
    url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=2802",
    used: "An example of a state that makes employers pay back work costs",
    period: "In effect since January 1, 2016",
    why: "Employers in California must cover the necessary costs employees have because of their work.",
    checked: "2026-12-28",
  },
  epaEvEnergy: {
    org: "U.S. Environmental Protection Agency",
    title: "Fuel economy and EV range testing",
    url: "https://www.epa.gov/greenvehicles/fuel-economy-and-ev-range-testing",
    used: "Charging losses, and turning MPGe into kWh per 100 miles",
    period: "Page updated July 1, 2026",
    why: "EPA’s ratings measure the energy at the outlet, so charging losses are included. A gallon of gas counts as 33.7 kWh.",
    checked: "2026-12-28",
  },
  epaEvLabel: {
    org: "U.S. Environmental Protection Agency",
    title: "Text version of the electric vehicle label",
    url: "https://www.epa.gov/fueleconomy/text-version-electric-vehicle-label",
    used: "Where to find an EV’s kWh per 100 miles and its range",
    period: "Page updated May 22, 2026",
    why: "Explains each number on the window sticker. Your own driving can use more or less.",
    checked: "2026-12-28",
  },
  eiaGasoline: {
    org: eia,
    title: "Gasoline and Diesel Fuel Update: regular gasoline, weekly",
    url: "https://www.eia.gov/petroleum/gasdiesel/",
    used: "The average gas price a calculator opens on",
    period: `Week of ${longDate(gasSnapshot.sourcePeriod)} · released ${longDate(gasSnapshot.lastUpdated)} · next release ${longDate(gasSnapshot.nextRelease)}`,
    why: "Weekly average price of regular gas, all taxes included, for the U.S., nine regions, nine states and ten cities. An average for an area, not a price at one station or a forecast.",
    checked: gasSnapshot.retrievedAt,
  },
  epaRatings: {
    org: fuelEconomy,
    title: "Find and compare cars",
    url: "https://www.fueleconomy.gov/feg/findacar.shtml",
    used: "Where to find your car’s MPG",
    period: "Live lookup of EPA fuel economy ratings",
    why: "City, highway and combined MPG by year, make and model. Your own MPG on a trip can differ.",
    checked: "2026-09-27",
  },
  efficientDriving: {
    org: fuelEconomy,
    title: "Driving more efficiently",
    url: "https://www.fueleconomy.gov/feg/driveHabits.jsp",
    used: "Why real MPG differs from the rating",
    period: "Undated",
    why: "How speed, hard acceleration and roof boxes change fuel economy. Estimates for typical vehicles.",
    checked: "2026-09-27",
  },
  dolOvertime: {
    org: wageAndHour,
    title: "Overtime Pay",
    url: "https://www.dol.gov/agencies/whd/overtime",
    used: "The overtime option in the pay calculator",
    period: "Undated; Fair Labor Standards Act",
    why: "Covered employees who aren’t exempt get at least time and a half for hours over 40 in a workweek. Federal rule only; it doesn’t say who is exempt in a given job.",
    checked: "2026-10-04",
  },
  dolSalaryLevel: {
    org: wageAndHour,
    title: "Earnings thresholds for the Executive, Administrative, and Professional exemption",
    url: "https://www.dol.gov/agencies/whd/overtime/salary-levels",
    used: "The $684 a week mentioned beside the overtime option",
    period: "Undated",
    why: "The standard salary level is $684 a week, or $35,568 a year. It’s one requirement for exemption, not the whole test.",
    checked: "2026-12-28",
  },
  dolExemption: {
    org: wageAndHour,
    title: "Fact Sheet #17A: exemption for executive, administrative and professional employees",
    url: "https://www.dol.gov/agencies/whd/fact-sheets/17a-overtime",
    used: "Why a salary alone doesn’t make a job exempt",
    period: "Revised September 2019",
    why: "Exemption depends on job duties as well as pay, and job titles don’t decide it.",
    checked: "2026-10-04",
  },
  roommateAgreement: {
    org: "Winthrop University",
    title: "Roommate agreement template",
    url: "https://www.winthrop.edu/uploadedFiles/off-campus-transition/roommate-agreement-template.pdf",
    used: "Separate agreements for rent and utilities",
    period: "Undated template",
    why: "The form asks how to divide rent and utilities separately. The calculations and sample amounts are ours.",
    checked: "2027-01-02",
  },
  opmDivisor: {
    org: "U.S. Office of Personnel Management",
    title: "Computing Hourly Rates of Pay Using the 2,087-Hour Divisor",
    url: "https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/",
    used: "The note on 2,080 and 2,087-hour years",
    period: "Undated; 5 U.S.C. 5504(b)",
    why: "Federal pay divides a yearly salary by 2,087 hours. That’s a rule for federal jobs, not private employers.",
    checked: "2026-10-04",
  },
  irsWithholding: {
    org: "Internal Revenue Service",
    title: "Tax Withholding Estimator",
    url: "https://www.irs.gov/individuals/tax-withholding-estimator",
    used: "Where to estimate your tax",
    period: "Page updated June 27, 2026",
    why: "Estimates the federal income tax taken from your pay. Our calculator works before tax.",
    checked: "2026-10-04",
  },
} as const satisfies Record<string, Source>;
export type SourceKey = keyof typeof toolSources;
