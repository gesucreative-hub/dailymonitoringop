import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { PeopleTransportWorkspace } from "./PeopleTransportWorkspace";

const movements = normalizeRows({
  rows: SAMPLE_RAW_ROWS,
  sourceSpreadsheetId: "source-1",
  sourceTabId: "tab-1",
  sourceTabTitle: "30 Jun",
  normalizedOpsDate: "2026-06-30",
  previousHashes: new Map(),
}).movements;

describe("PeopleTransportWorkspace", () => {
  it("renders guides directory, fleet directory, and vendor directory", () => {
    render(<PeopleTransportWorkspace movements={movements} />);

    expect(screen.getByText("Guides Directory")).toBeInTheDocument();
    expect(screen.getByText("Drivers & Fleet")).toBeInTheDocument();
    expect(screen.getByText("Transport Vendors")).toBeInTheDocument();
  });
});
