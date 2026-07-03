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

    await db.transaction("rw", db.movements, db.risks, db.reviews, async () => {
      await db.movements.clear();
      await db.risks.clear();
      await db.movements.bulkPut(movements);
      await db.risks.bulkPut(risks);

      // Clean up orphaned reviews
      const movementIds = new Set(movements.map((m) => m.id));
      const allReviews = await db.reviews.toArray();
      const orphanedReviews = allReviews.filter(
        (r) => !movementIds.has(r.movementId),
      );
      if (orphanedReviews.length > 0) {
        await db.reviews.bulkDelete(orphanedReviews.map((r) => r.movementId));
      }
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
  getReviews() {
    const db = getDb();
    return db.reviews.toArray();
  },
  getReviewByMovementId(movementId: string) {
    const db = getDb();
    return db.reviews.get(movementId);
  },
  saveSyncRun(syncRun: SyncRun) {
    const db = getDb();

    return db.syncRuns.put(syncRun);
  },
  getSyncRuns() {
    const db = getDb();
    return db.syncRuns.toArray();
  },
  saveAuditEvent(event: AuditEvent) {
    const db = getDb();

    return db.auditEvents.put(event);
  },
  getAuditEvents() {
    const db = getDb();
    return db.auditEvents.toArray();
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
