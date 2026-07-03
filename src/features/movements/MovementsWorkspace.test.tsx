import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { detectRisks } from "@/lib/risk/rules";
import { MovementsWorkspace } from "./MovementsWorkspace";
import { localRepository } from "@/lib/data/localRepository";

const movements = normalizeRows({
  rows: SAMPLE_RAW_ROWS,
  sourceSpreadsheetId: "source-1",
  sourceTabId: "tab-1",
  sourceTabTitle: "30 Jun",
  normalizedOpsDate: "2026-06-30",
  previousHashes: new Map(),
}).movements;

describe("MovementsWorkspace", () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let alertMock: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let fetchMock: any;

  beforeEach(() => {
    alertMock = vi.spyOn(window, "alert").mockImplementation(() => {});
    fetchMock = vi.fn();
    global.fetch = fetchMock;
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders daily movements table with mock rows", () => {
    const handleMovementSelect = vi.fn();
    render(
      <MovementsWorkspace
        movements={movements}
        risks={detectRisks(movements)}
        onMovementSelect={handleMovementSelect}
      />
    );

    // Verify headers
    expect(screen.getByText("Time")).toBeInTheDocument();
    expect(screen.getByText("Guest")).toBeInTheDocument();
    
    // Verify a mock row (Maya Chen)
    expect(screen.getByText("Maya Chen")).toBeInTheDocument();
  });

  it("alerts to configure spreadsheet ID if missing when applying formatting", async () => {
    render(
      <MovementsWorkspace
        movements={movements}
        risks={[]}
      />
    );

    const formatBtn = screen.getByText("Configure Sheet Format Rules");
    fireEvent.click(formatBtn);

    expect(alertMock).toHaveBeenCalledWith("Please configure Spreadsheet ID in Settings workspace.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("calls apply formatting api and alerts success when spreadsheet ID is present", async () => {
    localStorage.setItem("setting_spreadsheet_id", "spread-123");
    fetchMock.mockResolvedValueOnce({
      json: async () => ({ ok: true }),
    });

    render(
      <MovementsWorkspace
        movements={movements}
        risks={[]}
      />
    );

    const formatBtn = screen.getByText("Configure Sheet Format Rules");
    fireEvent.click(formatBtn);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/api/sheets/formatting/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spreadsheetId: "spread-123",
          tabTitle: "30 Jun",
        }),
      });
    });

    expect(alertMock).toHaveBeenCalledWith("Conditional formatting setup successfully applied!");
  });

  it("alerts failure message when apply formatting fails", async () => {
    localStorage.setItem("setting_spreadsheet_id", "spread-123");
    fetchMock.mockResolvedValueOnce({
      json: async () => ({ ok: false, reason: "Invalid permissions" }),
    });

    render(
      <MovementsWorkspace
        movements={movements}
        risks={[]}
      />
    );

    const formatBtn = screen.getByText("Configure Sheet Format Rules");
    fireEvent.click(formatBtn);

    await waitFor(() => {
      expect(alertMock).toHaveBeenCalledWith("Failed: Invalid permissions");
    });
  });

  it("alerts network error when apply formatting fetch throws", async () => {
    localStorage.setItem("setting_spreadsheet_id", "spread-123");
    fetchMock.mockRejectedValueOnce(new Error("Timeout"));

    render(
      <MovementsWorkspace
        movements={movements}
        risks={[]}
      />
    );

    const formatBtn = screen.getByText("Configure Sheet Format Rules");
    fireEvent.click(formatBtn);

    await waitFor(() => {
      expect(alertMock).toHaveBeenCalledWith("Network error: Timeout");
    });
  });

  it("alerts to configure spreadsheet ID/writeback if missing when pushing status", async () => {
    render(
      <MovementsWorkspace
        movements={movements}
        risks={[]}
      />
    );

    const pushBtns = screen.getAllByText("Push Status");
    fireEvent.click(pushBtns[0]);

    expect(alertMock).toHaveBeenCalledWith("Please configure Spreadsheet ID and enable Write-back in Settings workspace.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("calls push row api and alerts success when config is present", async () => {
    localStorage.setItem("setting_spreadsheet_id", "spread-123");
    localStorage.setItem("setting_write_back_enabled", "true");
    
    vi.spyOn(localRepository, "getReviews").mockResolvedValueOnce([
      {
        movementId: movements[0].id,
        status: "CHECKED",
        note: "Verified guide details",
        reviewedBy: "Test User",
        updatedAt: "2026-07-03",
      },
    ]);

    fetchMock.mockResolvedValueOnce({
      json: async () => ({ ok: true }),
    });

    render(
      <MovementsWorkspace
        movements={movements}
        risks={[]}
      />
    );

    const pushBtns = screen.getAllByText("Push Status");
    fireEvent.click(pushBtns[0]);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/api/sheets/write-commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spreadsheetId: "spread-123",
          tabTitle: movements[0].sourceTabTitle,
          rowNumber: movements[0].sourceRowIndex,
          movementId: movements[0].id,
          status: "CHECKED",
          flag: "",
          note: "Verified guide details",
          reviewedBy: "Local User",
          guestName: movements[0].guestName,
        }),
      });
    });

    expect(alertMock).toHaveBeenCalledWith("Status pushed successfully to Google Sheet!");
  });

  it("alerts failure message when push status fails", async () => {
    localStorage.setItem("setting_spreadsheet_id", "spread-123");
    localStorage.setItem("setting_write_back_enabled", "true");
    
    vi.spyOn(localRepository, "getReviews").mockResolvedValueOnce([]);

    fetchMock.mockResolvedValueOnce({
      json: async () => ({ ok: false, reason: "Lock timeout" }),
    });

    render(
      <MovementsWorkspace
        movements={movements}
        risks={[]}
      />
    );

    const pushBtns = screen.getAllByText("Push Status");
    fireEvent.click(pushBtns[0]);

    await waitFor(() => {
      expect(alertMock).toHaveBeenCalledWith("Failed to push: Lock timeout");
    });
  });

  it("alerts network error when push status fetch throws", async () => {
    localStorage.setItem("setting_spreadsheet_id", "spread-123");
    localStorage.setItem("setting_write_back_enabled", "true");
    
    vi.spyOn(localRepository, "getReviews").mockResolvedValueOnce([]);

    fetchMock.mockRejectedValueOnce(new Error("Connection reset"));

    render(
      <MovementsWorkspace
        movements={movements}
        risks={[]}
      />
    );

    const pushBtns = screen.getAllByText("Push Status");
    fireEvent.click(pushBtns[0]);

    await waitFor(() => {
      expect(alertMock).toHaveBeenCalledWith("Network error: Connection reset");
    });
  });
});
