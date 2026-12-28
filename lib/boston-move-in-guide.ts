import type { Guide } from "./guides";
import { rentDefault } from "./defaults";
import { calculateRent } from "./calculations/rent";
import { money } from "./format";

const usd0 = (n: number) => money(n, 0);

// Example apartment: $2,500 rent. Lock, movers and utility setup are example amounts.
export const rent = 2500;
export const bostonMoveIn = (
  over: { security?: number; lastMonth?: number; other?: number } = {},
) =>
  calculateRent({
    ...rentDefault,
    rent,
    proration: "full",
    security: rent,
    lastMonth: rent,
    other: 75,
    moving: 600,
    utilitySetup: 100,
    ...over,
  }).moveIn;
export const total = bostonMoveIn();
export const landlordTotal = rent * 3 + 75;
export const scenarios: [string, number][] = [
  ["Everything above", total],
  ["Landlord doesn’t ask for last month’s rent", bostonMoveIn({ lastMonth: 0 })],
  ["Deposit is half a month’s rent", bostonMoveIn({ security: rent / 2 })],
  ["You hired your own broker for one month’s rent", bostonMoveIn({ other: 75 + rent })],
];

export const bostonMoveInGuide: Guide = {
  slug: "boston-apartment-move-in-costs",
  tool: "rent",
  title: "Boston Apartment Move-In Costs: Deposits & Broker Fees",
  heading: "How much does it cost to move into a Boston apartment?",
  description:
    "On $2,500 rent, a Boston landlord can collect up to $7,500 plus a lock before you move in. See what’s allowed, who pays the broker and a full budget.",
  intro: `On ${usd0(rent)} rent, a landlord can ask for up to ${usd0(rent * 3)} before you move in: the first month, the last month and a deposit of one month’s rent. They can add the cost of a new lock and key, and that’s where Massachusetts law stops. With movers and utilities, our example comes to ${usd0(total)}.`,
  quickAnswer: [
    "First month, last month, deposit, lock and key. Those are the only charges the law lets a landlord require up front.",
    "Not every landlord asks for all of them. Without last month’s rent, you’d need a month less in cash.",
    "Since August 1, 2025, whoever hired the broker pays the broker. If the landlord did, it isn’t you.",
    "The deposit can come back when you leave. Last month’s rent pays for your final month.",
  ],
  cta: "Add up my move-in cash",
  ctaNote:
    "Use the amounts in your lease. The calculator adds them up; it doesn’t judge whether they’re legal.",
  published: "2026-09-18",
  reviewed: "2026-09-17",
  image: {
    src: "/images/guides/boston-apartment-move-in-costs.webp",
    alt: "Moving boxes and a lease folder with keys on the front steps of a Boston brick row house, with the Back Bay skyline at sunset behind.",
    caption: "Illustration. The amounts are in the tables below.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "what-is-allowed",
      heading: "What a landlord can ask for up front",
      paragraphs: [
        "Massachusetts law limits what you can be required to pay at or before the start of a tenancy. This covers an ordinary apartment with a cash deposit, not vacation rentals or subsidized housing.",
      ],
      table: {
        caption: `Charges the law allows, on ${usd0(rent)} rent`,
        headers: ["Charge", "The limit", "On $2,500 rent"],
        rows: [
          ["First month’s rent", "One full month", usd0(rent)],
          ["Last month’s rent", "The same amount as the first month", usd0(rent)],
          ["Security deposit", "No more than one month’s rent", usd0(rent)],
          ["New lock and key", "What they cost to buy and install", "Ask for the receipt"],
        ],
        notes: [
          "The list has no application, administration or move-in fee. If your quote does, ask the landlord which law allows it before you pay.",
          "The same law covers receipts for your deposit and a written statement of the apartment’s condition. Keep both.",
        ],
      },
      sourceIndexes: [0],
    },
    {
      id: "broker-fee",
      heading: "Who pays the broker?",
      paragraphs: [
        "The person who hired the broker first. That has been the rule since August 1, 2025. If the landlord hired the broker to rent the place out, the landlord pays, even if the broker showed you around.",
        "If you signed up your own broker to find you an apartment, you owe what your agreement says. Read it before you sign, and keep a copy.",
      ],
      sourceIndexes: [1, 2],
    },
    {
      id: "example-budget",
      heading: `A full budget on ${usd0(rent)} rent`,
      paragraphs: [
        "Here’s one move, starting on the first of the month. The lock, movers and utility amounts are examples, so swap in your own quotes.",
      ],
      table: {
        caption: "Cash needed before the keys",
        headers: ["Payment", "Amount", "Who you pay"],
        rows: [
          ["First month’s rent", usd0(rent), "Landlord"],
          ["Last month’s rent", usd0(rent), "Landlord"],
          ["Security deposit", usd0(rent), "Landlord"],
          ["Lock and key", "$75", "Landlord"],
          ["Landlord subtotal", usd0(landlordTotal), ""],
          ["Movers or a truck", "$600", "Mover"],
          ["Utility setup", "$100", "Utility"],
          ["Total", usd0(total), ""],
        ],
        notes: [],
      },
    },
    {
      id: "what-changes-it",
      heading: "What changes the total",
      paragraphs: ["The same move, with one thing different each time:"],
      table: {
        caption: "How the cash you need changes",
        headers: ["If this is different", "Cash you’d need"],
        rows: scenarios.map(([label, amount]) => [label, usd0(amount)]),
        notes: [
          "The broker’s price is an example. There’s no set fee, and it only applies if you hired one.",
        ],
      },
    },
    {
      id: "before-you-pay",
      heading: "Before you hand over money",
      paragraphs: ["Ask for one written list, then check it against this:"],
      checklist: [
        "Every amount has a name, a due date and someone it’s paid to.",
        "The deposit isn’t more than one month’s rent.",
        "Any broker fee matches an agreement you signed.",
        "Anything you’ve already paid is taken off the total.",
        "You’re not counting on your old deposit arriving in time.",
      ],
      links: [
        { href: "/tools/rent-affordability-move-in#calculator", label: "Add up my move-in cash" },
        {
          href: "/guides/apartment-move-in-costs",
          label: "See every move-in charge, and which ones come back",
        },
        {
          href: "/guides/seattle-apartment-move-in-costs",
          label: "Compare with Seattle, where you can pay in installments",
        },
      ],
    },
  ],
  sources: [
    {
      title: "Massachusetts General Laws: Chapter 186, Section 15B",
      url: "https://malegislature.gov/Laws/GeneralLaws/PartII/TitleI/Chapter186/Section15b",
      context:
        "What a landlord may require before a tenancy, and the rules for deposits and receipts. Text in effect since August 1, 2025. Checked September 17, 2026.",
    },
    {
      title: "Massachusetts General Laws: Chapter 112, Section 87DDD 1/2",
      url: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXVI/Chapter112/Section87DDD%201~2",
      context:
        "The broker’s fee is paid by whoever first engaged the broker. In effect since August 1, 2025. Checked September 17, 2026.",
    },
    {
      title: "City of Boston: broker fee notice",
      url: "https://www.boston.gov/sites/default/files/file/2025/08/BrokersFees_flyer.pdf",
      context:
        "The city’s August 2025 explanation for renters, including keeping agreements. Checked September 17, 2026.",
    },
  ],
};
