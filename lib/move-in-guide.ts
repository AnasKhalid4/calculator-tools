import type { Guide } from "./guides";
import { D } from "./calculations/shared";
import { money } from "./format";

const usd0 = (n: number) => money(n, 0);

// What a landlord may collect up front on one example rent, under each city's or state's rules.
export const cityRent = 2500;
export const nycMost = cityRent * 2; // first month plus a one-month deposit or advance
export const bostonMost = cityRent * 3; // first, last and a one-month deposit
export const seattleMost = cityRent * 3; // first, last, and deposit plus fees up to one month
export const seattleStart = new D(cityRent).plus(new D(cityRent * 2).div(6)).toNumber();

export const moveInGuide: Guide = {
  slug: "apartment-move-in-costs",
  tool: "rent",
  title: "Apartment Move-In Costs: How Much Cash You Need",
  heading: "How much money do you need to move into an apartment?",
  description:
    "What you pay before you get the keys, what you get back, and what the law lets a landlord collect in New York City, Boston and Seattle.",
  intro: `It depends on the rent and on the law where you live. On ${usd0(cityRent)} rent, the most a landlord can collect before you move in is ${usd0(nycMost)} for most New York City apartments, ${usd0(seattleMost)} in Seattle, and ${usd0(bostonMost)} plus the cost of a new lock in Boston. Movers, utility setup and any rent you still owe on the old place come on top.`,
  quickAnswer: [
    "That’s two months’ rent in New York City and three in Seattle and Boston. Look up your own state’s rules before you sign.",
    "Ask for one written list with every charge, its due date and whether you get it back.",
    "A deposit isn’t spent, but it’s cash you can’t use until you move out.",
    "Don’t count on your old deposit to pay for the new place. It may not come back in time.",
    "Check two things: the cash you need before the keys, and whether the monthly rent fits your pay. Passing one doesn’t mean passing the other.",
  ],
  exampleId: "rent",
  cta: "Add up my move-in cash",
  ctaNote: "Use the amounts from your lease or the landlord’s written quote.",
  published: "2026-09-08",
  reviewed: "2026-12-28",
  image: {
    src: "/images/guides/apartment-move-in-costs.webp",
    alt: "Moving boxes beside a lease agreement, apartment keys, a calculator, and receipts.",
    caption: "Illustration. Your lease and a written quote have the real numbers.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "what-you-pay",
      heading: "What you pay before you get the keys",
      paragraphs: [
        "You won’t be asked for all of these. Go through the list with your lease in hand and write down an amount or a zero for each.",
      ],
      table: {
        caption: "Move-in charges, and which ones come back",
        headers: ["Charge", "When you’d pay it", "Do you get it back?"],
        rows: [
          [
            "First month’s rent, or part of it",
            "Before you move in",
            "No. It pays for living there.",
          ],
          [
            "Last month’s rent",
            "Before you move in, if the lease asks for it",
            "It pays for your final month.",
          ],
          [
            "Security deposit",
            "At signing or before you move in",
            "Yes, minus damage and unpaid rent the law allows them to keep.",
          ],
          ["Application or screening fee", "When you apply", "No."],
          [
            "Holding deposit",
            "To take the apartment off the market",
            "Often credited to your rent or deposit. Get that in writing.",
          ],
          ["Pet deposit or fee", "Before you move in", "A deposit can come back. A fee doesn’t."],
          ["Broker fee", "At signing, if you hired the broker", "No."],
          ["Movers or a truck", "Moving day", "No."],
          ["Utility setup", "Before you move in", "A utility deposit can come back later."],
        ],
        notes: [],
      },
    },
    {
      id: "city-rules",
      heading: "Your city’s rules change the total",
      paragraphs: [
        `States and cities set these limits, so they change with the address. Here is the most the law allows in three cities, worked out for the same ${usd0(cityRent)} apartment.`,
      ],
      table: {
        caption: `The most a landlord can collect up front on ${usd0(cityRent)} rent`,
        headers: ["City", "What’s allowed", "Most on $2,500 rent", "Good to know"],
        rows: [
          [
            "New York City",
            "First month’s rent, plus a deposit and any advance of no more than one month’s rent",
            usd0(nycMost),
            "No application fee, except up to $20 for a credit and background check. A broker who works for the landlord can’t charge you.",
          ],
          [
            "Boston",
            "First month’s rent, last month’s rent, a deposit of up to one month’s rent, and the cost of a new lock and key",
            `${usd0(bostonMost)} plus the lock`,
            "Whoever hired the broker pays the broker.",
          ],
          [
            "Seattle",
            "First month’s rent, last month’s rent, and a deposit plus fees of up to one month’s rent",
            usd0(seattleMost),
            `On a lease of six months or more, you can spread everything but the first month over six payments. That cuts the start to about ${usd0(seattleStart)}.`,
          ],
        ],
        notes: [
          "Pet deposits, movers and utilities come on top. Some kinds of housing have different rules; each city guide has the details.",
        ],
      },
      sourceIndexes: [0, 1, 5, 2, 6, 3],
      links: [
        {
          href: "/guides/nyc-rent-affordability-40x",
          label: "New York City: income rules and fees",
        },
        {
          href: "/guides/boston-apartment-move-in-costs",
          label: "Boston: deposits and broker fees",
        },
        {
          href: "/guides/seattle-apartment-move-in-costs",
          label: "Seattle: deposits in installments",
        },
      ],
    },
    {
      id: "prorated-rent",
      heading: "Moving in mid-month",
      paragraphs: [
        "If you move in partway through a month, you usually pay for part of it. Two methods are common. One divides the rent by the real number of days in the month; the other always uses 30.",
        "Ask which one your lease uses, and whether the next full month is due at the same time. If it is, moving in on the 20th saves you less cash than you’d think.",
      ],
      example: true,
    },
    {
      id: "monthly-budget",
      heading: "Then check the rent against your pay",
      paragraphs: [
        "Add utilities, renters insurance and parking to the rent, and compare that with your take-home pay. A common yardstick is 30% of income before tax. The Department of Housing and Urban Development calls 30% to 50% a moderate cost burden, and anything above 50% severe.",
        "It’s a yardstick, not an approval. What’s left after your other bills matters more.",
      ],
      sourceIndexes: [4],
      links: [
        {
          href: "/guides/rent-affordability-hourly-wage",
          label: "See what rent an hourly wage covers",
        },
      ],
    },
    {
      id: "before-you-pay",
      heading: "Before you hand over money",
      paragraphs: ["Five questions to ask in writing:"],
      checklist: [
        "What do I owe, to whom, and by which date?",
        "Which of these charges come back to me, and when?",
        "Does the holding deposit or application fee count toward anything?",
        "If there’s a free month, when does it apply?",
        "Which law or lease clause covers any fee I don’t recognize?",
      ],
      links: [
        { href: "/tools/rent-split#calculator", label: "Split the monthly bills after you move in" },
        { href: "/tools/rent-affordability-move-in#calculator", label: "Add up my move-in cash" },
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
        "No application fees; background and credit checks limited to the actual cost or $20. Checked December 28, 2026.",
    },
    {
      title: "Massachusetts General Laws: Chapter 186, Section 15B",
      url: "https://malegislature.gov/Laws/GeneralLaws/PartII/TitleI/Chapter186/Section15b",
      context:
        "The four charges a landlord may require before a tenancy starts. Checked September 17, 2026.",
    },
    {
      title: "City of Seattle: move-in charges",
      url: "https://seattle.gov/construction-and-inspections/codes/common-code-questions/move-in-charges",
      context:
        "The one-month limit on deposit plus fees, and installment plans by lease length. Checked December 28, 2026.",
    },
    {
      title: "HUD: housing cost burdens",
      url: "https://www.huduser.gov/portal/worstcase.html",
      context:
        "30% to 50% of income is a moderate burden, above 50% a severe one. Checked September 23, 2026.",
    },
    {
      title: "New York City: who pays the broker (FARE Act)",
      url: "https://www.nyc.gov/site/dca/about/FAQ-Broker-Fees.page",
      context: "A landlord’s broker can’t charge the renter. Checked September 20, 2026.",
    },
    {
      title: "Massachusetts General Laws: Chapter 112, Section 87DDD 1/2",
      url: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXVI/Chapter112/Section87DDD%201~2",
      context: "The party that hired the broker pays the broker. Checked September 17, 2026.",
    },
  ],
};
