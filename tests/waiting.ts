import file from "../data/waiting-pages.json";

export type WaitingPage = {
  name: string;
  paths: string[];
  finished: string;
  /** Ids in data/source-schedule.json that must be current on the day it goes live. */
  sources: string[];
  /** The last day its other facts can be relied on without a new check. */
  publishBy: string;
  /** Pages that have to be live first. */
  needs?: string[];
};
// Typed here because an empty list in the JSON file has no shape of its own.
export const waitingPages = (file as { pages: WaitingPage[] }).pages;
