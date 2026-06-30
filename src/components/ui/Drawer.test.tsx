import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Drawer } from "./Drawer";

describe("Drawer", () => {
  it("does not render when open is false", () => {
    const { container } = render(
      <Drawer open={false} onClose={() => {}}>
        <div>Drawer Content</div>
      </Drawer>
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders when open is true with title", () => {
    render(
      <Drawer open={true} onClose={() => {}} title="Test Title">
        <div>Drawer Content</div>
      </Drawer>
    );
    expect(screen.getByText("Test Title")).toBeInTheDocument();
    expect(screen.getByText("Drawer Content")).toBeInTheDocument();
  });

  it("handles onClose trigger on close button click", () => {
    const handleClose = vi.fn();
    render(
      <Drawer open={true} onClose={handleClose}>
        <div>Content</div>
      </Drawer>
    );
    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("handles onClose trigger on backdrop click", () => {
    const handleClose = vi.fn();
    const { container } = render(
      <Drawer open={true} onClose={handleClose}>
        <div>Content</div>
      </Drawer>
    );
    fireEvent.click(container.firstChild!);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when Escape key is pressed", () => {
    const handleClose = vi.fn();
    render(
      <Drawer open={true} onClose={handleClose}>
        <div>Content</div>
      </Drawer>
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
