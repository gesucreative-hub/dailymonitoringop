import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppShell } from "./AppShell";

describe("AppShell", () => {
  it("renders briefing-first navigation", () => {
    render(<AppShell />);
    expect(screen.getByRole("button", { name: "Briefing" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Movements" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sync Log" })).toBeInTheDocument();
  });
});
