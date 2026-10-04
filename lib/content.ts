import type { ToolId } from "./catalog";
import { eiaPeriodLabel, eiaReleaseLabel } from "./eia-period";
import gasSnapshot from "../data/eia-gasoline-weekly.json";
import { longDate } from "./catalog";
export const sourceRegistry = [
  {
    org: "U.S. Energy Information Administration",
    title: "Electric Power Monthly, Table 5.6.A",
    url: "https://www.eia.gov/electricity/monthly/",
    used: "Electricity state benchmarks",
    period: `${eiaPeriodLabel} · released ${eiaReleaseLabel}`,
    why: "Residential electricity prices for all states, D.C., and the U.S. average. Preliminary monthly data; not an individual utility tariff.",
    checked: "2026-09-26",
  },
  {
    org: "U.S. Energy Information Administration",
    title: "Measuring electricity",
    url: "https://www.eia.gov/energyexplained/electricity/measuring-electricity.php",
    used: "Wattage and energy methodology",
    period: "Undated reference",
    why: "Explains watts, kilowatts, and kilowatt-hours. Supports the conversion from power and operating time to energy.",
    checked: "2026-09-05",
  },
  {
    org: "Federal Trade Commission",
    title: "How to use the EnergyGuide label",
    url: "https://consumer.ftc.gov/articles/how-use-energyguide-label-shop-home-appliances",
    used: "Annual-kWh appliance model",
    period: "August 2022",
    why: "Explains estimated annual usage and why actual operating costs vary. Our tool applies your rate to label kWh.",
    checked: "2026-09-05",
  },
  {
    org: "HUD USER",
    title: "Worst Case Housing Needs — definitions",
    url: "https://www.huduser.gov/portal/worstcase.html",
    used: "Rent affordability context",
    period: "Undated definitions",
    why: "HUD describes housing cost burdens of 30 to 50 percent of income as moderate and above 50 percent as severe. We use 30% as a comparison benchmark, not a legal limit or eligibility rule.",
    checked: "2026-09-23",
  },
  {
    org: "AAA",
    title: "Your Driving Costs 2025 fact sheet",
    url: "https://newsroom.aaa.com/asset/2025-your-driving-cost-fact-sheet/",
    used: "Vehicle categories and optional wear benchmark",
    period: "September 16, 2025",
    why: "Fuel, maintenance, insurance, taxes, depreciation, and financing are distinct ownership costs. The 11.04¢/mile maintenance, repair, and tire reference models new vehicles over five years / 75,000 miles.",
    checked: "2026-09-05",
  },
  {
    org: "Internal Revenue Service",
    title: "Standard mileage rates",
    url: "https://www.irs.gov/tax-professionals/standard-mileage-rates",
    used: "Commute limitations; gas money guide",
    period:
      "Live reference table; for July 1 to December 31, 2026 (IR-2026-29): 76 cents a mile for business, 23.5 cents for medical or military moving, 14 cents for charity. Page updated July 28, 2026",
    why: "Tax mileage rates serve specified tax purposes. We do not use the business mileage rate as your literal commute expense or as the cost of a trip’s gas.",
    checked: "2026-09-27",
  },
  {
    org: "Internal Revenue Service",
    title: "IRS: 2026 commuter-benefit limits",
    url: "https://www.irs.gov/pub/irs-drop/rp-25-32.pdf",
    used: "Commuter-benefit guide",
    period:
      "Revenue Procedure 2025-32, section 4.16, PDF page 19. Released October 9, 2025; U.S. federal limits for tax years beginning in 2026: $340 per month for combined transit and commuter-highway-vehicle transportation, separately $340 for qualified parking.",
    why: "Supports the guide’s federal benefit explanation and separately identified derivations; does not add tax calculations to the commute tool.",
    checked: "2026-09-12",
  },
  {
    org: "Internal Revenue Service",
    title: "IRS: Employer’s Tax Guide to Fringe Benefits",
    url: "https://www.irs.gov/publications/p15b",
    used: "Commuter-benefit guide",
    period:
      "Publication 15-B, 2026 edition, posted December 23, 2025. Table 2-1 and Qualified Transportation Benefits explain U.S. federal exclusions and compensation reduction agreements. Eligibility and plan requirements still apply.",
    why: "Supports the guide’s federal benefit explanation and separately identified derivations; does not add tax calculations to the commute tool.",
    checked: "2026-09-12",
  },
  {
    org: "U.S. federal law · Cornell LII",
    title: "Federal law: qualified transportation benefits",
    url: "https://www.law.cornell.edu/uscode/text/26/132",
    used: "Commuter-benefit guide",
    period:
      "26 U.S.C. section 132(f)(1), (2), (4), (5) and (6), reproduced by Cornell LII. Current statutory text checked September 12, 2026; amendment history includes July 4, 2025. Definitions and combined-benefit rules only; use the IRS 2026 release for indexed dollar limits.",
    why: "Supports the guide’s federal benefit explanation and separately identified derivations; does not add tax calculations to the commute tool.",
    checked: "2026-09-12",
  },
  {
    org: "Internal Revenue Service",
    title: "IRS: how marginal income-tax brackets work",
    url: "https://www.irs.gov/filing/federal-income-tax-rates-and-brackets",
    used: "Commuter-benefit guide",
    period:
      "Undated explanatory text, checked September 12, 2026. Used only for the U.S. federal marginal-tax concept. The older numeric tables on this page are not used as 2026 thresholds.",
    why: "Supports the guide’s federal benefit explanation and separately identified derivations; does not add tax calculations to the commute tool.",
    checked: "2026-09-12",
  },
  {
    org: "Internal Revenue Service",
    title: "IRS: 2026 employee payroll taxes",
    url: "https://www.irs.gov/publications/p15",
    used: "Commuter-benefit guide",
    period:
      "Publication 15, 2026 edition, posted December 17, 2025; section 7. U.S. employee Social Security: 6.2%, taxable-wage limit $184,500. Regular employee Medicare: 1.45%, no wage-base limit. The section also explains Additional Medicare Tax withholding.",
    why: "Supports the guide’s federal benefit explanation and separately identified derivations; does not add tax calculations to the commute tool.",
    checked: "2026-09-12",
  },
  {
    org: "Social Security Administration",
    title: "Social Security Administration: annual taxable maximum",
    url: "https://www.ssa.gov/OACT/COLA/cbb.html",
    used: "Commuter-benefit guide",
    period:
      "Undated current reference checked September 12, 2026; explicit 2026 U.S. data. The annual Social Security taxable maximum is $184,500. Supports the limitation when wages remain above the maximum with and without an election.",
    why: "Supports the guide’s federal benefit explanation and separately identified derivations; does not add tax calculations to the commute tool.",
    checked: "2026-09-12",
  },
  {
    org: "U.S. federal law · Cornell LII",
    title: "Federal regulation: elections, carryover and refunds",
    url: "https://www.law.cornell.edu/cfr/text/26/1.132-9",
    used: "Commuter-benefit guide",
    period:
      "26 CFR section 1.132-9, Q&A 9, 14(b)–(d) and 15, reproduced by Cornell LII. Regulation dated January 11, 2001; amendment history through October 20, 2006. Current text checked September 12, 2026. Historical dollar examples are not used as current limits.",
    why: "Supports the guide’s federal benefit explanation and separately identified derivations; does not add tax calculations to the commute tool.",
    checked: "2026-09-12",
  },
  {
    org: "Internal Revenue Service",
    title: "IRS: withholding and estimated tax for 2026",
    url: "https://www.irs.gov/publications/p505",
    used: "Commuter-benefit guide",
    period:
      "Publication 505, 2026 edition, posted April 3, 2026. Introduction, Expected Taxable Income and Expected Taxes and Credits explain payment reconciliation and U.S. federal tax estimation.",
    why: "Supports the guide’s federal benefit explanation and separately identified derivations; does not add tax calculations to the commute tool.",
    checked: "2026-09-12",
  },
  {
    org: "Internal Revenue Service",
    title: "IRS: the increase from the 2025 to 2026 limits",
    url: "https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill",
    used: "Commuter-benefit guide",
    period:
      "IR-2025-103, October 9, 2025. U.S. federal monthly commuter-benefit and parking limits increase to $340 for 2026, up $15 from 2025. The $180 twelve-month difference is derived exclusion capacity, not tax savings. Checked September 12, 2026.",
    why: "Supports the guide’s federal benefit explanation and separately identified derivations; does not add tax calculations to the commute tool.",
    checked: "2026-09-12",
  },
  {
    org: "U.S. Energy Information Administration",
    title: "EIA: Electric Power Monthly, Table 5.6.A",
    url: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a",
    used: "Electricity rate increases guide",
    period:
      "June 2026 versus June 2025 residential columns, cents/kWh. Released August 26, 2026; preliminary. All 50 state rows checked September 13, 2026. Percentages and constant-use costs are calculated from printed prices.",
    why: "Supports the named data or definition; benchmark comparisons do not establish a personal utility tariff.",
    checked: "2026-09-13",
  },
  {
    org: "U.S. Energy Information Administration",
    title: "EIA: Factors affecting electricity prices",
    url: "https://www.eia.gov/energyexplained/electricity/prices-and-factors-affecting-prices.php",
    used: "Electricity rate increases guide",
    period:
      "Undated explanation, checked September 13, 2026. General price drivers, Hawaii's petroleum dependence and time-of-day pricing. Its annual price statistics are not used here.",
    why: "Supports the named data or definition; benchmark comparisons do not establish a personal utility tariff.",
    checked: "2026-09-13",
  },
  {
    org: "U.S. Energy Information Administration",
    title: "EIA: Electricity Monthly Update",
    url: "https://www.eia.gov/electricity/monthly/update/print-version.php",
    used: "Electricity rate increases guide",
    period:
      "June 2026 data, released August 26; checked September 13. Describes the revenue-per-kWh proxy. Its all-sector state ranking is separate from this residential ranking.",
    why: "Supports the named data or definition; benchmark comparisons do not establish a personal utility tariff.",
    checked: "2026-09-13",
  },
  {
    org: "U.S. Energy Information Administration",
    title: "EIA: Table 5.6.B, year-to-date residential prices",
    url: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_b",
    used: "Electricity rate increases guide",
    period:
      "January–June 2026 versus January–June 2025, released August 26, 2026; preliminary. The five June leaders and U.S. row checked September 13. These six-month aggregate prices are not June-only or full-year averages.",
    why: "Supports the named data or definition; benchmark comparisons do not establish a personal utility tariff.",
    checked: "2026-09-13",
  },
  {
    org: "U.S. Energy Information Administration",
    title: "EIA: Tariff definition",
    url: "https://www.eia.gov/tools/glossary/index.php?id=T",
    used: "Electricity rate increases guide",
    period:
      "Undated glossary checked September 13, 2026. Tariff means published rate schedules and general service terms and conditions.",
    why: "Supports the named data or definition; benchmark comparisons do not establish a personal utility tariff.",
    checked: "2026-09-13",
  },
  {
    org: "U.S. Department of Energy",
    title: "U.S. Department of Energy: Evaluating your utility rate options",
    url: "https://www.energy.gov/cmei/femp/evaluating-your-utility-rate-options",
    used: "Electricity rate increases guide",
    period:
      "Current page checked September 13, 2026. FEMP guidance addresses federal facilities; used only for definitions of energy, fixed and demand charges and separate supply/delivery bills. No residential prevalence or savings claim is drawn from it.",
    why: "Supports the named data or definition; benchmark comparisons do not establish a personal utility tariff.",
    checked: "2026-09-13",
  },
  {
    org: "FTC",
    title: "FTC: EnergyGuide labeling FAQs for manufacturers",
    url: "https://www.ftc.gov/business-guidance/resources/energyguide-labeling-faqs-appliance-manufacturers",
    used: "EnergyGuide and refrigerator cost guide",
    period:
      "May 2013 page, checked September 16, 2026. DOE test-procedure basis; not a claim that old reference prices are current.",
    why: "Supports the stated input guidance and limitations; examples are illustrative, not population averages.",
    checked: "2026-09-16",
  },
  {
    org: "ENERGY STAR",
    title: "ENERGY STAR: Refrigerator model listings",
    url: "https://www.energystar.gov/most-efficient/me-certified-refrigerators/results?is_most_efficient_filter=Most+Efficient",
    used: "EnergyGuide and refrigerator cost guide",
    period:
      "Inspected listings identify Most Efficient 2025; checked September 16, 2026. Model, configuration, capacity and annual-kWh fields, not a 2026 market average.",
    why: "Supports the stated input guidance and limitations; examples are illustrative, not population averages.",
    checked: "2026-09-16",
  },
  {
    org: "DOE",
    title: "DOE: Refrigerator and freezer energy-rating search resource",
    url: "https://www.energy.gov/cmei/scep/wap/articles/refrigerator-and-freezer-energy-rating-online-search-tool",
    used: "EnergyGuide and refrigerator cost guide",
    period:
      "November 10, 2023 resource description, checked September 16, 2026. Limited model coverage; no individual model lookup result is asserted here.",
    why: "Supports the stated input guidance and limitations; examples are illustrative, not population averages.",
    checked: "2026-09-16",
  },
  {
    org: "GE Appliances",
    title: "GE Appliances: Refrigerator run-time guidance",
    url: "https://products.geappliances.com/appliance/gea-support-search-content?contentId=19194",
    used: "EnergyGuide and refrigerator cost guide",
    period:
      "Undated manufacturer guidance, checked September 16, 2026. Operating variation; not a universal duty-cycle rule.",
    why: "Supports the stated input guidance and limitations; examples are illustrative, not population averages.",
    checked: "2026-09-16",
  },
  {
    org: "DOE",
    title: "DOE: Real-world energy consumption and test procedures",
    url: "https://www1.eere.energy.gov/buildings/pdfs/real_world_energy_comparison.pdf",
    used: "EnergyGuide and refrigerator cost guide",
    period:
      "September 26, 2011 field study; sections 11–12, printed pages 25–37. Checked September 16, 2026. Historical measurement context, not current population averages or a universal seasonal adjustment.",
    why: "Supports the stated input guidance and limitations; examples are illustrative, not population averages.",
    checked: "2026-09-16",
  },
  {
    org: "GE Appliances",
    title: "GE Appliances: Refrigerator location requirements",
    url: "https://products.geappliances.com/appliance/gea-support-search-content?contentId=16910",
    used: "EnergyGuide and refrigerator cost guide",
    period:
      "Undated manufacturer guidance, checked September 16, 2026. Model-specific installation conditions; no generalized garage-cost multiplier.",
    why: "Supports the stated input guidance and limitations; examples are illustrative, not population averages.",
    checked: "2026-09-16",
  },
  {
    org: "Federal Trade Commission",
    title: "Warranties",
    url: "https://consumer.ftc.gov/articles/warranties",
    used: "Appliance repair versus replacement guide",
    period: "July 2023",
    why: "Written warranty coverage, receipts and the distinction between warranties and service contracts.",
    checked: "2026-09-16",
  },
  {
    org: "ENERGY STAR",
    title: "Rebate finder",
    url: "https://www.energystar.gov/rebate-finder",
    used: "Appliance repair versus replacement guide",
    period: "Live lookup; no individual rebate asserted",
    why: "Helps readers find offers to verify before treating rebates as available funds.",
    checked: "2026-09-16",
  },
  {
    org: "ENERGY STAR",
    title: "Refrigerators",
    url: "https://www.energystar.gov/products/refrigerators",
    used: "Appliance repair versus replacement guide",
    period: "Undated buying guidance",
    why: "Recycling and retailer pickup guidance; generic savings and lifespan figures are not adopted.",
    checked: "2026-09-16",
  },
  {
    org: "Massachusetts Legislature",
    title: "Massachusetts General Laws: Chapter 186, Section 15B",
    url: "https://malegislature.gov/Laws/GeneralLaws/PartII/TitleI/Chapter186/Section15b",
    used: "Boston move-in guide",
    period: "Current statutory text",
    why: "Current upfront-payment categories, deposit and receipt rules; current subsection (1)(b) effective August 1, 2025. Checked September 17, 2026. This guide models a conventional cash deposit.",
    checked: "2026-09-17",
  },
  {
    org: "Massachusetts Legislature",
    title: "Massachusetts General Laws: Chapter 112, Section 87DDD 1/2",
    url: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXVI/Chapter112/Section87DDD%201~2",
    used: "Boston move-in guide",
    period: "Current statutory text",
    why: "Broker-fee responsibility follows the party that originally engaged and contracted with the broker. Current text effective August 1, 2025; checked September 17, 2026.",
    checked: "2026-09-17",
  },
  {
    org: "City of Boston",
    title: "City of Boston: broker-fee notice",
    url: "https://www.boston.gov/sites/default/files/file/2025/08/BrokersFees_flyer.pdf",
    used: "Boston move-in guide",
    period: "August 2025 notice",
    why: "August 2025 notice explains landlord-hired and tenant-hired brokers and keeping agreements. Checked September 17, 2026.",
    checked: "2026-09-17",
  },
  {
    org: "City of Seattle",
    title: "City of Seattle: Move-In Charges",
    url: "https://seattle.gov/construction-and-inspections/codes/common-code-questions/move-in-charges",
    used: "Seattle move-in guide",
    period: "Official guidance and enacted legislation",
    why: "Current city move-in guidance; checked September 17, 2026.",
    checked: "2026-09-17",
  },
  {
    org: "City of Seattle",
    title: "Seattle City Council: Ordinance 125222 (CB 118817)",
    url: "https://seattle.legistar.com/LegislationDetail.aspx?FullText=1&GUID=82C13565-CE5C-4B57-9A82-94A1F260C3F7&ID=2844101&Options=&Search=",
    used: "Seattle move-in guide",
    period: "Official guidance and enacted legislation",
    why: "Sections 7.24.035, 7.24.036 and 7.24.038 as enacted; relevant provisions cross-checked with current indexed code September 17, 2026.",
    checked: "2026-09-17",
  },
  {
    org: "Washington Legislature",
    title: "Washington Legislature: RCW 59.18.610",
    url: "https://app.leg.wa.gov/RCW/default.aspx?cite=59.18.610",
    used: "Seattle move-in guide",
    period: "Official guidance and enacted legislation",
    why: "Written requests and signed schedules; state schedule differs from Seattle. Text checked September 17, 2026.",
    checked: "2026-09-17",
  },
  {
    org: "City of Seattle",
    title: "Seattle City Council: Ordinance 127497 (CB 121254)",
    url: "https://seattle.legistar.com/LegislationDetail.aspx?FullText=1&GUID=8C1A5166-A0FD-495C-A90A-F04339929D7D&ID=8135103",
    used: "Seattle move-in guide",
    period: "Official guidance and enacted legislation",
    why: "New fee provisions effective July 1, 2027; checked September 17, 2026.",
    checked: "2026-09-17",
  },
  {
    org: "City of Seattle",
    title: "City of Seattle: Renting in Seattle",
    url: "https://www.seattle.gov/rentinginseattle",
    used: "Seattle move-in guide",
    period: "Official guidance and enacted legislation",
    why: "Renter assistance and effective-date guidance; checked September 17, 2026.",
    checked: "2026-09-17",
  }, // Week 01 (trip gas cost). Appended so earlier sourceIndexes keep their positions.
  {
    org: "U.S. Energy Information Administration",
    title: "Gasoline and Diesel Fuel Update: regular gasoline, weekly",
    url: "https://www.eia.gov/petroleum/gasdiesel/",
    used: "Trip gas cost calculator opening price; trip guides",
    period: `Week of ${longDate(gasSnapshot.sourcePeriod)} · released ${longDate(gasSnapshot.lastUpdated)} · next release ${longDate(gasSnapshot.nextRelease)}`,
    why: "Weekly average retail price of regular gasoline, all taxes included, for the U.S., nine regions, nine states and ten cities. An area average, not the price at a station or a forecast.",
    checked: gasSnapshot.retrievedAt,
  },
  {
    org: "FuelEconomy.gov (U.S. Department of Energy and EPA)",
    title: "Driving more efficiently",
    url: "https://www.fueleconomy.gov/feg/driveHabits.jsp",
    used: "Trip gas cost limits; driving-speed guide",
    period: "Current page (undated)",
    why: "Aggressive driving can lower gas mileage by roughly 15% to 30% at highway speeds; slowing down 5 to 10 mph is shown as a 7% to 14% fuel economy benefit; a large roof-top cargo box can cut fuel economy by around 10% to 25% at 65 to 75 mph. Estimates for typical vehicles, not a measurement of yours.",
    checked: "2026-09-27",
  },
  {
    org: "FuelEconomy.gov (U.S. Department of Energy and EPA)",
    title: "Find and compare cars",
    url: "https://www.fueleconomy.gov/feg/findacar.shtml",
    used: "Where to find your car’s MPG",
    period: "Live lookup of EPA fuel economy ratings",
    why: "EPA city, highway and combined MPG by model year, make and model. A rating for comparison; your MPG on a given trip can differ.",
    checked: "2026-09-27",
  },
  {
    org: "U.S. Department of Energy, Alternative Fuels Data Center",
    title: "Fuel economy at various driving speeds",
    url: "https://afdc.energy.gov/data/10312",
    used: "Driving-speed guide",
    period:
      "Oak Ridge National Laboratory, Transportation Energy Data Book #39, Table 4.33; worksheet last updated May 2021",
    why: "Modeled MPG for a midsize conventional gasoline car: 43 at 45 mph, 45 at 55, 38 at 65 and 32 at 75 (Argonne Autonomie model). A model of one car type, not a measurement of every vehicle.",
    checked: "2026-09-27",
  },
  {
    org: "Federal Highway Administration",
    title: "Route Log and Finder List, Table 1: Main Routes of the Interstate System",
    url: "https://www.fhwa.dot.gov/planning/national_highway_system/interstate_highway_system/routefinder/table01.cfm",
    used: "Cross-country driving cost and drive-or-fly guides",
    period: "Routes as of December 31, 2025; page updated March 10, 2026",
    why: "Official lengths of Interstate routes, for example I-80 at 2,891.59 miles, I-40 at 2,552.90 miles and I-10 at 2,457.62 miles. Route lengths, not door-to-door trip distances.",
    checked: "2026-10-04",
  },
  {
    org: "Bureau of Transportation Statistics",
    title: "Second Quarter 2026 Average Air Fare Increased 2.0% from First Quarter 2026",
    url: "https://www.bts.gov/newsroom/second-quarter-2026-average-air-fare-increased-20-first-quarter-2026",
    used: "Drive-or-fly guide",
    period:
      "Second quarter 2026; BTS 26-73, dated September 29, 2026 (revises the September 25 release after carriers re-submitted data); next release on or around January 8, 2027",
    why: "Average U.S. domestic itinerary fare of $445 ($549 for round trips, $312 for one-way trips), including taxes and required fees but not bag, seat or other optional fees. A national average, not the fare for any route.",
    checked: "2026-10-04",
  }, // Week 02 (salary to hourly). Appended so earlier sourceIndexes keep their positions.
  {
    org: "U.S. Department of Labor, Wage and Hour Division",
    title: "Overtime Pay",
    url: "https://www.dol.gov/agencies/whd/overtime",
    used: "Salary to hourly calculator overtime option; pay guides",
    period: "Current page (undated); Fair Labor Standards Act",
    why: "Unless exempt, covered employees get overtime for hours over 40 in a workweek at not less than time and one-half their regular rate; a workweek is a fixed, recurring 168 hours; hours can’t be averaged over two or more weeks; no overtime is required for weekends or holidays as such. Federal rule only; it doesn’t say who is exempt in a given job.",
    checked: "2026-10-04",
  },
  {
    org: "U.S. Department of Labor, Wage and Hour Division",
    title: "Earnings thresholds for the Executive, Administrative, and Professional exemption",
    url: "https://www.dol.gov/agencies/whd/overtime/salary-levels",
    used: "Salary to hourly calculator; hourly-vs-salary and $60,000 guides",
    period: "Current page (undated)",
    why: "Standard salary level of $684 a week ($35,568 a year); $107,432 a year for highly compensated employees; $27.63 an hour for computer employees paid hourly. A salary level is one requirement for exemption, not the whole test.",
    checked: "2026-10-04",
  },
  {
    org: "U.S. Department of Labor, Wage and Hour Division",
    title:
      "Fact Sheet #17A: Exemption for Executive, Administrative, Professional, Computer & Outside Sales Employees",
    url: "https://www.dol.gov/agencies/whd/fact-sheets/17a-overtime",
    used: "Hourly-vs-salary and $60,000 guides",
    period: "Revised September 2019",
    why: "To be exempt, employees generally must meet job-duties tests and be paid on a salary basis of at least $684 a week; job titles don’t decide exempt status. General information; the regulations (29 CFR Part 541) govern.",
    checked: "2026-10-04",
  },
  {
    org: "U.S. Department of Labor, Wage and Hour Division",
    title: "Minimum Wage",
    url: "https://www.dol.gov/agencies/whd/minimum-wage",
    used: "$20-an-hour and hourly-vs-salary guides",
    period: "Federal minimum wage effective July 24, 2009",
    why: "The federal minimum wage is $7.25 an hour; many states have their own minimum wage laws, and employers must comply with both. We don’t list state rates.",
    checked: "2026-10-04",
  },
  {
    org: "U.S. Office of Personnel Management",
    title: "Computing Hourly Rates of Pay Using the 2,087-Hour Divisor",
    url: "https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/",
    used: "Salary to hourly methodology; work-hours guide",
    period: "Current fact sheet (undated); 5 U.S.C. 5504(b)",
    why: "Federal employees’ hourly rate is annual basic pay divided by 2,087 hours, the average number of work hours in a calendar year over the 28-year calendar cycle (a 1981 GAO study). A federal pay rule, not a rule for private employers.",
    checked: "2026-10-04",
  },
  {
    org: "U.S. Office of Personnel Management",
    title: "Federal Holidays: 2027 and 2028 Holiday Schedules",
    url: "https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/",
    used: "Work-hours guide",
    period: "2027 and 2028 schedules; 5 U.S.C. 6103",
    why: "Eleven federal holidays on the 2027 schedule, and New Year’s Day 2028 observed on Friday, December 31, 2027, on the 2028 schedule, with the dates most federal employees observe when a holiday falls on a weekend. Private employers set their own paid holidays.",
    checked: "2026-10-04",
  },
  {
    org: "Internal Revenue Service",
    title: "Tax Withholding Estimator",
    url: "https://www.irs.gov/individuals/tax-withholding-estimator",
    used: "Salary to hourly calculator (where to estimate tax)",
    period: "Page last reviewed or updated June 27, 2026",
    why: "Estimates the federal income tax an employer should withhold from W-2 pay. We don’t estimate taxes; this is where to do it.",
    checked: "2026-10-04",
  },
  {
    org: "U.S. Department of Labor",
    title: "Full-Time Employment",
    url: "https://www.dol.gov/general/topic/workhours/full-time",
    used: "Work-hours guide",
    period: "Current page (undated)",
    why: "The FLSA doesn’t define full-time or part-time employment; it is generally for the employer to decide. Says nothing about how many hours a year full-time means.",
    checked: "2026-10-04",
  },
  {
    org: "U.S. Department of Labor",
    title: "Vacation Leave",
    url: "https://www.dol.gov/general/topic/workhours/vacation_leave",
    used: "Pay guides (paid weeks and paid time off)",
    period: "Current page (undated)",
    why: "The FLSA doesn’t require payment for time not worked, such as vacations, sick leave or federal or other holidays; these are matters of agreement between employer and employee. Federal rule only.",
    checked: "2026-10-04",
  },
  {
    org: "Internal Revenue Service",
    title: "Identifying full-time employees",
    url: "https://www.irs.gov/affordable-care-act/employers/identifying-full-time-employees",
    used: "Work-hours guide",
    period: "Page last reviewed or updated September 14, 2026",
    why: "For the Affordable Care Act’s employer shared responsibility provisions, a full-time employee averages at least 30 hours of service a week, or 130 hours a month. A definition for that tax rule only, not a general definition of full-time work.",
    checked: "2026-10-04",
  },
  {
    org: "U.S. Bureau of Labor Statistics",
    title:
      "Employment Situation, Table B-2: Average weekly hours of all employees on private nonfarm payrolls",
    url: "https://www.bls.gov/news.release/empsit.t18.htm",
    used: "Work-hours guide",
    period: "September 2026 (preliminary); page last modified October 2, 2026",
    why: "Average weekly hours, seasonally adjusted: 34.4 total private, 40.6 manufacturing, 30.6 retail trade, 25.5 leisure and hospitality. Averages for groups of jobs, revised monthly; not anyone’s schedule.",
    checked: "2026-10-04",
  },
  {
    org: "Internal Revenue Service",
    title: "Publication 15 (2026), (Circular E), Employer’s Tax Guide",
    url: "https://www.irs.gov/publications/p15",
    used: "Hourly-vs-salary guide",
    period: "2026 edition, section 5 (Wages and Other Compensation)",
    why: "Wages subject to federal employment taxes include all pay for services, including salaries, and it doesn’t matter how the pay is measured or made. Supports that pay type alone doesn’t change the tax; not a tax estimate.",
    checked: "2026-10-04",
  },
  {
    org: "Internal Revenue Service",
    title: "What to know about the No Tax on Overtime deduction",
    url: "https://www.irs.gov/newsroom/what-to-know-about-the-no-tax-on-overtime-deduction",
    used: "$20-an-hour and hourly-vs-salary guides",
    period: "Page last reviewed or updated September 10, 2026",
    why: "Qualified overtime compensation above the regular rate may be deducted; up to $12,500 ($25,000 filing jointly); phases out above $150,000 MAGI ($300,000 jointly). Not applied in any calculation.",
    checked: "2026-10-04",
  },
  {
    org: "Internal Revenue Service",
    title:
      "Treasury, IRS issue FAQs on the deduction for qualified overtime compensation (IR-2026-10)",
    url: "https://www.irs.gov/newsroom/treasury-irs-issue-faqs-to-address-the-new-deduction-for-qualified-overtime-compensation-under-the-one-big-beautiful-bill",
    used: "$20-an-hour and hourly-vs-salary guides",
    period: "News release IR-2026-10, January 2026; tax years 2025 through 2028",
    why: "For tax years 2025 through 2028, the amount above the regular rate (generally the half of time and a half) may be deducted. A temporary rule; revisit before 2029.",
    checked: "2026-10-04",
  },
];
export const toolContent: Record<
  ToolId,
  {
    intro: string;
    guideTitle: string;
    guide: string[];
    formula: string[];
    assumptions: string[];
    faq: { q: string; a: string }[];
    sourceIndexes: number[];
    related: ToolId;
    relatedCopy: string;
  }
