import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { detectRisks } from "@/lib/risk/rules";
import { RisksWorkspace } from "./RisksWorkspace";

const movements = normalizeRows({
  rows: SAMPLE_RAW_ROWS,
  sourceSpreadsheetId: "source-1",
  sourceTabId: "tab-1",
  sourceTabTitle: "30 Jun",
  normalizedOpsDate: "2026-06-30",
  previousHashes: new Map(),
}).movements;

describe("RisksWorkspace", () => {
  it("renders risk board listing warnings and logistics advisories", () => {
    render(<RisksWorkspace movements={movements} risks={detectRisks(movements)} />);

    expect(screen.getByText("Daily Risk Audit")).toBeInTheDocument();
    expect(screen.getByText(/Logistics advisories/i)).toBeInTheDocument();
  });
});
