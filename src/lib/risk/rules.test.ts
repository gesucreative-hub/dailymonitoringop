import { describe, expect, it } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { detectRisks } from "./rules";

const movements = normalizeRows({
  rows: SAMPLE_RAW_ROWS,
  sourceSpreadsheetId: "source-1",
  sourceTabId: "tab-1",
  sourceTabTitle: "30 Jun",
  normalizedOpsDate: "2026-06-30",
  previousHashes: new Map(),
}).movements;

describe("detectRisks", () => {
  it("flags missing guide, missing transport, important remarks, and time anomaly", () => {
    const risks = detectRisks(movements);
    expect(risks.some((risk) => risk.ruleId === "MISSING_GUIDE")).toBe(true);
    expect(risks.some((risk) => risk.ruleId === "MISSING_TRANSPORT")).toBe(
      true,
    );
    expect(risks.some((risk) => risk.ruleId === "IMPORTANT_REMARK")).toBe(true);
    expect(risks.some((risk) => risk.ruleId === "TIME_ANOMALY")).toBe(true);
  });

  it("does not flag non-padded standby time before pickup as an anomaly", () => {
    const risks = detectRisks([
      { ...movements[0], standbyTime: "9:30", pickupTime: "10:00" },
    ]);
    expect(risks.some((risk) => risk.ruleId === "TIME_ANOMALY")).toBe(false);
  });
});
