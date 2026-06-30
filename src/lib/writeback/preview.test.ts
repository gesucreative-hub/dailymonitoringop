import { describe, expect, it } from "vitest";
import { createWriteBackPreview } from "./preview";

describe("createWriteBackPreview", () => {
  it("creates app-control column updates with correct values", () => {
    const preview = createWriteBackPreview({
      tabTitle: "30 Jun",
      rowNumber: 5,
      reviewedBy: "Surya",
      movementId: "row-1",
      status: "WATCH",
      flag: "Missing guide",
      note: "Call ops",
    });

    // Check updates columns list
    expect(preview.updates.map((update) => update.column)).toEqual([
      "App Row ID",
      "App Status",
      "App Flag",
      "App Note",
      "Last App Sync",
      "Reviewed By",
    ]);

    // Verify individual column values
    const getVal = (col: string) => preview.updates.find((u) => u.column === col)?.value;
    expect(getVal("App Row ID")).toBe("row-1");
    expect(getVal("App Status")).toBe("WATCH");
    expect(getVal("App Flag")).toBe("Missing guide");
    expect(getVal("App Note")).toBe("Call ops");
    expect(getVal("Reviewed By")).toBe("Surya");

    // Validate ISO timestamp format for Last App Sync
    const lastSync = getVal("Last App Sync");
    expect(lastSync).toBeDefined();
    expect(new Date(lastSync!).toISOString()).toBe(lastSync);

    expect(preview.blocked).toBe(false);
  });
});
