import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card } from "./Card";

describe("Card", () => {
  it("renders children correctly", () => {
    render(<Card><div data-testid="child">Card content</div></Card>);
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });

  it("applies default classes and overrides classname", () => {
    const { container } = render(<Card className="custom-class">Content</Card>);
    const outerDiv = container.firstChild;
    expect(outerDiv).toHaveClass("custom-class");
    expect(outerDiv).toHaveClass("bg-white/45");
  });
});
