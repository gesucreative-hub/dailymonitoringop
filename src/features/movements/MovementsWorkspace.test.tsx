import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { detectRisks } from "@/lib/risk/rules";
import { MovementsWorkspace } from "./MovementsWorkspace";

const movements = normalizeRows({
  rows: SAMPLE_RAW_ROWS,
  sourceSpreadsheetId: "source-1",
  sourceTabId: "tab-1",
  sourceTabTitle: "30 Jun",
  normalizedOpsDate: "2026-06-30",
  previousHashes: new Map(),
}).movements;

describe("MovementsWorkspace", () => {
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
});
