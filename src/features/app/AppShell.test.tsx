import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppShell } from "./AppShell";

describe("AppShell", () => {
  it("renders briefing-first navigation and handles tab switching", () => {
    render(<AppShell />);
    
    // Verify default tab
    expect(screen.getByRole("heading", { name: "Briefing" })).toBeInTheDocument();
    
    const briefingTab = screen.getByRole("tab", { name: "Briefing" });
    const movementsTab = screen.getByRole("tab", { name: "Movements" });
    const syncLogTab = screen.getByRole("tab", { name: "Sync Log" });

    expect(briefingTab).toBeInTheDocument();
    expect(movementsTab).toBeInTheDocument();
    expect(syncLogTab).toBeInTheDocument();

    // Verify initial ARIA selection
    expect(briefingTab).toHaveAttribute("aria-selected", "true");
    expect(movementsTab).toHaveAttribute("aria-selected", "false");

    // Click Movements tab
    fireEvent.click(movementsTab);

    // Verify tab changed
    expect(screen.getByRole("heading", { name: "Movements" })).toBeInTheDocument();
    expect(briefingTab).toHaveAttribute("aria-selected", "false");
    expect(movementsTab).toHaveAttribute("aria-selected", "true");
  });

  it("handles clicking sync mock data button", () => {
    const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    render(<AppShell />);
    
    const syncButton = screen.getByRole("button", { name: "Sync mock data" });
    fireEvent.click(syncButton);

    expect(consoleSpy).toHaveBeenCalledWith("Sync mock data triggered");
    consoleSpy.mockRestore();
  });
});
