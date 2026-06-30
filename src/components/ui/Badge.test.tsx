import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./Badge";

describe("Badge", () => {
  it("renders children correctly", () => {
    render(<Badge>Test Badge</Badge>);
    expect(screen.getByText("Test Badge")).toBeInTheDocument();
  });

  it("applies the neutral tone classes by default", () => {
    render(<Badge>Default</Badge>);
    const element = screen.getByText("Default");
    expect(element).toHaveClass("bg-espresso/10");
  });

  it("applies specific classes for different tones", () => {
    const { rerender } = render(<Badge tone="amber">Amber Tone</Badge>);
    expect(screen.getByText("Amber Tone")).toHaveClass("bg-amber/15");

    rerender(<Badge tone="rust">Rust Tone</Badge>);
    expect(screen.getByText("Rust Tone")).toHaveClass("bg-rust/15");

    rerender(<Badge tone="sage">Sage Tone</Badge>);
    expect(screen.getByText("Sage Tone")).toHaveClass("bg-sage/15");
  });
});
