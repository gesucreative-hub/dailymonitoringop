import { NextResponse } from "next/server";
import { sheets, auth } from "@googleapis/sheets";
import { checkSheetsConfigured } from "@/lib/sheets/googleSheetsClient";
import { getColumnLetter } from "@/lib/writeback/columnOffset";
import { buildHeaderMap } from "@/lib/parser/headerAliases";

const google = {
  auth,
  sheets,
};

export async function POST(request: Request) {
  const state = checkSheetsConfigured({
    clientEmail: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    privateKey: process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  });
  if (!state.configured) {
    return NextResponse.json({ ok: false, reason: state.reason }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "Invalid JSON payload" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, reason: "Invalid JSON payload structure" }, { status: 400 });
  }

  const parsedBody = body as Record<string, unknown>;
  const { spreadsheetId, tabTitle, rowNumber, status, flag, note, reviewedBy, movementId, guestName } = parsedBody;

  if (
    typeof spreadsheetId !== "string" ||
    typeof tabTitle !== "string" ||
    (typeof rowNumber !== "number" && typeof rowNumber !== "string") ||
    typeof movementId !== "string"
  ) {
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

    // 2. Read headers to find or create App Status columns
    const headerResponse = await sheetsClient.spreadsheets.values.get({
      spreadsheetId,
      range: `${tabTitle}!A1:Z1`,
    });

    const headers = headerResponse.data.values?.[0] || [];

    // Safety check with dynamic guest name lookup
    const { map: headerMap } = buildHeaderMap(headers);
    const nameColIndex = headerMap.guestName;
    const sheetGuestName = nameColIndex !== undefined ? rowData[nameColIndex] : rowData[3];

    if (guestName && typeof guestName === "string" && sheetGuestName !== guestName) {
      return NextResponse.json({
        ok: false,
        reason: `Integrity check failed: Row shifted. Expected guest '${guestName}' but found '${sheetGuestName || "None"}'. Please sync first.`,
      }, { status: 409 });
    }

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

    // 3. Batch write individual status values on the target row number
    const lastSync = new Date().toISOString();
    const updateValues = {
      "App Row ID": movementId,
      "App Status": typeof status === "string" ? status : "",
      "App Flag": typeof flag === "string" ? flag : "",
      "App Note": typeof note === "string" ? note : "",
      "Last App Sync": lastSync,
      "Reviewed By": typeof reviewedBy === "string" ? reviewedBy : "Local User",
    };

    const updateData = Object.entries(updateValues).map(([column, value]) => {
      const idx = indices[column];
      const cellLetter = getColumnLetter(idx);
      return {
        range: `${tabTitle}!${cellLetter}${rowNumber}`,
        values: [[value]],
      };
    });

    await sheetsClient.spreadsheets.values.batchUpdate({
      spreadsheetId,
      requestBody: {
        valueInputOption: "RAW",
        data: updateData,
      },
    });

    return NextResponse.json({ ok: true, syncedAt: lastSync });

  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Write-back commit failed";
    return NextResponse.json({ ok: false, reason: errorMessage }, { status: 500 });
  }
}
