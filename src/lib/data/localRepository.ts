import type { AuditEvent } from "@/lib/audit/events";
import type {
  LocalReviewState,
  MovementRiskFlag,
  SyncRun,
  TourMovement,
} from "@/lib/domain/types";
import { getDb } from "./db";

export const localRepository = {
  async replaceMovements(movements: TourMovement[], risks: MovementRiskFlag[]) {
    const db = getDb();

    await db.transaction("rw", db.movements, db.risks, async () => {
      await db.movements.clear();
      await db.risks.clear();
      await db.movements.bulkPut(movements);
      await db.risks.bulkPut(risks);
    });
  },
  getMovementsByDate(date: string) {
    const db = getDb();

    return db.movements.where("normalizedOpsDate").equals(date).toArray();
  },
  getRisks() {
    const db = getDb();

    return db.risks.toArray();
  },
  saveReview(review: LocalReviewState) {
    const db = getDb();

    return db.reviews.put(review);
  },
  saveSyncRun(syncRun: SyncRun) {
    const db = getDb();

    return db.syncRuns.put(syncRun);
  },
  saveAuditEvent(event: AuditEvent) {
    const db = getDb();

    return db.auditEvents.put(event);
  },
  clearLocalCache() {
    const db = getDb();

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
