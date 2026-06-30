import { describe, expect, it } from "vitest";
import { createRowHash, createSourceRowKey } from "./hash";

describe("row identity", () => {
  it("creates stable keys from operational identity fields", () => {
    const key = createSourceRowKey({
      sourceTabTitle: "30 Jun",
      fileId: "BP-2941",
      guestName: "Maya Chen",
      program: "Ubud Cultural Tour",
      pickupTime: "09:15",
    });

    expect(key).toBe("30-jun::bp-2941::maya-chen::ubud-cultural-tour::09-15");
  });

  it("creates different hashes when meaningful row values change", () => {
    const first = createRowHash({ fileId: "BP-1", pickupTime: "09:00", guideName: "" });
    const second = createRowHash({ fileId: "BP-1", pickupTime: "10:00", guideName: "" });
    expect(first).not.toBe(second);
  });
});
