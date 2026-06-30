import { NextResponse } from "next/server";
import { createWriteBackPreview } from "@/lib/writeback/preview";
import type { ReviewStatus } from "@/lib/domain/types";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }

  const parsedBody = body as Record<string, unknown>;
  const { tabTitle, rowNumber, movementId, status, flag, note, reviewedBy } = parsedBody;

  if (!tabTitle || typeof tabTitle !== "string") {
    return NextResponse.json({ ok: false, error: "Missing or invalid tabTitle" }, { status: 400 });
  }

  if (typeof rowNumber !== "number" || isNaN(rowNumber) || rowNumber <= 0) {
    return NextResponse.json({ ok: false, error: "Missing or invalid rowNumber" }, { status: 400 });
  }

  if (!movementId || typeof movementId !== "string") {
    return NextResponse.json({ ok: false, error: "Missing or invalid movementId" }, { status: 400 });
  }

  const validStatuses: ReviewStatus[] = ["NEW", "CHECKED", "WATCH", "ISSUE", "DONE"];
  if (typeof status !== "string" || !validStatuses.includes(status as ReviewStatus)) {
    return NextResponse.json({ ok: false, error: "Missing or invalid status value" }, { status: 400 });
  }

  const preview = createWriteBackPreview({
    tabTitle,
    rowNumber,
    movementId,
    status: status as ReviewStatus,
    flag: String(flag ?? ""),
    note: String(note ?? ""),
    reviewedBy: String(reviewedBy ?? "Local User"),
  });

  return NextResponse.json({ ok: true, preview });
}
