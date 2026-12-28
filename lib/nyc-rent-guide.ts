import type { Guide } from "./guides";
import { rentDefault } from "./defaults";
import { calculateRent } from "./calculations/rent";
import { money } from "./format";

const usd0 = (n: number) => money(n, 0);

export const multiple = 40;
export const otherHousing = 170; // example: $150 of utilities and $20 of renters insurance
/** The engine's 30% line is the same test: 12 ÷ 40 = 0.30 of monthly income before tax. */
export const nycRent = (income: number, rent = 2100) =>
  calculateRent({
    ...rentDefault,
    income,
    incomePeriod: "annual",
    benchmark: 30,
    rent,
    utilities: 150,
    insurance: 20,
    takeHome: 5200,
    debt: 400,
    essentials: 1900,
    savings: 500,
    security: 0,
    proration: "full",
  });
export const incomes = [50000, 60000, 70000, 84000, 100000, 120000, 150000];
export const rents = [1500, 1800, 2100, 2500, 3000, 3500, 4000, 5000];
const base = nycRent(84000);

export const nycRentGuide: Guide = {
  slug: "nyc-rent-affordability-40x",
  tool: "rent",
  title: "How Much Rent Can You Afford in NYC? The 40x Rule",
  heading: "How much rent can you afford in NYC under the 40x rule?",
  description:
    "Divide your yearly income by 40. See the rent each salary passes at, the salary each rent needs, and what New York law lets a landlord charge you.",
  intro: `Divide your yearly income before tax by 40. On $84,000, that’s $2,100 a month. Some New York City landlords use this test to decide who can rent. No law requires it, and it ignores your utilities and your other bills. So check two things: the rent you’d pass at, and the rent you can live with.`,
  quickAnswer: [
    "$60,000 a year passes at $1,500 a month. $100,000 passes at $2,500. $120,000 passes at $3,000.",
    "Going the other way, every extra $100 of rent needs $4,000 more income a year.",
    "40 times the rent is the same line as 30% of your income before tax.",
    "An application can cost you $20 at most, for a credit and background check. A broker who works for the landlord can’t charge you a fee.",
  ],
  cta: "Check the rent I’d pass at",
  ctaNote:
    "Enter your yearly income, then add utilities and your other bills to see what you can live with.",
  published: "2026-09-23",
  reviewed: "2026-12-28",
  image: {
    src: "/images/guides/nyc-rent-affordability-40x.webp",
    alt: "A New York City brownstone street with a stoop, fire escapes and rooftop water towers, the Midtown skyline behind it, and in the foreground a hand signing a lease beside a calculator and a door key.",
    caption: "Illustration. The income test comes before the lease.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "rent-by-income",
      heading: "The rent each income passes at",
      paragraphs: [
        "The second column is the most rent you’d pass at. The third shows what 30% of your income leaves for rent once you pay for utilities and renters insurance yourself.",
      ],
      table: {
        caption: `Rent at 40x, and after $${otherHousing} a month of utilities and insurance`,
        headers: ["Yearly income", "Rent at 40x", "Rent that keeps all housing at 30%"],
        rows: incomes.map((income) => {
          const r = nycRent(income);
          return [usd0(income), usd0(r.benchmark), usd0(r.rentBenchmark)];
        }),
        notes: [
          "Rent at 40x = yearly income before tax ÷ 40. Applying with roommates? Ask whether the building adds your incomes together.",
        ],
      },
    },
    {
      id: "income-by-rent",
      heading: "The income each rent needs",
      paragraphs: ["Starting from a listing? Multiply the rent by 40."],
      table: {
        caption: "Yearly income a 40x test asks for",
        headers: ["Monthly rent", "Yearly income at 40x", "Per month before tax"],
        rows: rents.map((rent) => [
          usd0(rent),
          usd0(rent * multiple),
          usd0((rent * multiple) / 12),
        ]),
        notes: ["If the building uses a different multiple, the method is the same."],
      },
    },
    {
      id: "passing-vs-affording",
      heading: "Passing the test isn’t the same as affording it",
      paragraphs: [
        `Take someone who earns $84,000 and takes home $5,200 a month. They pay $400 toward debt, $1,900 for basics and save $500. With $${otherHousing} for utilities and insurance, that leaves ${usd0(base.cashFlow!)} for rent.`,
        `They pass at $2,100, but they’d have only ${usd0(base.remaining!)} a month left over. The landlord’s question is whether you’ll pay. Yours is whether you can still live. Run both before you apply.`,
      ],
      links: [
        {
          href: "/tools/rent-affordability-move-in#calculator",
          label: "Run both checks with your own numbers",
        },
      ],
    },
    {
      id: "is-it-the-law",
      heading: "Is the 40x rule a law?",
      paragraphs: [
        "No. We looked through New York’s rental laws and the Attorney General’s guide for tenants, and none of them sets an income test for private apartments.",
        "The number does appear in one official place, as protection for renters. In state-supervised Mitchell-Lama buildings, a landlord can’t ask for more than 40 times the monthly rent, or 36 times for older residents.",
        "If you pay with a housing voucher or other public assistance, a landlord can’t turn you down for that. The city warns renters about landlords who insist on a minimum income even though the voucher covers the full rent.",
      ],
      sourceIndexes: [4, 3, 5],
    },
    {
      id: "what-it-can-cost",
      heading: "What a landlord can charge you before you move in",
      paragraphs: ["New York law is strict here, so check every line you’re asked to pay."],
      table: {
        caption: "Charges before you move in, New York City",
        headers: ["Charge", "The limit"],
        rows: [
          ["Application or processing fee", "Not allowed."],
          [
            "Credit and background check",
            "The actual cost or $20, whichever is less. Free if you bring your own from the last 30 days.",
          ],
          [
            "The landlord’s broker",
            "Not allowed since June 11, 2025. You can still hire your own broker and pay them.",
          ],
          [
            "Deposit and any rent in advance",
            "No more than one month’s rent in total, on top of your first month.",
          ],
        ],
        notes: [
          "Co-ops, seasonal rentals and some other housing follow different rules. This is general information, not legal advice.",
        ],
      },
      sourceIndexes: [0, 1, 2],
    },
    {
      id: "if-you-fall-short",
      heading: "If you don’t make 40 times the rent",
      paragraphs: ["You still have options. Ask before you give up on a place:"],
      checklist: [
        "Combine incomes with a roommate or partner.",
        "Ask if they accept a guarantor, and what that person has to earn.",
        "Show steady pay another way: an offer letter, tax returns or bank statements.",
        "Don’t expect to pay months ahead. The one-month limit on deposits and advances rules it out for most apartments.",
      ],
      sourceIndexes: [0],
      links: [
        {
          href: "/guides/rent-affordability-hourly-wage",
          label: "Paid by the hour? Work out your yearly income first",
        },
        {
          href: "/guides/apartment-move-in-costs",
          label: "See how much cash you need to move in",
        },
      ],
    },
  ],
  sources: [
    {
      title: "New York State: General Obligations Law § 7-108",
      url: "https://www.nysenate.gov/legislation/laws/GOB/7-108",
      context:
        "Deposits and advances limited to one month’s rent, with exceptions. Checked December 28, 2026.",
    },
    {
      title: "New York State: Real Property Law § 238-a",
      url: "https://www.nysenate.gov/legislation/laws/RPP/238-A",
      context:
        "No application fees; background and credit checks limited to the actual cost or $20, and waived for a recent check of your own. Checked December 28, 2026.",
    },
    {
      title: "New York City: the FARE Act",
      url: "https://www.nyc.gov/site/dca/about/FAQ-Broker-Fees.page",
      context:
        "Local Law 119 of 2024: a landlord’s broker can’t charge renters, from June 11, 2025. Page updated June 2, 2026; checked December 28, 2026.",
    },
    {
      title: "New York State Homes and Community Renewal: Mitchell-Lama applicants",
      url: "https://hcr.ny.gov/mitchell-lama-applicant-information",
      context:
        "Minimum income standards can’t exceed 40 times the monthly rent, or 36 times for senior households. Checked December 28, 2026.",
    },
    {
      title: "New York Attorney General: Residential Tenants’ Rights Guide",
      url: "https://ag.ny.gov/publications/residential-tenants-rights-guide",
      context: "Names no income multiple for private apartments. Checked September 20, 2026.",
    },
    {
      title: "New York City: discrimination over source of income",
      url: "https://www.nyc.gov/site/hra/help/income-discrimination.page",
      context:
        "Refusing a renter because of government assistance is illegal; warning signs to watch for. Checked December 28, 2026.",
    },
  ],
};
