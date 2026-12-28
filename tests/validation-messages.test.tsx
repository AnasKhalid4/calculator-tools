// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { commuteDefault, carDefault, electricityDefault } from "../lib/defaults";
import { schemas } from "../lib/validation/schemas";
import { fieldErrors, fieldLabel } from "../lib/validation/messages";
import { formFields, forms } from "../lib/form-specs";
import { Calculator } from "../components/calculator/calculator";
afterEach(cleanup);

const issues = (id: keyof typeof schemas, input: unknown) => {
  const p = schemas[id].safeParse(input);
  if (p.success) throw new Error("expected a validation failure");
  return p.error.issues;
};

describe("validation messages", () => {
  it("names every schema field of the form-spec tools by its visible label", () => {
    for (const id of ["car", "rent", "commute"] as const)
      for (const field of formFields(forms[id]))
        expect(fieldLabel(id, [field.key])).toBe(field.label);
  });

  it("states the actual limit and keeps the strictest minimum", () => {
    const errors = fieldErrors(
      issues("commute", { ...commuteDefault, mpg: 0, gas: NaN, days: 2.5 }),
    );
    expect(errors).toEqual({
      mpg: "Enter 0.1 or more.",
      gas: "Enter a number.",
      days: "Enter a whole number.",
    });
    expect(fieldErrors(issues("commute", { ...commuteDefault, weeks: 53 }))).toEqual({
      weeks: "Enter 52 or less.",
    });
  });

  it("labels appliance rows by number and field, not by schema path", () => {
    const appliance = { ...electricityDefault.appliances[0], name: " ", watts: -1 };
    const errors = fieldErrors(
      issues("electricity", { ...electricityDefault, appliances: [appliance] }),
    );
    expect(errors).toEqual({
      "appliances.0.name": "Enter a name.",
      "appliances.0.watts": "Enter 0 or more.",
    });
    expect(fieldLabel("electricity", ["appliances", 0, "watts"])).toBe(
      "Appliance 1 power consumption",
    );
    expect(fieldLabel("electricity", ["rate"])).toBe("Electricity rate");
  });

  it("keeps custom rule messages unchanged", () => {
    const errors = fieldErrors(
      issues("car", { ...carDefault, financing: "loan", downPayment: 1_000_000 }),
    );
    expect(errors.downPayment).toBe(
      "Down payment plus trade-in cannot exceed the purchase price and fees.",
    );
    expect(fieldLabel("car", ["downPayment"])).toBe("Cash down payment");
  });

  it("shows labels in the error summary and moves focus to the field", () => {
    render(<Calculator id="commute" />);
    fireEvent.change(screen.getByLabelText("Vehicle fuel economy"), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: /Calculate my estimate/ }));
    const summary = screen.getByRole("alert");
    expect(summary).toHaveTextContent("Vehicle fuel economy: Enter 0.1 or more.");
    expect(summary).not.toHaveTextContent("mpg:");
    fireEvent.click(screen.getByRole("button", { name: "Vehicle fuel economy" }));
    expect(screen.getByLabelText("Vehicle fuel economy")).toHaveFocus();
  });

  it("waits for Calculate before listing problems, so the button never moves under a tap", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn(() => ({ matches: false })),
    });
    render(<Calculator id="commute" />);
    const mpg = screen.getByLabelText("Vehicle fuel economy");
    fireEvent.change(mpg, { target: { value: "0" } });
    // The press that takes the focus away ends before the message appears and moves the page.
    vi.useFakeTimers();
    fireEvent.pointerDown(window);
    fireEvent.blur(mpg);
    act(() => void vi.advanceTimersByTime(1000));
    expect(mpg).not.toHaveAccessibleDescription();
    fireEvent.pointerUp(window);
    act(() => void vi.advanceTimersByTime(1000));
    vi.useRealTimers();
    expect(mpg).toHaveAccessibleDescription("Enter 0.1 or more.");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Calculate my estimate/ }));
    expect(screen.getByRole("alert")).toHaveFocus();
    fireEvent.change(mpg, { target: { value: "30" } });
    fireEvent.click(screen.getByRole("button", { name: /Calculate my estimate/ }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("opens a collapsed section before focusing a field inside it", () => {
    const { container } = render(<Calculator id="car" />);
    const gas = screen.getByLabelText("Gas price per gallon");
    const details = gas.closest("details")!;
    expect(details.open).toBe(false);
    fireEvent.change(gas, { target: { value: "" } });
    fireEvent.submit(container.querySelector("form")!);
    fireEvent.click(screen.getByRole("button", { name: "Gas price per gallon" }));
    expect(details.open).toBe(true);
    expect(gas).toHaveFocus();
  });
});
