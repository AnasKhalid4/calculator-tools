import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import gas from "../data/eia-gasoline-weekly.json";
import rates from "../data/eia-residential-electricity-rates.json";
import state from "../data/state-energy-prices.json";
import livePages from "../data/public-pages.json";
import schedule from "../data/source-schedule.json";
import { waitingPages } from "./waiting";

// GitHub refreshes the EIA prices by itself and gives a new date to the pages listed for each
// source. Here every calculator and guide is rendered with other prices to see which ones change.
const files = {
  live: "../data/public-pages.json",
  gas: "../data/eia-gasoline-weekly.json",
  rates: "../data/eia-residential-electricity-rates.json",
  state: "../data/state-energy-prices.json",
};
const everything = [
  ...livePages,
  ...waitingPages.flatMap((p) => p.paths.map((path) => ({ path, modified: p.finished }))),
];
const paths = everything.map((p) => p.path).filter((p) => /^\/(tools|guides)\/./.test(p));

async function pagesWith(data: Partial<Record<keyof typeof files, unknown>>) {
  vi.resetModules();
  for (const [name, value] of Object.entries({ live: everything, ...data }))
    vi.doMock(files[name as keyof typeof files], () => ({ default: value }));
  const { default: Tool } = await import("../app/tools/[slug]/page");
  const { default: Guide } = await import("../app/guides/[slug]/page");
  const pages = new Map<string, string>();
  for (const path of paths) {
    const params = Promise.resolve({ slug: path.split("/")[2] });
    const page = await (path.startsWith("/tools/") ? Tool({ params }) : Guide({ params }));
    pages.set(
      path,
      renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>{page}</QueryClientProvider>,
      ),
    );
  }
  return pages;
}
afterEach(() => {
  for (const file of Object.values(files)) vi.doUnmock(file);
  vi.resetModules();
});

const to = (value: number, digits: number) => Number(value.toFixed(digits));
const gasAt = (factor: number) => ({
  gas: { ...gas, prices: gas.prices.map((p) => ({ ...p, value: to(p.value * factor, 3) })) },
});
const electricityAt = (factor: number) => ({
  rates: { ...rates, rates: rates.rates.map((r) => ({ ...r, value: to(r.value * factor, 2) })) },
  state: {
    ...state,
    us: { ...state.us, current: to(state.us.current * factor, 2) },
    states: state.states.map((s) => ({ ...s, current: to(s.current * factor, 2) })),
  },
});

describe("the pages listed for a price", () => {
  // Each case renders every calculator and guide three times, including waiting pages.
  it.each([
    ["eia-gasoline-weekly", [gasAt(0.8), gasAt(1.3)]],
    ["eia-electricity-monthly", [electricityAt(0.9), electricityAt(1.2)]],
  ])("%s: exactly the ones that show it", { timeout: 30_000 }, async (id, cases) => {
    const today = await pagesWith({});
    const changed = new Set<string>();
    for (const data of cases) {
      const then = await pagesWith(data);
      for (const path of paths) if (then.get(path) !== today.get(path)) changed.add(path);
    }
    const listed = schedule.sources.find((s) => s.id === id)!.pages;
    expect([...listed].sort()).toEqual([...changed].sort());
  });
});
