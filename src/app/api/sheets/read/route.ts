import { NextResponse } from "next/server";
import { assertSheetsConfigured } from "@/lib/sheets/googleSheetsClient";

export async function POST() {
  const state = assertSheetsConfigured({
    clientEmail: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    privateKey: process.env.GOOGLE_SHEETS_PRIVATE_KEY,
  });
  if (!state.configured) {
    return NextResponse.json({ ok: false, reason: state.reason }, { status: 503 });
  }
  return NextResponse.json(
    { ok: false, reason: "Google Sheets read execution requires a dedicated test Sheet and OAuth/service-account setup." },
    { status: 501 }
  );
}
