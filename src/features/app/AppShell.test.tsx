import React from "react";
import { render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { AppShell } from "./AppShell";
import { localRepository } from "@/lib/data/localRepository";

vi.mock("@/lib/data/localRepository", () => ({
  localRepository: {
    getMovementsByDate: vi.fn().mockResolvedValue([]),
    getRisks: vi.fn().mockResolvedValue([]),
    getReviews: vi.fn().mockResolvedValue([]),
    replaceMovements: vi.fn().mockResolvedValue(undefined),
    saveSyncRun: vi.fn().mockResolvedValue(undefined),
  },
}));

describe("AppShell DB Hydration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls getMovementsByDate on mount", async () => {
    render(<AppShell />);
    await waitFor(() => {
      expect(localRepository.getMovementsByDate).toHaveBeenCalledWith("2026-06-30");
    });
  });
});
