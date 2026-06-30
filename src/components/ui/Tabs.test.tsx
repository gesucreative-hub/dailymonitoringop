import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Tabs } from "./Tabs";

describe("Tabs", () => {
  const tabs = ["Tab A", "Tab B", "Tab C"];

  it("renders tabs correctly with aria attributes", () => {
    render(<Tabs tabs={tabs} activeTab="Tab A" onChange={() => {}} />);
    
    expect(screen.getByRole("tablist")).toBeInTheDocument();
    
    const tabA = screen.getByRole("tab", { name: "Tab A" });
    const tabB = screen.getByRole("tab", { name: "Tab B" });
    
    expect(tabA).toBeInTheDocument();
    expect(tabB).toBeInTheDocument();
    
    expect(tabA).toHaveAttribute("aria-selected", "true");
    expect(tabB).toHaveAttribute("aria-selected", "false");
  });

  it("handles onChange when tab is clicked", () => {
    const handleChange = vi.fn();
    render(<Tabs tabs={tabs} activeTab="Tab A" onChange={handleChange} />);
    
    fireEvent.click(screen.getByRole("tab", { name: "Tab B" }));
    expect(handleChange).toHaveBeenCalledWith("Tab B");
  });
});
