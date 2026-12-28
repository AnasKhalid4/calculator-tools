import type { Guide } from "./guides";
import { D } from "./calculations/shared";
import { payrollTax } from "./commute-raise-guide";
import { money } from "./format";

const usd = (n: number) => money(n, 2);
const usd0 = (n: number) => money(n, 0);

// IRS monthly limits: Rev. Proc. 2026-35, section 3.18 (2027) and Rev. Proc. 2025-32 (2026).
export const limit2027 = 350;
export const limit2026 = 340;
export const savedOn = (amount: number, bracket: number) =>
  new D(amount).mul(new D(bracket).plus(payrollTax)).div(100).toNumber();
export const monthlyCosts = [100, 200, limit2027, limit2027 * 2];
export const benefitBrackets = [12, 22, 24];
const fullYear = savedOn(limit2027, 22) * 12;

export const commuterBenefitGuide: Guide = {
  slug: "commuter-benefit-pretax-savings",
  tool: "commute",
  title: "2027 Commuter Benefits: $350 Limit and What You’d Save",
  heading: "Commuter benefits in 2027: the $350 limit and what it saves you",
  description:
    "From January 1, 2027 you can pay for up to $350 a month of transit and $350 of parking before tax. See the savings by tax bracket and what counts.",
  intro: `From January 1, 2027, you can pay for up to $${limit2027} a month of transit, and another $${limit2027} a month of work parking, with money that hasn’t been taxed. In the 22% federal bracket, using the full transit limit saves about ${usd0(fullYear)} a year. Through December 31, 2026, each limit is $${limit2026}.`,
  quickAnswer: [
    `2027 limits: $${limit2027} a month for transit passes and vanpools together, and a separate $${limit2027} for parking. Both go up $${limit2027 - limit2026} from 2026.`,
    `You save your federal tax bracket plus 7.65% in payroll taxes on what you set aside. On $200 a month in the 22% bracket, that’s ${usd(savedOn(200, 22))} a month.`,
    "You still pay the fare. The benefit saves the tax on it, not the fare itself.",
    "It only works through an employer that offers it. Gas, tolls and ordinary ride-hailing don’t count.",
  ],
  cta: "Work out what my commute costs",
  ctaNote:
    "The calculator adds up your commute or transit fares. The tax savings are in the table below.",
  published: "2026-09-12",
  reviewed: "2026-12-28",
  introSourceIndexes: [0],
  image: {
    src: "/images/guides/commuter-benefit-pretax-savings.webp",
    width: 1672,
    height: 941,
    alt: "A commuter train at a platform with passengers walking alongside, a parking garage with a parked car, and a transit card, calculator and car key on a ledge in front.",
    caption: "Illustration. Transit and parking each have their own monthly limit.",
  },
  exampleId: "commuter-benefit",
  sections: [
    {
      id: "what-you-save",
      heading: "What you’d save each month",
      paragraphs: [
        "Money you set aside for commuting comes out of your pay before federal income tax, Social Security and Medicare. So your saving is your tax rate times the amount.",
      ],
      table: {
        caption: "Tax saved per month in 2027, by federal bracket",
        headers: ["You set aside", ...benefitBrackets.map((b) => `${b}% bracket`)],
        rows: monthlyCosts.map((amount) => [
          amount === limit2027 * 2
            ? `$${amount} (full transit and parking)`
            : amount === limit2027
              ? `$${amount} (one full limit)`
              : `$${amount}`,
          ...benefitBrackets.map((b) => usd(savedOn(amount, b))),
        ]),
        notes: [
          "Federal income tax at the bracket shown, plus 6.2% for Social Security and 1.45% for Medicare. If your state follows the federal rule, you save its income tax as well.",
          "If you earn more than $192,300 in 2027, the Social Security part stops applying above that amount, so you save 6.2 points less.",
        ],
      },
      sourceIndexes: [0, 1, 2],
    },
    {
      id: "what-counts",
      heading: "What counts and what doesn’t",
      paragraphs: ["Federal law is specific about this, and your employer’s plan can be narrower."],
      table: {
        caption: "Commuting costs you can and can’t pay before tax",
        headers: ["Cost", "Does it count?"],
        rows: [
          ["Bus, train, subway or ferry passes and fare cards", "Yes, within the transit limit."],
          [
            "Vanpool",
            "Yes, within the transit limit. The van needs seats for at least six adults besides the driver, and has to be used mostly for commuting.",
          ],
          [
            "Parking at or near work",
            "Yes, within the parking limit. Parking at a station or carpool lot you commute from counts too.",
          ],
          ["Parking where you live", "No."],
          ["Gas, tolls and car maintenance", "No."],
          ["Bike commuting", "No. Congress ended that exclusion for good in 2025."],
        ],
        notes: [],
      },
      sourceIndexes: [3, 2],
    },
    {
      id: "employer-money",
      heading: "If your employer pays part of it",
      paragraphs: [
        "Employer money is worth more to you than a tax saving, because you don’t pay that part of the fare at all. Take it first.",
        `Both share the same limit. If your employer gives you $100 a month for transit in 2027, you can set aside up to $${limit2027 - 100} more before tax.`,
      ],
      sourceIndexes: [2],
    },
    {
      id: "avoid-losing-money",
      heading: "How not to lose money on it",
      paragraphs: [
        "You choose the amount before the month starts. Money you don’t use can roll over to later months if your employer’s plan allows it. It can’t be paid back to you in cash, even if you leave the job.",
        "So set aside what you know you’ll spend, not the maximum:",
      ],
      checklist: [
        "Add up last month’s real fares or parking, and start there.",
        "Ask when changes have to be in, and set a reminder before a vacation or a schedule change.",
        "Spend the balance down before you change jobs.",
        "Ask about card or account fees. Even a few dollars a month eats into a small saving.",
      ],
      sourceIndexes: [4],
    },
    {
      id: "example",
      heading: "Example: a $200 monthly pass",
      paragraphs: [
        "Say your pass costs $200 a month, all year, and you’re in the 22% bracket. You set the money aside through work.",
      ],
      example: true,
      links: [
        {
          href: "/guides/salary-increase-vs-longer-commute",
          label: "See what a longer commute costs you",
        },
      ],
    },
  ],
  sources: [
    {
      title: "IRS: 2027 limits (Rev. Proc. 2026-35)",
      url: "https://www.irs.gov/pub/irs-drop/rp-26-35.pdf",
      context:
        "Section 3.18: $350 a month for transit passes and commuter vehicles together, and $350 for qualified parking, for tax years beginning in 2027. Checked December 28, 2026.",
    },
    {
      title: "Social Security Administration: tax rate and yearly limit",
      url: "https://www.ssa.gov/OACT/COLA/cbb.html",
      context:
        "Employees pay 6.2% on earnings up to $192,300 in 2027, plus 1.45% for Medicare. Checked December 28, 2026.",
    },
    {
      title: "IRS: Employer’s Tax Guide to Fringe Benefits (Publication 15-B)",
      url: "https://www.irs.gov/publications/p15b",
      context:
        "2026 edition: the $340 limits for 2026, how employer and employee money share them, and the end of the bicycle benefit. Checked December 28, 2026.",
    },
    {
      title: "Federal law: 26 U.S.C. 132(f)",
      url: "https://www.law.cornell.edu/uscode/text/26/132",
      context:
        "Definitions of transit passes, commuter vehicles and qualified parking, copied by Cornell Law School. Checked December 28, 2026.",
    },
    {
      title: "Federal rules: 26 CFR 1.132-9",
      url: "https://www.law.cornell.edu/cfr/text/26/1.132-9",
      context:
        "Choosing an amount in advance, carrying it over, and the ban on cash refunds. Checked December 28, 2026.",
    },
  ],
};
