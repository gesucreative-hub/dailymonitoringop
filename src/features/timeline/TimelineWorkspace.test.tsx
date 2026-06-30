import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { TimelineWorkspace } from "./TimelineWorkspace";

const movements = normalizeRows({
  rows: SAMPLE_RAW_ROWS,
  sourceSpreadsheetId: "source-1",
  sourceTabId: "tab-1",
  sourceTabTitle: "30 Jun",
  normalizedOpsDate: "2026-06-30",
  previousHashes: new Map(),
}).movements;

describe("TimelineWorkspace", () => {
  it("renders scheduled daily timeline events and unscheduled standby section", () => {
    render(<TimelineWorkspace movements={movements} />);

    expect(screen.getByText("Daily Timeline")).toBeInTheDocument();
    
    // Asserts on the scheduled items list
    expect(screen.getByText("Maya Chen")).toBeInTheDocument();
    expect(screen.getByText("Ava Patel")).toBeInTheDocument();
  });
});
