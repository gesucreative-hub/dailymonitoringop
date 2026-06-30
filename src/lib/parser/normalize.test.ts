import { describe, expect, it } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "./normalize";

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

  it("marks parser warning when critical headers are missing", () => {
    const result = normalizeRows({
      rows: [["F.ID", "Name"], ["BP-1", "Guest"]],
      sourceSpreadsheetId: "source-1",
      sourceTabId: "tab-1",
      sourceTabTitle: "Bad Tab",
      normalizedOpsDate: "2026-06-30",
      previousHashes: new Map(),
    });

    expect(result.trustState).toBe("parser_warning");
    expect(result.warnings).toContain("Missing critical header: pickupTime");
  });
});
