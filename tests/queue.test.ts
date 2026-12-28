import { describe, expect, it } from "vitest";
import { mondayMessage, published, saved, whereWeStand } from "../scripts/lib/monday.mjs";
import { addCount, gate, goLive, readReply, readyPages, redate } from "../scripts/lib/queue.mjs";

// The rule for new pages, the waiting list and the Monday conversation (docs/PUBLISHING.md).
const weeks = (numbers: number[], pages = 40) =>
  numbers.map((indexed, i) => ({
    date: new Date(Date.UTC(2027, 0, 4 + 7 * i)).toISOString().slice(0, 10),
    indexed,
    pages,
  }));
const isOpen = (...numbers: number[]) => gate(weeks(numbers)).open;

describe("the rule for new pages", () => {
  it("opens after four rises in a row, not before", () => {
    expect(isOpen(5)).toBe(false);
    expect(isOpen(5, 6, 7, 8)).toBe(false);
    expect(isOpen(5, 6, 7, 8, 9)).toBe(true);
    expect(isOpen(5, 6, 7, 7, 8, 9, 10)).toBe(false); // a week without a rise starts the count again
    expect(isOpen(5, 6, 7, 7, 8, 9, 10, 11)).toBe(true);
    expect(isOpen(5, 6, 7, 6, 7, 8, 9)).toBe(false);
  });
  it("also opens after four weeks without a fall once half of the pages are in", () => {
    expect(isOpen(20, 20, 20, 20)).toBe(false);
    expect(isOpen(20, 20, 20, 20, 20)).toBe(true);
    expect(isOpen(19, 19, 19, 19, 19)).toBe(false); // less than half of 40
    expect(isOpen(25, 24, 28, 28, 28)).toBe(false); // the fall was three weeks ago
    expect(isOpen(25, 24, 28, 28, 28, 28)).toBe(true);
    expect(isOpen(40, 40, 40, 40, 40)).toBe(true);
  });
  it("closes after two falls in a row and has to be earned again", () => {
    expect(isOpen(5, 6, 7, 8, 9, 8)).toBe(true);
    expect(isOpen(5, 6, 7, 8, 9, 8, 7)).toBe(false);
    expect(isOpen(5, 6, 7, 8, 9, 8, 7, 8, 9, 10)).toBe(false);
    expect(isOpen(5, 6, 7, 8, 9, 8, 7, 8, 9, 10, 11)).toBe(true);
    expect(isOpen(30, 31, 32, 33, 34, 33, 34, 33)).toBe(true); // never two in a row
  });
  it("treats a second number in the same week as a correction", () => {
    const start = weeks([5, 9]);
    const again = addCount(start, { date: "2027-01-12", indexed: 7, pages: 40 });
    expect(again.corrects).toBe(true);
    expect(again.counts.map((c) => c.indexed)).toEqual([5, 7]);
    const next = addCount(start, { date: "2027-01-18", indexed: 11, pages: 40 });
    expect(next.corrects).toBe(false);
    expect(next.counts.map((c) => c.indexed)).toEqual([5, 9, 11]);
    expect(start.map((c) => c.indexed)).toEqual([5, 9]);
  });
});

describe("his reply", () => {
  it("reads one number from the first line, also from an email", () => {
    for (const text of ["12", " 12 ", "12.", "12 pages", "It is 12 now", "\r\n12\r\n"])
      expect(readReply(text), text).toEqual({ count: 12 });
    const email =
      "14\n\nOn Mon, Jan 11, 2027 at 9:43 AM github-actions[bot] <notifications@github.com>\nwrote:\n\n> **How many** 11, on 4 January 2027";
    expect(readReply(email)).toEqual({ count: 14 });
    expect(readReply("> 9 last week\n\n15")).toEqual({ count: 15 });
    expect(readReply("0")).toEqual({ count: 0 });
  });
  it("asks again instead of guessing", () => {
    for (const text of ["", "ok", "12 or 13", "Indexed 12, not indexed 41", "12.5", "twelve", "-"])
      expect(readReply(text), text).toEqual({ unclear: true });
  });
  it("understands pause and resume", () => {
    for (const text of ["pause", "Pause.", "STOP"])
      expect(readReply(text)).toEqual({ command: "pause" });
    for (const text of ["resume", "Resume!", "start"])
      expect(readReply(text)).toEqual({ command: "resume" });
  });
});

const waiting = [
  {
    name: "A calculator",
    paths: ["/tools/a", "/methodology/a"],
    finished: "2027-01-01",
    sources: ["gas"],
    publishBy: "2027-06-30",
  },
  {
    name: "B guide",
    paths: ["/guides/b"],
    finished: "2027-01-02",
    sources: [],
    publishBy: "2027-06-30",
    needs: ["/tools/a"],
  },
  {
    name: "C guide",
    paths: ["/guides/c"],
    finished: "2027-01-03",
    sources: [],
    publishBy: "2027-01-31",
  },
];
const livePages = [
  "/",
  "/tools",
  "/guides",
  "/methodology",
  "/sources",
  "/about",
  "/tools/x",
  "/guides/y",
].map((path) => ({ path, modified: "2026-12-28" }));

