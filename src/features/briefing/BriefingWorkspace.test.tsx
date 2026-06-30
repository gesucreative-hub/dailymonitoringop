import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { detectRisks } from "@/lib/risk/rules";
import { BriefingWorkspace } from "./BriefingWorkspace";

const movements = normalizeRows({
  rows: SAMPLE_RAW_ROWS,
  sourceSpreadsheetId: "source-1",
  sourceTabId: "tab-1",
  sourceTabTitle: "30 Jun",
  normalizedOpsDate: "2026-06-30",
  previousHashes: new Map(),
}).movements;

describe("BriefingWorkspace", () => {
  it("shows readiness summary and attention count", () => {
    render(<BriefingWorkspace movements={movements} risks={detectRisks(movements)} lastSyncAt="15:00" />);
    expect(screen.getByText("Readiness Summary")).toBeInTheDocument();
    expect(screen.getByText("3 movements")).toBeInTheDocument();
    expect(screen.getByText("Today's attention")).toBeInTheDocument();
    expect(screen.getByText("Critical Advisories")).toBeInTheDocument();
    
    // Assert on active risks and logistic gaps counts rendering
    expect(screen.getByText("active risks")).toBeInTheDocument();
    expect(screen.getByText("logistics gaps")).toBeInTheDocument();
  });
});
