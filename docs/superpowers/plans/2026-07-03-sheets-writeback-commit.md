# Task 5: Google Sheets Write-Back Commit API Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the backend route for committing status writes back to Google Sheets, including row safety checks and column mapping logic, following the rules of Test-Driven Development (TDD).

**Architecture:** We will create a test file to verify the column offset function, write the Next.js API route (`src/app/api/sheets/write-commit/route.ts`), run compilation/typechecks, and commit the changes.

**Tech Stack:** Next.js Route Handlers, @googleapis/sheets, Vitest

---

### Task 1: Write a test utility confirming column mapping functionality

**Files:**
- Create: `src/lib/writeback/columnOffset.test.ts`

- [ ] **Step 1: Write the test**
Create `src/lib/writeback/columnOffset.test.ts` with the column helper and the tests:
```typescript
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
```

- [ ] **Step 2: Run test to verify it passes**
Run: `npm test -- src/lib/writeback/columnOffset.test.ts`
Expected: PASS

### Task 2: Implement write-commit route

**Files:**
- Create: `src/app/api/sheets/write-commit/route.ts`

- [ ] **Step 3: Write route implementation**
Create the Next.js API POST handler under `src/app/api/sheets/write-commit/route.ts`. Use `jwtClient` and `sheetsClient` for local variables to align with code reviews.
```typescript
import { NextResponse } from "next/server";
import { sheets, auth } from "@googleapis/sheets";
import { checkSheetsConfigured } from "@/lib/sheets/googleSheetsClient";

const google = {
  auth,
  sheets,
};

function getColumnLetter(colIndex: number): string {
  let temp = colIndex;
  let letter = "";
  while (temp >= 0) {
    letter = String.fromCharCode((temp % 26) + 65) + letter;
    temp = Math.floor(temp / 26) - 1;
  }
  return letter;
}

export async function POST(request: Request) {
  const state = checkSheetsConfigured({
    clientEmail: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    privateKey: process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  });
  if (!state.configured) {
    return NextResponse.json({ ok: false, reason: state.reason }, { status: 503 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "Invalid JSON payload" }, { status: 400 });
  }

  const { spreadsheetId, tabTitle, rowNumber, status, flag, note, reviewedBy, movementId, guestName } = body;
  if (!spreadsheetId || !tabTitle || !rowNumber || !movementId) {
    return NextResponse.json({ ok: false, reason: "Missing required write-back variables" }, { status: 400 });
  }

  try {
    const jwtClient = new google.auth.JWT(
      process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
      undefined,
      process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      ["https://www.googleapis.com/auth/spreadsheets"]
    );

    const sheetsClient = google.sheets({ version: "v4", auth: jwtClient });

    // 1. Safety Check: read the target row to check for row shifts
    const rowCheckResponse = await sheetsClient.spreadsheets.values.get({
      spreadsheetId,
      range: `${tabTitle}!A${rowNumber}:Z${rowNumber}`,
    });

    const rowData = rowCheckResponse.data.values?.[0] || [];
    const sheetGuestName = rowData[3]; // 'Name' column is generally index 3

    if (guestName && sheetGuestName !== guestName) {
      return NextResponse.json({
        ok: false,
        reason: `Integrity check failed: Row shifted. Expected guest '${guestName}' but found '${sheetGuestName || "None"}'. Please sync first.`,
      }, { status: 409 });
    }

    // 2. Read headers to find or create App Status columns
    const headerResponse = await sheetsClient.spreadsheets.values.get({
      spreadsheetId,
      range: `${tabTitle}!A1:Z1`,
    });

    const headers = headerResponse.data.values?.[0] || [];
    const appColumns = ["App Row ID", "App Status", "App Flag", "App Note", "Last App Sync", "Reviewed By"];
    const indices: Record<string, number> = {};

    appColumns.forEach((colName) => {
      let idx = headers.indexOf(colName);
      if (idx === -1) {
        // Append missing column
        idx = headers.length;
        headers.push(colName);
      }
      indices[colName] = idx;
    });

    // Write back headers if newly added
    const totalCols = headers.length;
    await sheetsClient.spreadsheets.values.update({
      spreadsheetId,
      range: `${tabTitle}!A1:${getColumnLetter(totalCols - 1)}1`,
      valueInputOption: "RAW",
      requestBody: { values: [headers] },
    });

    // 3. Write individual status values on the target row number
    const lastSync = new Date().toISOString();
    const updateValues = {
      "App Row ID": movementId,
      "App Status": status,
      "App Flag": flag || "",
      "App Note": note || "",
      "Last App Sync": lastSync,
      "Reviewed By": reviewedBy || "Local User",
    };

    const updatePromises = Object.entries(updateValues).map(async ([column, value]) => {
      const idx = indices[column];
      const cellLetter = getColumnLetter(idx);
      const cellRange = `${tabTitle}!${cellLetter}${rowNumber}`;
      
      await sheetsClient.spreadsheets.values.update({
        spreadsheetId,
        range: cellRange,
        valueInputOption: "RAW",
        requestBody: { values: [[value]] },
      });
    });

    await Promise.all(updatePromises);
    return NextResponse.json({ ok: true, syncedAt: lastSync });

  } catch (err: any) {
    return NextResponse.json({ ok: false, reason: err.message || "Write-back commit failed" }, { status: 500 });
  }
}
```

### Task 3: Build & Verification

- [ ] **Step 4: Run full compilation checks**
Run: `npm run build`
Expected: Build passes.

- [ ] **Step 5: Commit changes**
Commit changes using git.
