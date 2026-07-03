import { describe, expect, it } from "vitest";

function getColumnLetter(colIndex: number): string {
  let temp = colIndex;
  let letter = "";
  while (temp >= 0) {
    letter = String.fromCharCode((temp % 26) + 65) + letter;
    temp = Math.floor(temp / 26) - 1;
  }
  return letter;
}

describe("getColumnLetter helper", () => {
  it("translates column indexes to letter strings", () => {
    expect(getColumnLetter(0)).toBe("A");
    expect(getColumnLetter(25)).toBe("Z");
    expect(getColumnLetter(26)).toBe("AA");
  });
});
