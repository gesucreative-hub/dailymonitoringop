import { NextResponse } from "next/server";
import { sheets, auth } from "@googleapis/sheets";
import { checkSheetsConfigured } from "@/lib/sheets/googleSheetsClient";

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

  let body: { spreadsheetId: string; sheetNames: string[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "Invalid JSON request body" }, { status: 400 });
  }

  const { spreadsheetId, sheetNames } = body;
  if (!spreadsheetId || !sheetNames || !Array.isArray(sheetNames)) {
    return NextResponse.json({ ok: false, reason: "Missing spreadsheetId or sheetNames array" }, { status: 400 });
  }

  try {
    const auth = new google.auth.JWT(
      process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
      undefined,
      process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      ["https://www.googleapis.com/auth/spreadsheets.readonly"]
    );

    const sheets = google.sheets({ version: "v4", auth });
    const allData: { tabTitle: string; values: string[][] }[] = [];

    for (const name of sheetNames) {
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `${name}!A1:Z150`,
      });
      if (response.data.values) {
        allData.push({ tabTitle: name, values: response.data.values as string[][] });
      }
    }

    return NextResponse.json({ ok: true, tabs: allData });
  } catch (err) {
    const errorMessage = (err && typeof err === "object" && "message" in err && typeof err.message === "string") ? err.message : "Failed to communicate with Sheets API";
    return NextResponse.json({ ok: false, reason: errorMessage }, { status: 500 });
  }
}
