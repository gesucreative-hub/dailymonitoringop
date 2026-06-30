import { describe, expect, it } from "vitest";
import { createStatusFormattingRules } from "./conditionalFormatting";

describe("createStatusFormattingRules", () => {
  it("creates status to color mappings", () => {
    const rules = createStatusFormattingRules("A2:Z500", "App Status");
    expect(rules).toContainEqual({
      status: "ISSUE",
      range: "A2:Z500",
      statusColumn: "App Status",
      color: "#F2B8A8",
    });
  });
});
