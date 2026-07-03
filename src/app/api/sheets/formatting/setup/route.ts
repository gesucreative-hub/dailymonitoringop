import { NextResponse } from "next/server";
import { sheets, auth } from "@googleapis/sheets";
import { checkSheetsConfigured } from "@/lib/sheets/googleSheetsClient";
import { getColumnLetter } from "@/lib/writeback/columnOffset";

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

  let body: { spreadsheetId: string; tabTitle: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "Invalid JSON request body" }, { status: 400 });
  }

  const { spreadsheetId, tabTitle } = body;
  if (!spreadsheetId || !tabTitle) {
    return NextResponse.json({ ok: false, reason: "Missing spreadsheetId or tabTitle" }, { status: 400 });
  }

  try {
    const jwtClient = new google.auth.JWT(
      process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
      undefined,
      process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      ["https://www.googleapis.com/auth/spreadsheets"]
    );

    const sheetsClient = google.sheets({ version: "v4", auth: jwtClient });

    // Fetch spreadsheet to get target sheetId by tabTitle
    const spreadsheetInfo = await sheetsClient.spreadsheets.get({ spreadsheetId });
    const sheet = spreadsheetInfo.data.sheets?.find((s) => s.properties?.title === tabTitle);
    const sheetId = sheet?.properties?.sheetId;

    if (sheetId === undefined) {
      return NextResponse.json({ ok: false, reason: `Sheet tab '${tabTitle}' not found in spreadsheet` }, { status: 404 });
    }

    // Determine the status column index (usually column R or similar, search headers)
    const headerResponse = await sheetsClient.spreadsheets.values.get({
      spreadsheetId,
      range: `${tabTitle}!A1:Z1`,
    });
    const headers = headerResponse.data.values?.[0] || [];
    const statusColIndex = headers.indexOf("App Status");

    if (statusColIndex === -1) {
      return NextResponse.json({ ok: false, reason: "'App Status' column not found. Sync some rows first to create columns." }, { status: 400 });
    }

    // Colors mapping
    const rules = [
      { text: "ISSUE", rgb: { red: 0.95, green: 0.72, blue: 0.66 } },      // #F2B8A8
      { text: "WATCH", rgb: { red: 0.95, green: 0.87, blue: 0.68 } },      // #F3DFAD
      { text: "CHECKED", rgb: { red: 0.86, green: 0.92, blue: 0.81 } },    // #DCEBCF
      { text: "DONE", rgb: { red: 0.79, green: 0.85, blue: 0.91 } },       // #C9D8E8
      { text: "NEW", rgb: { red: 0.94, green: 0.90, blue: 0.85 } }         // #EFE6D8
    ];

    const requests = rules.map((rule) => ({
      addConditionalFormatRule: {
        rule: {
          ranges: [
            {
              sheetId,
              startRowIndex: 1, // Skip headers
              endRowIndex: 150,
              startColumnIndex: 0, // Apply formatting to the whole row
              endColumnIndex: headers.length,
            }
          ],
          booleanRule: {
            condition: {
              type: "CUSTOM_FORMULA",
              values: [
                {
                  // If cell value in the App Status column equals the rule text
                  userEnteredValue: `=$${getColumnLetter(statusColIndex)}2="${rule.text}"`
                }
              ]
            },
            format: {
              backgroundColor: rule.rgb
            }
          }
        },
        index: 0
      }
    }));

    await sheetsClient.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: { requests },
    });

    return NextResponse.json({ ok: true, message: "Conditional formatting rules applied successfully" });
  } catch (err: unknown) {
    console.error("Error setting up formatting rules:", err);
    const error = err as Error;
    return NextResponse.json({ ok: false, reason: error.message || "Failed to set up formatting rules" }, { status: 500 });
  }
}
