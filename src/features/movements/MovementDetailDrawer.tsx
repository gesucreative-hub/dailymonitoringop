import React, { useState, useEffect } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { Badge } from "@/components/ui/Badge";
import type { TourMovement, ReviewStatus } from "@/lib/domain/types";
import { localRepository } from "@/lib/data/localRepository";

export function MovementDetailDrawer({
  movement,
  open,
  onClose,
}: {
  movement: TourMovement | null;
  open: boolean;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<ReviewStatus>("NEW");
  const [note, setNote] = useState<string>("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    if (movement && open) {
      localRepository.getReviewByMovementId(movement.id).then((review) => {
        if (!active) return;
        if (review) {
          setStatus(review.status);
          setNote(review.note || "");
        } else {
          setStatus("NEW");
          setNote("");
        }
      });
    }
    return () => {
      active = false;
    };
  }, [movement, open]);

  if (!movement) return null;

  const handleSave = async (newStatus: ReviewStatus, newNote: string) => {
    setSaving(true);
    try {
      await localRepository.saveReview({
        movementId: movement.id,
        status: newStatus,
        note: newNote,
        reviewedBy: "Local User",
        updatedAt: new Date().toISOString(),
      });
      setStatus(newStatus);
      setNote(newNote);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const statuses: ReviewStatus[] = ["NEW", "CHECKED", "WATCH", "ISSUE", "DONE"];

  return (
    <Drawer open={open} onClose={onClose} title={`Movement ${movement.fileId || "Details"}`}>
      <div className="space-y-6 py-2">
        {/* Status Action Buttons */}
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-espresso/45">Review Status</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => handleSave(s, note)}
                className={`rounded-full px-4 py-2 text-xs font-semibold ring-1 transition ${
                  status === s
                    ? "bg-espresso text-parchment ring-espresso"
                    : "bg-white text-espresso/70 ring-espresso/15 hover:bg-espresso/5"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Private Notes Field */}
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-espresso/45">Private Note</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={() => handleSave(status, note)}
            placeholder="Add operational notes or follow-up issues..."
            className="mt-2 w-full rounded-xl border border-espresso/10 bg-white p-3 text-sm text-espresso focus:border-espresso/40 focus:outline-none"
            rows={3}
          />
          {saving && <span className="text-[10px] text-espresso/40">Saving review...</span>}
        </div>

        {/* Header Summary */}
        <div className="rounded-2xl bg-espresso/[0.03] p-4 ring-1 ring-espresso/5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-espresso/45">Guest / Pax</span>
            <Badge tone="sage">{movement.agent || "Direct"}</Badge>
          </div>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-espresso">{movement.guestName}</h3>
          <p className="mt-1 font-mono text-xs font-semibold text-espresso/50">
            {movement.pax} PAX ({movement.adult} Adult{Number(movement.adult) !== 1 ? "s" : ""}, {movement.child} Child{Number(movement.child) !== 1 ? "ren" : ""})
          </p>
        </div>

        {/* Program / Tour Details */}
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-espresso/45">Program</span>
          <p className="mt-1.5 text-base font-semibold text-espresso">{movement.program || "No program designated"}</p>
        </div>

        {/* Schedule Grid */}
        <div className="grid grid-cols-2 gap-4 border-t border-espresso/10 pt-4">
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-espresso/45">Pickup Time</span>
            <span className="mt-1 block font-mono text-sm font-bold text-espresso bg-sand/30 px-2.5 py-1 rounded-lg w-max">
              {movement.pickupTime || "--:--"}
            </span>
          </div>
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-espresso/45">Standby Time</span>
            <span className="mt-1 block font-mono text-sm font-bold text-[#6f4c16] bg-amber/10 px-2.5 py-1 rounded-lg w-max">
              {movement.standbyTime || "--:--"}
            </span>
          </div>
        </div>

        {/* Locations */}
        <div className="space-y-3 border-t border-espresso/10 pt-4">
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-espresso/45">Pickup Location</span>
            <p className="mt-1 text-sm font-semibold text-espresso">{movement.pickupLocation || "Not specified"}</p>
            {movement.standbyLocation && (
              <p className="mt-0.5 text-xs text-espresso/60 font-medium">Standby: {movement.standbyLocation}</p>
            )}
          </div>
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-espresso/45">Dropoff Location</span>
            <p className="mt-1 text-sm font-semibold text-espresso">{movement.dropoffLocation || "Not specified"}</p>
          </div>
        </div>

        {/* Guide & Transport Vendor */}
        <div className="space-y-3 border-t border-espresso/10 pt-4">
          <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-espresso/45">Assigned Crew</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#f6efe3] p-3 ring-1 ring-espresso/5">
              <span className="block text-[10px] font-semibold text-espresso/40">GUIDE</span>
              <span className="mt-1 block text-sm font-bold text-espresso truncate">
                {movement.guideName || "Unassigned"}
              </span>
              {movement.guidePhone && (
                <span className="mt-0.5 block font-mono text-[10px] text-espresso/60 truncate">
                  {movement.guidePhone}
                </span>
              )}
            </div>
            <div className="rounded-xl bg-[#f6efe3] p-3 ring-1 ring-espresso/5">
              <span className="block text-[10px] font-semibold text-espresso/40">TRANSPORT</span>
              <span className="mt-1 block text-sm font-bold text-espresso truncate">
                {movement.transportVendor || "Unassigned"}
              </span>
              {movement.driverOrVehicle && (
                <span className="mt-0.5 block font-mono text-[10px] text-espresso/60 truncate">
                  {movement.driverOrVehicle}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Remark */}
        {movement.remark && (
          <div className="border-t border-espresso/10 pt-4">
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-espresso/45">Remarks / Requests</span>
            <p className="mt-2 rounded-xl bg-amber/5 border border-amber/10 p-3 text-sm font-medium italic text-[#6f4c16] leading-relaxed">
              {movement.remark}
            </p>
          </div>
        )}

        {/* Sync Info / Metadata */}
        <div className="border-t border-espresso/10 pt-4 space-y-2">
          <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-espresso/45">Source Sheet Trace</span>
          <div className="rounded-xl bg-espresso/[0.02] p-3 font-mono text-[10px] text-espresso/60 space-y-1 ring-1 ring-espresso/5">
            <div>Spreadsheet: {movement.sourceSpreadsheetId}</div>
            <div>Tab: {movement.sourceTabTitle} (ID: {movement.sourceTabId})</div>
            <div>Row Index: {movement.sourceRowIndex}</div>
            <div className="truncate">Hash: {movement.rowHash}</div>
          </div>
        </div>
      </div>
    </Drawer>
  );
}
