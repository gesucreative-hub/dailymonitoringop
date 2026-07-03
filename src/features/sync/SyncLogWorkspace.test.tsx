import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { SyncLogWorkspace } from "./SyncLogWorkspace";
import { localRepository } from "@/lib/data/localRepository";

vi.mock("@/lib/data/localRepository", () => {
  return {
    localRepository: {
      getSyncRuns: vi.fn(),
    },
  };
});

describe("SyncLogWorkspace", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("renders empty state when there are no sync runs", async () => {
    vi.mocked(localRepository.getSyncRuns).mockResolvedValue([]);

    render(<SyncLogWorkspace />);

    // Wait for the mock request to resolve and state to update
    await waitFor(() => {
      expect(screen.getByText("No sync runs recorded")).toBeInTheDocument();
    });
    expect(screen.getByText("No synchronization runs logged yet. Click sync to retrieve data.")).toBeInTheDocument();
  });

  it("renders sync runs sorted by startedAt descending", async () => {
    vi.mocked(localRepository.getSyncRuns).mockResolvedValue([
      {
        id: "sync-old",
        sourceSpreadsheetId: "source-1",
        startedAt: "2026-06-30 14:00:00",
        completedAt: "2026-06-30 14:00:03",
        trustState: "synced",
        processedTabs: 1,
        failedTabs: 0,
        rawRows: 24,
        normalizedRows: 24,
        message: "Old sync completed",
      },
      {
        id: "sync-new",
        sourceSpreadsheetId: "source-1",
        startedAt: "2026-06-30 15:00:00",
        completedAt: "2026-06-30 15:00:03",
        trustState: "synced",
        processedTabs: 1,
        failedTabs: 1,
        rawRows: 24,
        normalizedRows: 24,
        message: "New sync completed",
      },
    ]);

    render(<SyncLogWorkspace />);

    await waitFor(() => {
      expect(screen.getByText("2 runs logged")).toBeInTheDocument();
    });

    const rows = screen.getAllByRole("row");
    // Row 0 is header.
    // Row 1 should be the new sync.
    // Row 2 should be the old sync.
    expect(rows[1]).toHaveTextContent("sync-new");
    expect(rows[1]).toHaveTextContent("New sync completed");
    expect(rows[1]).toHaveTextContent("1 tabs failed");

    expect(rows[2]).toHaveTextContent("sync-old");
    expect(rows[2]).toHaveTextContent("Old sync completed");
  });
});
