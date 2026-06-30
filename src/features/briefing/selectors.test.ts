import { describe, expect, it } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { detectRisks } from "@/lib/risk/rules";
import { buildBriefingSummary } from "./selectors";

const movements = normalizeRows({
  rows: SAMPLE_RAW_ROWS,
  sourceSpreadsheetId: "source-1",
  sourceTabId: "tab-1",
  sourceTabTitle: "30 Jun",
  normalizedOpsDate: "2026-06-30",
  previousHashes: new Map(),
}).movements;

describe("buildBriefingSummary", () => {
  it("summarizes readiness counts", () => {
    const summary = buildBriefingSummary({
      movements,
      risks: detectRisks(movements),
      lastSyncAt: "2026-06-30T08:00:00.000Z",
    });
    expect(summary.totalMovements).toBe(3);
    expect(summary.unresolvedRisks).toBe(5);
    expect(summary.changedRows).toBe(0);
    expect(summary.missingAssignments).toBe(2);
    expect(summary.highSeverityRisks).toHaveLength(1);
    expect(
      summary.nextMovements.map((movement) => movement.pickupTime),
    ).toEqual(["09:15", "10:40", "15:00"]);
    expect(summary.lastSyncAt).toBe("2026-06-30T08:00:00.000Z");
  });
});
