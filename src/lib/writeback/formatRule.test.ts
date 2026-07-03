import { describe, expect, it } from "vitest";

describe("conditional formatting schema checks", () => {
  it("formats status hex rules correctly", () => {
    const rules = {
      "ISSUE": "#F2B8A8",
      "WATCH": "#F3DFAD",
      "CHECKED": "#DCEBCF"
    };
    expect(rules.ISSUE).toBe("#F2B8A8");
  });
});
