import type { MovementCoreFields, RawSheetRow, TourMovement, TrustState } from "@/lib/domain/types";
import { createRowHash, createSourceRowKey } from "@/lib/rowIdentity/hash";
import { buildHeaderMap } from "./headerAliases";

const fields: (keyof MovementCoreFields)[] = [
  "fileId",
  "sourceOpsDateRaw",
  "agent",
  "guestName",
  "adult",
  "child",
  "pax",
  "program",
  "arrivalBy",
  "pickupLocation",
  "dropoffLocation",
  "guideName",
  "guidePhone",
  "transportVendor",
  "driverOrVehicle",
  "pickupTime",
  "standbyTime",
  "remark",
  "standbyLocation",
];

type NormalizeRowsInput = {
  rows: RawSheetRow[];
  sourceSpreadsheetId: string;
  sourceTabId: string;
  sourceTabTitle: string;
  normalizedOpsDate: string;
  previousHashes: Map<string, string>;
};

type NormalizeRowsResult = {
  movements: TourMovement[];
  warnings: string[];
  trustState: TrustState;
};

export function normalizeRows(input: NormalizeRowsInput): NormalizeRowsResult {
  const [headers, ...dataRows] = input.rows;
  if (!headers) {
    return { movements: [], warnings: ["Missing header row"], trustState: "parser_failed" };
  }

  const headerResult = buildHeaderMap(headers);
  const now = new Date().toISOString();
  const movements = dataRows
    .filter((row) => row.some(Boolean))
    .map((row, index) => {
      const core = Object.fromEntries(
        fields.map((field) => {
          const headerIndex = headerResult.map[field];
          return [field, headerIndex === undefined ? "" : row[headerIndex] ?? ""];
        }),
      ) as MovementCoreFields;

      const numericPax = Number(core.pax || Number(core.adult || 0) + Number(core.child || 0));
      const sourceRowKey = createSourceRowKey({
        sourceTabTitle: input.sourceTabTitle,
        fileId: core.fileId,
        guestName: core.guestName,
        program: core.program,
        pickupTime: core.pickupTime,
      });
      const rowHash = createRowHash(core);

      return {
        ...core,
        id: sourceRowKey,
        sourceSpreadsheetId: input.sourceSpreadsheetId,
        sourceTabId: input.sourceTabId,
        sourceTabTitle: input.sourceTabTitle,
        sourceRowIndex: index + 1,
        sourceRowKey,
        rowHash,
        changedSinceLastSync:
          input.previousHashes.get(sourceRowKey) !== undefined &&
          input.previousHashes.get(sourceRowKey) !== rowHash,
        normalizedOpsDate: input.normalizedOpsDate,
        numericPax: Number.isFinite(numericPax) ? numericPax : null,
        parserConfidence: headerResult.confidence,
        parserWarnings: headerResult.warnings,
        createdAt: now,
        updatedAt: now,
      };
    });

  return {
    movements,
    warnings: headerResult.warnings,
    trustState: headerResult.confidence >= 0.8 ? "synced" : "parser_warning",
  };
}
