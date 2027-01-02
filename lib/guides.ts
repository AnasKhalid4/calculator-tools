import { evStateGuide } from "./ev-charging-cost-by-state-guide";
import { salaryHourlyGuide } from "./salary-hourly-guide";
import { gasMoneyGuide } from "./gas-money-guide";
import { driveOrFlyGuide } from "./drive-or-fly-guide";
import { carRepairGuide } from "./car-repair-guide";
import { dryerCostGuide } from "./dryer-cost-guide";
import { applianceCostGuide } from "./appliance-cost-guide";
import { electricityStateGuide } from "./electricity-state-guide";
import { spaceHeaterGuide } from "./space-heater-guide";
import { commuteRaiseGuide } from "./commute-raise-guide";
import { commuterBenefitGuide } from "./commuter-benefit-guide";
import { moveInGuide } from "./move-in-guide";
import { hourlyRentGuide } from "./hourly-rent-guide";
import { nycRentGuide } from "./nyc-rent-guide";
import { bostonMoveInGuide } from "./boston-move-in-guide";
import { seattleMoveInGuide } from "./seattle-move-in-guide";
import type { ToolId } from "./catalog";
import { isLive } from "./public-pages";
import type { GuideExampleId } from "./guide-examples";

export type Guide = {
  slug: string;
  tool: ToolId;
  title: string;
  heading: string;
  description: string;
  intro: string;
  // Plain-language answer shown under the H1. Each point may only restate figures and facts the
  // guide already sources or generates with the calculator engine.
  quickAnswer?: string[];
  cta: string;
  ctaNote?: string;
  published: string;
  reviewed: string;
  introSourceIndexes?: number[];
  // A worked example, shown in the section marked `example`.
  exampleId?: GuideExampleId;
  image: {
    src: string;
    alt: string;
    caption: string;
    width: number;
    height: number;
  };
  sections: {
    id: string;
    heading: string;
    paragraphs: string[];
    checklist?: string[];
    sourceIndexes?: number[];
    example?: boolean;
    table?: {
      caption: string;
      headers: string[];
      rows: string[][];
      notes: string[];
    };
    links?: { href: string; label: string }[];
  }[];
  sources: { title: string; url: string; context: string }[];
  /** A table on the page that people can also download, described for dataset search. */
  dataset?: {
    name: string;
    description: string;
    /** ISO 8601 month or range the figures cover. */
    period: string;
    columns: string[];
    csv: string;
    basedOn: string;
    /** Section that says how the table may be reused. */
    termsId: string;
  };
};

// Every finished guide, live or still waiting: one per question. Before adding one, check that no
// guide here already answers it: overlapping guides were merged on 28 Dec 2026 (redirects in
// lib/merged-guides.mjs). The site shows `guides`.
export const allGuides: Guide[] = [
  salaryHourlyGuide,
  gasMoneyGuide,
  driveOrFlyGuide,
  carRepairGuide,
  electricityStateGuide,
  dryerCostGuide,
  applianceCostGuide,
  spaceHeaterGuide,
  commuteRaiseGuide,
  commuterBenefitGuide,
  moveInGuide,
  hourlyRentGuide,
  nycRentGuide,
  bostonMoveInGuide,
  seattleMoveInGuide,
  evStateGuide,
];

/** The live guides. */
export const guides = allGuides.filter((g) => isLive("/guides/" + g.slug));

// The guide each calculator links to first: the first one here that is live.
const primaryGuides: Record<ToolId, string[]> = {
  car: ["transmission-replacement-cost"],
  rent: ["apartment-move-in-costs"],
  electricity: ["energyguide-appliance-cost"],
  commute: ["salary-increase-vs-longer-commute"],
  trip: ["how-much-gas-money-to-give"],
  salary: ["60000-a-year-is-how-much-an-hour"],
  mileage: ["how-much-gas-money-to-give"],
  split: ["apartment-move-in-costs"],
  ev: ["ev-charging-cost-by-state", "electricity-rates-by-state-2026"],
};
export const guideForTool = (id: ToolId) =>
  primaryGuides[id].map((slug) => guides.find((g) => g.slug === slug)).find(Boolean)!;
/** Every other guide for a calculator, for its "read next" list. */
export const moreGuidesForTool = (id: ToolId) =>
  guides.filter((g) => g.tool === id && g.slug !== guideForTool(id).slug);
