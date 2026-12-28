// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { carDefault } from "../lib/defaults";
import { resultFor, comparisonText, resultSummary } from "../lib/results";
import { ResultPanel } from "../components/calculator/result-panel";
import { Calculator } from "../components/calculator/calculator";
import { configureAnalytics } from "../lib/analytics";
vi.mock("next/link", () => ({
  default: ({ children, ...props }: React.ComponentProps<"a">) => <a {...props}>{children}</a>,
}));
afterEach(() => {
  cleanup();
  localStorage.clear();
  configureAnalytics(undefined);
  vi.restoreAllMocks();
});

describe("car comparison validity", () => {
  it.each([3000, 12000])(
    "withholds either winner when life is shorter than horizon (repair %s)",
    (repair) => {
      const result = resultFor("car", { ...carDefault, repair, life: 1, years: 3 });
      expect(result.primary).toBeNull();
      expect(result.comparisonValue).toBeNull();
      expect(result.label).toBe("Comparison incomplete");
      expect(result.interpretation).toContain(
        "Transportation after the car stops being usable is not included",
      );
      expect(result.interpretation).not.toContain("has the lower");
      expect(result.insights).toHaveLength(1);
      expect(comparisonText(result)).toMatch(/^Incomplete/);
      const summary = resultSummary("Car comparison", result, false);
      expect(summary).toContain("Comparison incomplete");
      expect(summary).not.toMatch(/estimated to cost less|Monthly equivalent difference: \$/);
      render(<ResultPanel result={result} id="car" example={false} dirty={false} quality={[]} />);
      expect(screen.getByRole("heading", { name: "Comparison incomplete" })).toBeVisible();
      expect(screen.getByText(result.interpretation)).toBeVisible();
      expect(document.querySelector(".result-number")).toBeNull();
      expect(document.querySelector(".result-meaning")).toBeNull();
    },
  );
  it("restores a recommendation when the entered life covers the horizon", () => {
    const result = resultFor("car", { ...carDefault, life: 3, years: 3 });
    expect(result.primary).toBe(3597.5);
    expect(result.label).toBe("Repairing is estimated to cost less");
    expect(result.incompleteReason).toBeUndefined();
    expect(comparisonText(result)).toBe("$3,597.50");
  });
  it.each([
    [0, "$0.00"],
    [500, "$500.00"],
    [2000, "$2,000.00"],
    [5000, "$2,000.00"],
  ])("labels the actual resale shock at residual %s", (newResidual, label) => {
    const result = resultFor("car", { ...carDefault, newResidual });
    expect(result.insights[2].label).toBe(`Replacement ending value −${label}`);
  });
  it("does not count examples or unchanged submissions as completed user work", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn(() => ({ matches: false })),
    });
    const sink = vi.fn();
    configureAnalytics(sink);
    const { container } = render(<Calculator id="car" />);
    const form = container.querySelector("form")!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(sink).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Repair quote"), { target: { value: "3200" } });
    fireEvent.change(screen.getByLabelText("Repair quote"), { target: { value: "3500" } });
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(sink.mock.calls.map(([event]) => event.event)).toEqual([
      "calculator_start",
      "calculation_complete",
    ]);
    fireEvent.change(screen.getByLabelText("Years it will last once repaired"), {
      target: { value: "1" },
    });
    fireEvent.submit(form);
    expect(sink.mock.lastCall?.[0]).toEqual({ event: "calculation_incomplete", tool: "car" });
    expect(screen.getByRole("heading", { name: "Comparison incomplete" })).toBeVisible();
  });
});
