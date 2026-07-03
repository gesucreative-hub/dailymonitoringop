import "fake-indexeddb/auto";

import { createAuditEvent } from "@/lib/audit/events";
import type {
  LocalReviewState,
  MovementRiskFlag,
  SyncRun,
  TourMovement,
} from "@/lib/domain/types";
import { afterEach, describe, expect, it } from "vitest";
import { getDb } from "./db";
import { localRepository } from "./localRepository";

function createMovement(
  id: string,
  overrides: Partial<TourMovement> = {},
): TourMovement {
  return {
    id,
    fileId: `file-${id}`,
    sourceSpreadsheetId: "spreadsheet-1",
    sourceTabId: "tab-1",
    sourceTabTitle: "Ops",
    sourceRowIndex: 1,
    sourceRowKey: `tab-1:${id}`,
    rowHash: `hash-${id}`,
    changedSinceLastSync: false,
    sourceOpsDateRaw: "2026-06-30",
    normalizedOpsDate: "2026-06-30",
    agent: "Agent",
    guestName: "Guest",
    adult: "2",
    child: "0",
    pax: "2",
    numericPax: 2,
    program: "Tour",
    arrivalBy: "Flight",
    pickupLocation: "Hotel",
    dropoffLocation: "Airport",
    guideName: "Guide",
    guidePhone: "123",
    transportVendor: "Vendor",
    driverOrVehicle: "Driver",
    pickupTime: "09:00",
    standbyTime: "08:30",
    remark: "",
    standbyLocation: "Lobby",
    parserConfidence: 1,
    parserWarnings: [],
    createdAt: "2026-06-30T00:00:00.000Z",
    updatedAt: "2026-06-30T00:00:00.000Z",
    ...overrides,
  };
}

function createRisk(
  id: string,
  movementId: string,
  overrides: Partial<MovementRiskFlag> = {},
): MovementRiskFlag {
  return {
    id,
    movementId,
    ruleId: "rule-1",
    severity: "medium",
    label: "Risk",
    affectedField: "row",
    explanation: "Risk explanation",
    ...overrides,
  };
}

function createReview(overrides: Partial<LocalReviewState> = {}): LocalReviewState {
  return {
    movementId: "movement-1",
    status: "CHECKED",
    note: "Reviewed",
    reviewedBy: "tester",
    updatedAt: "2026-06-30T01:00:00.000Z",
    ...overrides,
  };
}

function createSyncRun(overrides: Partial<SyncRun> = {}): SyncRun {
  return {
    id: "sync-1",
    sourceSpreadsheetId: "spreadsheet-1",
    startedAt: "2026-06-30T00:00:00.000Z",
    completedAt: "2026-06-30T00:01:00.000Z",
    trustState: "synced",
    processedTabs: 1,
    failedTabs: 0,
    rawRows: 1,
    normalizedRows: 1,
    message: "Sync complete",
    ...overrides,
  };
}

describe("localRepository", () => {
  afterEach(async () => {
    await localRepository.clearLocalCache();
  });

  it("replaces stale movements and risks", async () => {
    await localRepository.replaceMovements(
      [createMovement("stale-movement")],
      [createRisk("stale-risk", "stale-movement")],
    );

    await localRepository.replaceMovements(
      [createMovement("fresh-movement", { normalizedOpsDate: "2026-07-01" })],
      [createRisk("fresh-risk", "fresh-movement")],
    );

    await expect(localRepository.getMovementsByDate("2026-06-30")).resolves.toEqual(
      [],
    );
    await expect(localRepository.getMovementsByDate("2026-07-01")).resolves.toEqual(
      [expect.objectContaining({ id: "fresh-movement" })],
    );
    await expect(localRepository.getRisks()).resolves.toEqual([
      expect.objectContaining({ id: "fresh-risk", movementId: "fresh-movement" }),
    ]);
  });

  it("clears movements, risks, reviews, sync runs, and audit events", async () => {
    const db = getDb();

    await localRepository.replaceMovements(
      [createMovement("movement-1")],
      [createRisk("risk-1", "movement-1")],
    );
    await localRepository.saveReview(createReview());
    await localRepository.saveSyncRun(createSyncRun());
    await localRepository.saveAuditEvent(
      createAuditEvent("sync.completed", { normalizedRows: 1 }),
    );

    await localRepository.clearLocalCache();

    await expect(db.movements.count()).resolves.toBe(0);
    await expect(db.risks.count()).resolves.toBe(0);
    await expect(db.reviews.count()).resolves.toBe(0);
    await expect(db.syncRuns.count()).resolves.toBe(0);
    await expect(db.auditEvents.count()).resolves.toBe(0);
  });

  it("persists reviews, sync runs, and audit events", async () => {
    const review = createReview({ movementId: "movement-2", note: "Looks good" });
    const syncRun = createSyncRun({ id: "sync-2", normalizedRows: 3 });
    const auditEvent = createAuditEvent("review.updated", {
      movementId: "movement-2",
    });

    await localRepository.saveReview(review);
    await localRepository.saveSyncRun(syncRun);
    await localRepository.saveAuditEvent(auditEvent);

    await expect(localRepository.getReviews()).resolves.toContainEqual(review);
    await expect(localRepository.getSyncRuns()).resolves.toContainEqual(syncRun);
    await expect(localRepository.getAuditEvents()).resolves.toContainEqual(auditEvent);
  });

  it("retrieves a review by movement ID", async () => {
    const review = createReview({ movementId: "movement-3", note: "Direct lookup test" });
    await localRepository.saveReview(review);

    await expect(localRepository.getReviewByMovementId("movement-3")).resolves.toEqual(review);
    await expect(localRepository.getReviewByMovementId("non-existent")).resolves.toBeUndefined();
  });

  it("cleans up orphaned reviews when replacing movements", async () => {
    const review = createReview({ movementId: "movement-to-be-orphaned" });
    await localRepository.saveReview(review);

    const freshMovement = createMovement("fresh-movement-id");
    await localRepository.replaceMovements([freshMovement], []);

    await expect(localRepository.getReviews()).resolves.toEqual([]);
  });

  it("throws a clear error when IndexedDB is not available", () => {
    const originalIndexedDB = globalThis.indexedDB;

    Object.defineProperty(globalThis, "indexedDB", {
      configurable: true,
      value: undefined,
    });

    try {
      expect(() => getDb()).toThrow(
        "Local IndexedDB repository is only available in the browser.",
      );
    } finally {
      Object.defineProperty(globalThis, "indexedDB", {
        configurable: true,
        value: originalIndexedDB,
      });
    }
  });
});
