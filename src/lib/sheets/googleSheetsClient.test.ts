import { describe, expect, it } from "vitest";
import { checkSheetsConfigured } from "./googleSheetsClient";

describe("checkSheetsConfigured", () => {
  it("returns disabled state without credentials", () => {
    expect(checkSheetsConfigured({ clientEmail: "", privateKey: "" })).toEqual({
      configured: false,
      reason: "Google Sheets credentials are not configured.",
    });
  });

  it("returns configured state with all credentials present", () => {
    expect(checkSheetsConfigured({ clientEmail: "ops@company.com", privateKey: "pem-key-secret" })).toEqual({
      configured: true,
    });
  });

  it("validates that email and key must exist", () => {
    expect(checkSheetsConfigured({ clientEmail: "a@b.com", privateKey: "-----BEGIN..." })).toEqual({ configured: true });
  });

  it("returns disabled state when clientEmail is missing", () => {
    expect(checkSheetsConfigured({ privateKey: "pem-key-secret" })).toEqual({
      configured: false,
      reason: "Google Sheets credentials are not configured.",
    });
  });

  it("returns disabled state when privateKey is missing", () => {
    expect(checkSheetsConfigured({ clientEmail: "ops@company.com" })).toEqual({
      configured: false,
      reason: "Google Sheets credentials are not configured.",
    });
  });
});
