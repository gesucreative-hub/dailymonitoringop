import { describe, expect, it } from "vitest";
import { createWriteBackPreview } from "./preview";

describe("createWriteBackPreview", () => {
  it("creates app-control column updates only", () => {
    const preview = createWriteBackPreview({
      tabTitle: "30 Jun",
      rowNumber: 5,
      reviewedBy: "Surya",
      movementId: "row-1",
      status: "WATCH",
      flag: "Missing guide",
      note: "Call ops",
    });
    expect(preview.updates.map((update) => update.column)).toEqual([
      "App Row ID",
      "App Status",
      "App Flag",
      "App Note",
      "Last App Sync",
      "Reviewed By",
    ]);
    expect(preview.blocked).toBe(false);
  });
});
