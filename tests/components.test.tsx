// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { Field } from "../components/calculator/field";
afterEach(cleanup);
describe("accessible form field", () => {
  it("keeps a visible label associated with its control", () => {
    render(
      <Field
        spec={{ key: "rent", label: "Monthly rent", unit: "$" }}
        value={1800}
        onChange={() => {}}
      />,
    );
    expect(screen.getByLabelText("Monthly rent")).toHaveValue(1800);
  });
  it("associates an inline error with the input", () => {
    render(
      <Field
        spec={{ key: "mpg", label: "Vehicle MPG" }}
        value={0}
        error="Enter MPG greater than zero."
        onChange={() => {}}
      />,
    );
    const input = screen.getByLabelText("Vehicle MPG");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter MPG greater than zero.");
  });
  it("preserves a blank optional input instead of silently converting it to zero", () => {
    const change = vi.fn();
    render(
      <Field
        spec={{ key: "takeHome", label: "Take-home pay", optional: true }}
        value={null}
        onChange={change}
      />,
    );
    const input = screen.getByLabelText(/Take-home pay/);
    expect(input).toHaveValue(null);
    fireEvent.change(input, { target: { value: "4800" } });
    expect(change).toHaveBeenCalledWith("4800");
  });
  it("uses the source hint as its accessible description", () => {
    render(
      <Field
        spec={{ key: "rate", label: "Rate", hint: "Enter cents per kWh." }}
        value={18.44}
        onChange={() => {}}
      />,
    );
    expect(screen.getByLabelText("Rate")).toHaveAccessibleDescription("Enter cents per kWh.");
  });
});
