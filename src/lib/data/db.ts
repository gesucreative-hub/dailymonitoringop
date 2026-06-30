import type { AuditEvent } from "@/lib/audit/events";
import type {
  LocalReviewState,
  MovementRiskFlag,
  SyncRun,
  TourMovement,
} from "@/lib/domain/types";
import Dexie, { type Table } from "dexie";

export class TourOpsDatabase extends Dexie {
  movements!: Table<TourMovement, string>;
  risks!: Table<MovementRiskFlag, string>;
  reviews!: Table<LocalReviewState, string>;
  syncRuns!: Table<SyncRun, string>;
  auditEvents!: Table<AuditEvent, string>;

  constructor() {
    super("tour_ops_control_layer");
    this.version(1).stores({
      movements: "id, normalizedOpsDate, sourceTabId, changedSinceLastSync",
      risks: "id, movementId, ruleId, severity",
      reviews: "movementId, status, updatedAt",
      syncRuns: "id, sourceSpreadsheetId, startedAt, trustState",
      auditEvents: "id, type, createdAt",
    });
  }
}

let db: TourOpsDatabase | undefined;

export function getDb(): TourOpsDatabase {
  if (typeof indexedDB === "undefined") {
    throw new Error(
      "Local IndexedDB repository is only available in the browser.",
    );
  }

  db ??= new TourOpsDatabase();
  return db;
}
