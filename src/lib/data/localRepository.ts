import type { AuditEvent } from "@/lib/audit/events";
import type {
  LocalReviewState,
  MovementRiskFlag,
  SyncRun,
  TourMovement,
} from "@/lib/domain/types";
import { db } from "./db";

export const localRepository = {
  async replaceMovements(
    movements: TourMovement[],
    risks: MovementRiskFlag[],
  ) {
    await db.transaction("rw", db.movements, db.risks, async () => {
      await db.movements.bulkPut(movements);
      await db.risks.bulkPut(risks);
    });
  },
  getMovementsByDate(date: string) {
    return db.movements.where("normalizedOpsDate").equals(date).toArray();
  },
  getRisks() {
    return db.risks.toArray();
  },
  saveReview(review: LocalReviewState) {
    return db.reviews.put(review);
  },
  saveSyncRun(syncRun: SyncRun) {
    return db.syncRuns.put(syncRun);
  },
  saveAuditEvent(event: AuditEvent) {
    return db.auditEvents.put(event);
  },
  clearLocalCache() {
    return db.transaction(
      "rw",
      db.movements,
      db.risks,
      db.reviews,
      db.syncRuns,
      db.auditEvents,
      async () => {
        await Promise.all([
          db.movements.clear(),
          db.risks.clear(),
          db.reviews.clear(),
          db.syncRuns.clear(),
          db.auditEvents.clear(),
        ]);
      },
    );
  },
};
