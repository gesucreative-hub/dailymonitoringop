import { describe, expect, it } from "vitest";
import { getColumnLetter } from "./columnOffset";

describe("getColumnLetter helper", () => {
  it("translates column indexes to letter strings", () => {
    expect(getColumnLetter(0)).toBe("A");
    expect(getColumnLetter(25)).toBe("Z");
    expect(getColumnLetter(26)).toBe("AA");
  });
});
