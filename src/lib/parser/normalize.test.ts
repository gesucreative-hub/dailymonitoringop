import { describe, expect, it } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "./normalize";

const completeHeaders = [
  "F.ID",
  "Name",
  "Program",
  "PU Loc",
  "DO Loc",
  "Guide",
  "T Vendor",
  "Driver",
  "PU Time",
];

const baseInput = {
  sourceSpreadsheetId: "source-1",
  sourceTabId: "tab-1",
  sourceTabTitle: "30 Jun",
  normalizedOpsDate: "2026-06-30",
  previousHashes: new Map<string, string>(),
};

describe("normalizeRows", () => {
  it("maps known tour ops headers into movement fields", () => {
    const result = normalizeRows({
      rows: SAMPLE_RAW_ROWS,
      sourceSpreadsheetId: "source-1",
      sourceTabId: "tab-1",
      sourceTabTitle: "30 Jun",
      normalizedOpsDate: "2026-06-30",
      previousHashes: new Map(),
    });

    expect(result.movements).toHaveLength(3);
    expect(result.movements[0].fileId).toBe("BP-2941");
    expect(result.movements[0].pickupLocation).toBe("Alila Ubud");
    expect(result.movements[0].numericPax).toBe(4);
    expect(result.trustState).toBe("synced");
  });

  it("preserves spreadsheet row index after blank rows", () => {
    const result = normalizeRows({
      ...baseInput,
      rows: [
        completeHeaders,
        [
          "BP-1",
          "Guest 1",
          "Program 1",
          "Hotel",
          "Airport",
          "Guide",
          "Vendor",
          "Driver",
          "09:00",
        ],
        [],
        [
          "BP-2",
          "Guest 2",
          "Program 2",
          "Villa",
          "Port",
          "Guide",
          "Vendor",
          "Driver",
          "10:00",
        ],
      ],
    });

    expect(result.movements).toHaveLength(2);
    expect(result.movements[1].sourceRowIndex).toBe(4);
  });

  it("skips whitespace-only rows", () => {
    const result = normalizeRows({
      ...baseInput,
      rows: [
        completeHeaders,
        ["  ", "\t", "", "   "],
        [
          "BP-1",
          "Guest",
          "Program",
          "Hotel",
          "Airport",
          "Guide",
          "Vendor",
          "Driver",
          "09:00",
        ],
      ],
    });

    expect(result.movements).toHaveLength(1);
    expect(result.movements[0].fileId).toBe("BP-1");
    expect(result.movements[0].sourceRowIndex).toBe(3);
  });

  it("marks parser warning when critical headers are missing", () => {
    const result = normalizeRows({
      rows: [
        ["F.ID", "Name"],
        ["BP-1", "Guest"],
      ],
      sourceSpreadsheetId: "source-1",
      sourceTabId: "tab-1",
      sourceTabTitle: "Bad Tab",
      normalizedOpsDate: "2026-06-30",
      previousHashes: new Map(),
    });

    expect(result.trustState).toBe("parser_warning");
    expect(result.warnings).toContain("Missing critical header: pickupTime");
  });

  it("marks parser warning when exactly one critical header is missing", () => {
    const headersMissingPickupTime = completeHeaders.filter(
      (header) => header !== "PU Time",
    );

    const result = normalizeRows({
      ...baseInput,
      rows: [
        headersMissingPickupTime,
        [
          "BP-1",
          "Guest",
          "Program",
          "Hotel",
          "Airport",
          "Guide",
          "Vendor",
          "Driver",
        ],
      ],
    });

    expect(result.warnings).toEqual(["Missing critical header: pickupTime"]);
    expect(result.movements[0].parserConfidence).toBeGreaterThanOrEqual(0.8);
    expect(result.trustState).toBe("parser_warning");
  });
});
