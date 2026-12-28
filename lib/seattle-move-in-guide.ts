import type { Guide } from "./guides";
import { rentDefault } from "./defaults";
import { calculateRent } from "./calculations/rent";
import { D } from "./calculations/shared";
import { money } from "./format";

const usd0 = (n: number) => money(n, 0);

// Example apartment: $2,400 rent, a one-month deposit, last month's rent, movers and utilities.
export const rent = 2400;
export const moving = 700;
export const payments = 6;
export const installment = new D(rent).div(payments).toNumber();
export const seattleMoveIn = (deposit: number, lastMonth: number) =>
  calculateRent({
    ...rentDefault,
    rent,
    proration: "full",
    security: deposit,
    lastMonth,
    moving: 600,
    utilitySetup: 100,
  }).moveIn;
export const allAtOnce = seattleMoveIn(rent, rent);
export const atTheStart = seattleMoveIn(installment, installment);
export const later = new D(allAtOnce).minus(atTheStart).toNumber();
export const extraPerMonth = installment * 2;
// A monthly budget to test the installments against.
export const takeHome = 5000;
export const monthlyBills = 225 + 1200 + 250 + 300;
export const leftBefore = takeHome - rent - monthlyBills;
export const leftDuring = leftBefore - extraPerMonth;

export const seattleMoveInGuide: Guide = {
  slug: "seattle-apartment-move-in-costs",
  tool: "rent",
  title: "Seattle Move-In Costs: Deposits & Installment Budget",
  heading: "How much does it cost to move into a Seattle apartment?",
  description:
    "What a Seattle landlord can charge, how to spread the deposit and last month’s rent over six payments, and a 12-month budget on $2,400 rent.",
  intro: `On ${usd0(rent)} rent, up to ${usd0(rent * 3)} goes to the landlord: the first month, the last month, and a deposit plus fees of up to one month’s rent. If your lease is six months or longer, the city lets you spread everything except the first month over six payments. That cuts our example from ${usd0(allAtOnce)} at the start to ${usd0(atTheStart)}, movers included.`,
  quickAnswer: [
    "Deposit and move-in fees together can’t be more than one month’s rent. The fees alone can’t be more than 10% of it.",
    "Installments are your choice, not the landlord’s, and they can’t charge you extra for them.",
    `They don’t make the move cheaper. In our example, you’d pay ${usd0(extraPerMonth)} on top of the rent for each of the next five months.`,
    "Check the address. These rules cover the City of Seattle, not every suburb with “Seattle” in the listing.",
  ],
  cta: "Add up my move-in cash",
  ctaNote:
    "Enter only what’s due before you move in. Keep the later installments in your monthly budget.",
  published: "2026-09-18",
  reviewed: "2026-12-28",
  image: {
    src: "/images/guides/seattle-apartment-move-in-costs.webp",
    alt: "Apartment keys on a house-shaped keyring and a moving box on a balcony table, with the Seattle skyline, Space Needle and Mount Rainier behind.",
    caption: "Illustration. The amounts are in the tables below.",
    width: 1672,
    height: 941,
  },
  sections: [
    {
      id: "what-is-allowed",
      heading: "What a Seattle landlord can charge",
      paragraphs: ["The city sets a limit on each kind of charge:"],
      table: {
        caption: `Move-in charges in Seattle, on ${usd0(rent)} rent`,
        headers: ["Charge", "The limit", "Most on $2,400 rent"],
        rows: [
          ["Deposit plus move-in fees", "One month’s rent, together", usd0(rent)],
          ["Move-in fees on their own", "10% of the first month’s rent", usd0(rent * 0.1)],
          [
            "Pet deposit",
            "25% of the first month’s rent, in three payments if you like",
            usd0(rent * 0.25),
          ],
          ["Last month’s rent", "Can be asked for, and can be paid in installments", usd0(rent)],
        ],
        notes: [
          "If your deposit already equals a month’s rent, there’s no room left for a move-in fee. Question it before you pay.",
          "Assistance animals aren’t pets under these rules. Don’t assume you owe a pet deposit for one.",
        ],
      },
      sourceIndexes: [0, 1],
    },
    {
      id: "installments",
      heading: "How to pay in installments",
      paragraphs: [
        "How many payments you get depends on your lease. They’re equal, monthly, and start when you move in. The landlord can’t add interest or a fee for them.",
      ],
      table: {
        caption: "Installments the city gives you",
        headers: ["Your lease", "What you can spread out", "Payments"],
        rows: [
          ["6 months or longer", "Deposit, move-in fees and last month’s rent", "6"],
          ["30 days to 6 months", "Deposit, move-in fees and last month’s rent", "4"],
          ["Month to month", "Deposit and move-in fees", "2"],
        ],
        notes: [
          "One exception: if the deposit and fees come to 25% of the first month’s rent or less, and there’s no last month’s rent to pay, the landlord doesn’t have to offer installments.",
        ],
      },
      checklist: [
        "Ask in writing before you sign: “I’d like to pay the deposit, fees and last month’s rent in installments. Please add the amounts and dates to the lease.”",
        "Get the schedule signed by both of you.",
        "If the landlord refuses or adds a fee, contact the city’s Renting in Seattle office before you pay.",
      ],
      sourceIndexes: [0, 1, 2, 4],
    },
    {
      id: "example-budget",
      heading: `${usd0(allAtOnce)} or ${usd0(atTheStart)} at the start: an example`,
      paragraphs: [
        `Say you sign a 12-month lease at ${usd0(rent)}, with a one-month deposit and last month’s rent. Movers cost $600 and utilities $100.`,
      ],
      table: {
        caption: "The same move, with and without installments",
        headers: ["Payment", "All at once", "First payment with installments", "Left to pay"],
        rows: [
          ["First month’s rent", usd0(rent), usd0(rent), "$0"],
          ["Security deposit", usd0(rent), usd0(installment), usd0(rent - installment)],
          ["Last month’s rent", usd0(rent), usd0(installment), usd0(rent - installment)],
          ["Movers and utilities", usd0(moving), usd0(moving), "$0"],
          ["Total", usd0(allAtOnce), usd0(atTheStart), usd0(later)],
        ],
        notes: [],
      },
    },
    {
      id: "year-ahead",
      heading: "The year ahead, month by month",
      paragraphs: [
        "Installments move the pressure from the first day to the first six months. Plan for both.",
      ],
      table: {
        caption: "What you’d pay the landlord each month with installments",
        headers: ["Month", "Rent", "Installments", "Total"],
        rows: [
          ["Month 1", usd0(rent), usd0(extraPerMonth), usd0(rent + extraPerMonth)],
          ["Months 2 to 6, each", usd0(rent), usd0(extraPerMonth), usd0(rent + extraPerMonth)],
          ["Months 7 to 11, each", usd0(rent), "$0", usd0(rent)],
          ["Month 12", "Already paid", "$0", "$0"],
        ],
        notes: [
          `Here’s the test: on ${usd0(takeHome)} of take-home pay, with ${usd0(monthlyBills)} of other bills and savings, this renter has ${usd0(leftBefore)} left after rent. The ${usd0(extraPerMonth)} of installments turns that into a ${usd0(-leftDuring)} gap each month, so they’d need to save up or cut back first.`,
        ],
      },
      links: [
        {
          href: "/tools/rent-affordability-move-in#calculator",
          label: "Test the installments against your own budget",
        },
      ],
    },
    {
      id: "new-law-2027",
      heading: "New fee rules start in July 2027",
      paragraphs: [
        "Seattle has passed a law on rental fees that takes effect on July 1, 2027. It covers leases signed or renewed after that date, so it doesn’t change what a landlord can charge you today.",
      ],
      sourceIndexes: [3],
      links: [
        {
          href: "/guides/apartment-move-in-costs",
          label: "See every move-in charge, and which ones come back",
        },
        {
          href: "/guides/boston-apartment-move-in-costs",
          label: "Compare with Boston’s rules",
        },
      ],
    },
  ],
  sources: [
    {
      title: "City of Seattle: move-in charges",
      url: "https://seattle.gov/construction-and-inspections/codes/common-code-questions/move-in-charges",
      context:
        "Limits on deposits, fees and pet deposits, and the 6, 4 and 2-payment plans. Checked December 28, 2026.",
    },
    {
      title: "Seattle City Council: Ordinance 125222",
      url: "https://seattle.legistar.com/LegislationDetail.aspx?FullText=1&GUID=82C13565-CE5C-4B57-9A82-94A1F260C3F7&ID=2844101&Options=&Search=",
      context:
        "Sections 7.24.035, 7.24.036 and 7.24.038: no fee or interest on installments, and the 25% exception. Checked September 17, 2026.",
    },
    {
      title: "Washington State: RCW 59.18.610",
      url: "https://app.leg.wa.gov/RCW/default.aspx?cite=59.18.610",
      context:
        "The state’s own installment law, which covers written requests and signed schedules. Its schedule differs from Seattle’s. Checked September 17, 2026.",
    },
    {
      title: "Seattle City Council: Ordinance 127497",
      url: "https://seattle.legistar.com/LegislationDetail.aspx?FullText=1&GUID=8C1A5166-A0FD-495C-A90A-F04339929D7D&ID=8135103",
      context: "New rental fee rules, effective July 1, 2027. Checked September 17, 2026.",
    },
    {
      title: "City of Seattle: Renting in Seattle",
      url: "https://www.seattle.gov/rentinginseattle",
      context: "Where to take a question or a dispute. Checked September 17, 2026.",
    },
  ],
};