const dated = (pages: { path: string; modified: string }[], day = "2027-02-01") =>
  pages.filter((p) => p.modified === day).map((p) => p.path);

describe("the waiting list", () => {
  const sort = (today: string, fresh: string[], live: string[] = []) =>
    readyPages(waiting, { today, fresh: new Set(fresh), live: new Set(live) });
  it("holds back a page whose figures, facts or partner page aren't ready", () => {
    expect(sort("2027-01-20", ["gas"]).ready.map((p) => p.name)).toEqual([
      "A calculator",
      "C guide",
    ]);
    expect(sort("2027-01-20", ["gas"], ["/tools/a"]).ready.map((p) => p.name)).toHaveLength(3);
    expect(sort("2027-01-31", []).ready.map((p) => p.name)).toEqual(["C guide"]);
    const late = sort("2027-02-01", ["gas"]);
    expect(late.ready.map((p) => p.name)).toEqual(["A calculator"]);
    expect(late.blocked.map((b) => b.page.name)).toEqual(["B guide", "C guide"]);
    expect(late.blocked[1].why).toContain("2027-01-31");
  });
  it("adds a page with its dates and dates only the pages that list it", () => {
    const tool = goLive(waiting[0], livePages, "2027-02-01");
    expect(tool).toHaveLength(10);
    expect(tool[0]).toEqual({ path: "/tools/a", modified: "2027-02-01", published: "2027-02-01" });
    expect(dated(tool)).toEqual([
      "/tools/a",
      "/methodology/a",
      "/",
      "/tools",
      "/methodology",
      "/sources",
    ]);
    expect(dated(goLive(waiting[1], livePages, "2027-02-01"))).toEqual([
      "/guides/b",
      "/",
      "/tools",
      "/guides",
      "/sources",
    ]);
    expect(livePages.every((p) => p.modified === "2026-12-28")).toBe(true);
  });
  it("dates only live pages when a price changes", () => {
    const next = redate(livePages, ["/tools/x", "/tools/a"], "2027-01-05");
    expect(next).toHaveLength(8);
    expect(dated(next, "2027-01-05")).toEqual(["/tools/x"]);
  });
});

describe("the words he reads", () => {
  it("say where the rule stands", () => {
    expect(whereWeStand(weeks([5]), false)).toMatch(
      /^This is the starting number\. New pages start after four weeks/,
    );
    expect(whereWeStand(weeks([5, 6, 7]), false)).toMatch(
      /^The number has gone up 2 weeks in a row\./,
    );
    expect(whereWeStand(weeks([7, 6]), false)).toMatch(/^The number fell this week\./);
    expect(whereWeStand(weeks([6, 6]), false)).toMatch(
      /^The number has held for 1 week\..*20 of our 40 pages/,
    );
    expect(whereWeStand(weeks([5, 6, 7, 8, 9]), false)).toBe("New pages may go live, one a week.");
    expect(whereWeStand(weeks([5, 6, 7, 8, 9]), true)).toContain("paused");
  });
  it("confirm the saved number and the page that went live", () => {
    expect(saved({ history: weeks([5, 9]), corrects: false, paused: false })).toMatch(
      /^Saved: 9 pages in Google, after 5 on 4 January 2027\. The number has gone up 1 week in a row\./,
    );
    expect(saved({ history: weeks([5, 9]), corrects: true, paused: false })).toContain(
      "replaces the number",
    );
    expect(published(waiting[0])).toContain("https://realcosttools.online/tools/a");
  });
  it("ask one question with the link to the answer", () => {
    const message = mondayMessage({
      history: weeks([5, 9]),
      waiting: { paused: false, pages: waiting },
      livePages,
      gas: { sourcePeriod: "2027-01-11" },
      electricity: { sourcePeriod: "2026-11" },
      freshness: [{ id: "gas", ok: true }],
      problem: null,
      today: "2027-01-18",
    });
    expect(message).toContain("(Last number: 9, on 11 January 2027.)");
    expect(message).toContain(
      "https://search.google.com/search-console/index?resource_id=sc-domain%3Arealcosttools.online",
    );
    expect(message).toContain("all 8 pages work");
    expect(message).toContain("Next page: A calculator (2 pages are ready)");
    expect(message).toContain("B guide has to wait: /tools/a has to be live first.");
    expect(message).toContain("How many of our 8 pages are in Google today?");
    expect(message).toContain("Electricity price: November 2026.");
    expect(message).not.toMatch(/undefined|NaN|null|\[object/);
  });
});
