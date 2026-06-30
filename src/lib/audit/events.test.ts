import { describe, expect, it } from "vitest";
import { createAuditEvent } from "./events";

describe("createAuditEvent", () => {
  it("creates structured local audit events", () => {
    const event = createAuditEvent("sync.completed", { normalizedRows: 3 });
    expect(event.type).toBe("sync.completed");
    expect(event.payload).toEqual({ normalizedRows: 3 });
    expect(event.id).toMatch(/^audit-/);
  });
});