> = {
  car: {
    intro:
      "Compare the full financial picture of repairing your current car and buying a replacement over the same period.",
    guideTitle: "A repair quote is only one part of the decision.",
    guide: [
      "A repair can look expensive next to a car’s current value and still cost less than replacing it. Compare both paths over the same years, including fuel, maintenance, insurance, financing interest, and what each car may be worth at the end.",
      "Get a written repair quote, a realistic sale or trade-in offer, and an insurance quote for the replacement. Resale estimates are uncertain. Try a less favorable outcome in the sensitivity section before relying on the difference.",
      "The tool models net comparison costs. Selling your current vehicle is credited only to replacement, while both paths subtract their ending vehicle values. Negative net costs can occur; they are not a prediction of positive cash flow.",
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
        a: "That percentage is context, not a decision rule. Replacement also brings purchase costs, insurance changes, financing, and depreciation. Compare both paths over the same time.",
      },
      {
        q: "Why is the result different from a monthly payment comparison?",
        a: "A loan payment mixes principal and interest. This comparison already counts the purchase price and separately adds only interest through the selected years.",
      },
      {
        q: "What if I do not know resale values?",
        a: "Use a cautious personal estimate, mark it as uncertain, and compare another scenario. The result may be sensitive to these values.",
      },
    ],
    sourceIndexes: [4],
    related: "commute",
    relatedCopy: "Keeping the car? See what your work commute costs each year.",
  },
  rent: {
    intro:
      "Find a realistic monthly rent benchmark and the cash you’ll need before move-in, in one place.",
    guideTitle: "A rent you can cover is different from a move you can fund.",
    guide: [
      "Income percentages make a useful starting comparison, but your take-home pay and existing commitments determine the room in your monthly budget. Include tenant-paid utilities, renters insurance, parking, and other recurring housing costs.",
      "Move-in cash follows a different calendar. A deposit, application fee, last month’s rent, moving truck, and utility setup may all be due before your first regular monthly payment. Enter each amount from your actual lease or estimate.",
      "Ask which fees are refundable, which credits apply before move-in, and whether rent is prorated. This tool does not assume security-deposit laws or decide which charges a landlord may legally collect.",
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
        a: "Our total-housing comparison includes the non-rent housing expenses you enter, so the rent-only amount is lower than 30% of income when those expenses are present.",
      },
      {
        q: "Can I leave take-home income blank?",
        a: "Yes. You will still see income-based benchmarks and move-in cash. Cash-flow results remain unavailable until you enter take-home income.",
      },
      {
        q: "What does the cash-flow ceiling mean?",
        a: "It is what remains for rent after the specific commitments you entered. It is not a recommended rent, and omitted expenses can make it too optimistic.",
      },
    ],
    sourceIndexes: [3],
    related: "commute",
    relatedCopy: "Moving farther away to save on rent? Check the commute cost first.",
  },
  electricity: {
    intro:
      "See what your appliances cost to run, compare energy use, and put your own electricity rate to work.",
    guideTitle: "Choose the right model before trusting the number.",
    guide: [
      "Wattage describes power at a point in time. Energy depends on how long that power is drawn. A constant-wattage device fits the watts-times-hours model; a refrigerator that cycles on and off often does not.",
      "For an EnergyGuide label, enter annual kWh rather than its printed annual dollars. The label’s dollar estimate uses a reference energy price. Applying your own bill rate to its kWh makes the estimate more relevant to you.",
      "A whole-home list is a sum of the appliances you entered. It is not a complete bill forecast. Unlisted devices, standby use, fixed charges, taxes, tiered rates, and time-of-use pricing can explain the difference.",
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
        q: "Should I run a refrigerator at its wattage for 24 hours?",
        a: "Usually that would overstate constant power draw because the compressor cycles. Use annual label kWh or a suitable electricity meter measurement when possible.",
      },
      {
        q: "Where do I find my electricity rate?",
        a: "Your bill may show a price per kWh or energy charges and kWh used. Use an all-in variable rate that matches the charges you want to model; fixed monthly charges are excluded.",
      },
      {
        q: "Why do monthly and weekly schedules differ?",
        a: "An explicit 30-day monthly schedule repeats 12 times. A weekly schedule averages over a 365.2425-day year. Choose the convention that best describes your usage.",
      },
    ],
    sourceIndexes: [0, 1, 2],
    related: "rent",
    relatedCopy: "Planning a move? Include utilities in your rent and move-in budget.",
  },
  commute: {
    intro:
      "Compare office schedules with fuel, parking, tolls, vehicle wear, and the time you spend getting there.",
    guideTitle: "Your workweek has a travel budget.",
    guide: [
      "Fuel is only one part of commuting. Parking and tolls can outweigh gas, and a mileage-based maintenance allowance makes wear visible. The annual result reflects your office days and working weeks, not a generic five-day year.",
      "Time has value even when no bill arrives. Assign an hourly value if that helps you compare schedules, but keep it separate from cash expenses. The combined figure is a decision aid, not additional money leaving your bank account.",
      "For a job offer, enter the increase in take-home pay and the proposed office days. This isolates the schedule effect on the same route. To compare a different location, save a second scenario with that location’s distance, parking, and travel time.",
    ],
    formula: [
      "Office days/year = office days/week × working weeks/year. Annual miles = one-way distance × 2 × office days/year.",
      "Fuel = annual miles ÷ MPG × gas price. Parking and tolls = daily amount × office days/year. Wear allowance = annual miles × cost/mile.",
      "Direct annual cost = fuel + parking + tolls + wear − employer reimbursement, with reimbursement capped at modeled expenses.",
      "Annual commute hours = one-way minutes × 2 × office days/year ÷ 60. Time value = annual hours × assigned hourly value.",
    ],
    assumptions: [
      "Working weeks, gas price, and default usage values are examples. Replace them with your own data. The default $0.10/mile wear amount is illustrative; AAA’s optional 2025 reference is $0.1104/mile for new vehicles.",
      "The model excludes fixed insurance, financing, depreciation, lunch, childcare, and tax consequences. Wear is an allowance, not an immediate out-of-pocket bill.",
      "Employer benefit is an annual reimbursement, held constant across office-day scenarios and capped at modeled cost. Unused benefit is reported; no cash surplus is assumed.",
      "Transit comparison uses 12 monthly fares and the same annual office days for travel time. No employer reimbursement is assumed for transit. Job-offer income is an after-tax estimate.",
    ],
    faq: [
      {
        q: "Why not just use the IRS mileage rate?",
        a: "That rate is designed for specified tax purposes. It is not a measurement of your fuel, parking, tolls, or commuting expenses.",
      },
      {
        q: "Are time costs included in the main number?",
        a: "No. Direct costs are the headline. The value you assign to commuting time is shown separately and then combined in a secondary comparison.",
      },
      {
        q: "Can I compare fully remote work?",
        a: "Yes. Choose zero office days. The modeled trip costs and commute time become zero; this does not estimate home-office expenses.",
      },
    ],
    sourceIndexes: [4, 5],
    related: "rent",
    relatedCopy: "Considering a place closer to work? See what rent fits your budget.",
  },
  trip: {
    intro:
      "Work out the gas for one trip from the miles, your car’s MPG and a dated EIA gas price, then split it between the people in the car.",
    guideTitle: "Gas money is easier to agree on before the drive.",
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
        a: "There is no rule; it is the group’s choice. Splitting among everyone treats the drive as shared travel. Letting passengers cover the gas recognizes that the driver supplies the car and its wear. The calculator shows both amounts side by side.",
      },
      {
        q: "Why not charge the IRS mileage rate?",
        a: "The IRS standard mileage rates are tax figures for business, medical, military moving and charity deductions. They are not what the gas for a trip costs. If your group also wants to share the wear on the car, agree on an amount openly; this calculator counts gas, tolls and parking only.",
      },
    ],
    sourceIndexes: [38, 40, 39, 5],
    related: "commute",
    relatedCopy: "Driving the same route every workday? See what the commute costs in a year.",
  },
  salary: {
    intro:
      "Convert pay between an hourly wage, a paycheck and a yearly salary, before tax, from the hours you work and the weeks you’re paid.",
    guideTitle: "A pay rate means little until the hours are fixed.",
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
    sourceIndexes: [44, 45, 46, 48, 50],
    related: "commute",
    relatedCopy:
      "Does the job come with a commute? See what it costs in a year, in money and time.",
  },
};
