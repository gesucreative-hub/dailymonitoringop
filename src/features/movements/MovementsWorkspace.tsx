import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { MovementRiskFlag, TourMovement } from "@/lib/domain/types";
import { localRepository } from "@/lib/data/localRepository";

export function MovementsWorkspace({
  movements,
  risks,
  onMovementSelect,
}: {
  movements: TourMovement[];
  risks: MovementRiskFlag[];
  onMovementSelect?: (movement: TourMovement) => void;
}) {
  const [publishing, setPublishing] = useState<string | null>(null);

  const handlePushRow = async (e: React.MouseEvent, movement: TourMovement) => {
    e.stopPropagation();
    const spreadsheetId = localStorage.getItem("setting_spreadsheet_id");
    const writeBackEnabled = localStorage.getItem("setting_write_back_enabled") === "true";

    if (!spreadsheetId || !writeBackEnabled) {
      alert("Please configure Spreadsheet ID and enable Write-back in Settings workspace.");
      return;
    }

    setPublishing(movement.id);
    try {
      const reviews = await localRepository.getReviews();
      const review = reviews.find((r) => r.movementId === movement.id);

      const response = await fetch("/api/sheets/write-commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spreadsheetId,
          tabTitle: movement.sourceTabTitle,
          rowNumber: movement.sourceRowIndex,
          movementId: movement.id,
          status: review?.status || "NEW",
          flag: "",
          note: review?.note || "",
          reviewedBy: "Local User",
          guestName: movement.guestName,
        }),
      });

      const res = await response.json();
      if (res.ok) {
        alert("Status pushed successfully to Google Sheet!");
      } else {
        alert(`Failed to push: ${res.reason}`);
      }
    } catch (err: unknown) {
      const error = err as Error;
      alert(`Network error: ${error.message}`);
    } finally {
      setPublishing(null);
    }
  };

  const handleApplyFormatting = async () => {
    const spreadsheetId = localStorage.getItem("setting_spreadsheet_id");
    if (!spreadsheetId) {
      alert("Please configure Spreadsheet ID in Settings workspace.");
      return;
    }

    try {
      const response = await fetch("/api/sheets/formatting/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spreadsheetId,
          tabTitle: "30 Jun", // Selected active tab date
        }),
      });

      const res = await response.json();
      if (res.ok) {
        alert("Conditional formatting setup successfully applied!");
      } else {
        alert(`Failed: ${res.reason}`);
      }
    } catch (err: unknown) {
      const error = err as Error;
      alert(`Network error: ${error.message}`);
    }
  };

  return (
    <div className="mt-8 space-y-6">
      <div className="flex gap-2">
        <Button onClick={handleApplyFormatting} className="py-2 px-4 text-xs font-semibold">
          Configure Sheet Format Rules
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.05em] text-espresso">Daily Movements</h2>
            <p className="mt-1 text-sm text-espresso/60 font-medium">Click any row to inspect full sheet metadata and logistics audit.</p>
          </div>
          <Badge tone="neutral">{movements.length} movements total</Badge>
        </div>

        <div className="mt-8 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-espresso/15 text-[11px] font-bold uppercase tracking-[0.14em] text-espresso/50">
                <th className="pb-3 pr-4">Time</th>
                <th className="pb-3 px-4">Guest</th>
                <th className="pb-3 px-4">Program</th>
                <th className="pb-3 px-4">PAX</th>
                <th className="pb-3 px-4">Logistics</th>
                <th className="pb-3 px-4 text-center">Sheet Actions</th>
                <th className="pb-3 pl-4 text-right">Advisories</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso/10">
              {movements.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-espresso/45 font-medium">No movements scheduled for this date.</td>
                </tr>
              ) : (
                movements.map((movement) => {
                  const mRisks = risks.filter((r) => r.movementId === movement.id);
                  const isMissingGuide = mRisks.some((r) => r.ruleId === "MISSING_GUIDE");
                  const isMissingTransport = mRisks.some((r) => r.ruleId === "MISSING_TRANSPORT");

                  return (
                    <tr
                      key={movement.id}
                      onClick={() => onMovementSelect?.(movement)}
                      className="group cursor-pointer transition hover:bg-espresso/[0.02]"
                    >
                      <td className="py-4 pr-4 font-mono text-sm font-semibold text-espresso">
                        <span className="inline-block rounded-md bg-sand/30 px-2 py-0.5 group-hover:bg-sand/60 transition">
                          {movement.pickupTime || "--:--"}
                        </span>
                      </td>

                      <td className="py-4 px-4 font-semibold text-espresso">
                        {movement.guestName}
                        <span className="block text-[11px] font-mono text-espresso/40 font-medium mt-0.5 uppercase tracking-wide">
                          {movement.agent}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <span className="font-semibold text-espresso text-sm block">{movement.program}</span>
                        <span className="text-xs text-espresso/55 block mt-0.5">{movement.pickupLocation} → {movement.dropoffLocation}</span>
                      </td>

                      <td className="py-4 px-4 font-mono text-sm font-medium text-espresso/70">{movement.pax}</td>

                      <td className="py-4 px-4 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-espresso/55 font-medium">Guide:</span>
                          {movement.guideName ? (
                            <span className="text-xs font-semibold text-[#324431]">{movement.guideName}</span>
                          ) : (
                            <span className="text-xs font-semibold text-rust/80 italic">Unassigned</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-espresso/55 font-medium">Vehicle:</span>
                          {movement.driverOrVehicle ? (
                            <span className="text-xs font-semibold text-espresso/75 font-mono">{movement.driverOrVehicle}</span>
                          ) : (
                            <span className="text-xs font-semibold text-rust/80 italic">Unassigned</span>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={(e) => handlePushRow(e, movement)}
                          disabled={publishing === movement.id}
                          className="rounded-full bg-espresso/5 border border-espresso/15 px-3 py-1 text-xs font-semibold text-espresso transition hover:bg-espresso hover:text-white"
                        >
                          {publishing === movement.id ? "Pushing..." : "Push Status"}
                        </button>
                      </td>

                      <td className="py-4 pl-4 text-right">
                        {mRisks.length > 0 ? (
                          <div className="flex items-center justify-end gap-1.5">
                            {isMissingGuide && (
                              <span className="rounded-full bg-rust/10 px-2 py-0.5 text-[10px] font-bold text-rust uppercase tracking-wide">
                                Guide Gap
                              </span>
                            )}
                            {isMissingTransport && (
                              <span className="rounded-full bg-amber/15 px-2 py-0.5 text-[10px] font-bold text-[#6f4c16] uppercase tracking-wide">
                                Transport Gap
                              </span>
                            )}
                            {!isMissingGuide && !isMissingTransport && (
                              <span className="rounded-full bg-espresso/5 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-espresso/60">
                                {mRisks.length} Advisory
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="inline-block h-2 w-2 rounded-full bg-sage/60 mr-2" />
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
