import { describe, expect, it } from "vitest";
import { assertSheetsConfigured } from "./googleSheetsClient";

describe("assertSheetsConfigured", () => {
  it("returns disabled state without credentials", () => {
    expect(assertSheetsConfigured({ clientEmail: "", privateKey: "" })).toEqual({ configured: false, reason: "Google Sheets credentials are not configured." });
  });
});
