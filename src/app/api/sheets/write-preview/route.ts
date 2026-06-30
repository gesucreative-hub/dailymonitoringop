import { NextResponse } from "next/server";
import { createWriteBackPreview } from "@/lib/writeback/preview";
import type { ReviewStatus } from "@/lib/domain/types";

export async function POST(request: Request) {
  const body = await request.json();
  const preview = createWriteBackPreview({
    tabTitle: String(body.tabTitle),
    rowNumber: Number(body.rowNumber),
    movementId: String(body.movementId),
    status: body.status as ReviewStatus,
    flag: String(body.flag ?? ""),
    note: String(body.note ?? ""),
    reviewedBy: String(body.reviewedBy ?? "Local User"),
  });
  return NextResponse.json({ ok: true, preview });
}
