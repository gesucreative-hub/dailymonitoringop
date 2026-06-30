import React from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { TourMovement } from "@/lib/domain/types";
import { parseTimeToMinutes } from "@/lib/time/parseTime";

export function TimelineWorkspace({ movements }: { movements: TourMovement[] }) {
  const sortedMovements = [...movements].sort((a, b) => {
    const aMinutes = parseTimeToMinutes(a.pickupTime);
    const bMinutes = parseTimeToMinutes(b.pickupTime);
    if (aMinutes === null && bMinutes === null) return 0;
    if (aMinutes === null) return 1;
    if (bMinutes === null) return -1;
    return aMinutes - bMinutes;
  });

  const scheduledMovements = sortedMovements.filter(
    (m) => parseTimeToMinutes(m.pickupTime) !== null,
  );
  const unscheduledMovements = sortedMovements.filter(
    (m) => parseTimeToMinutes(m.pickupTime) === null,
  );

  return (
    <div className="mt-8 space-y-8">
      {/* Scheduled Timeline */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.05em] text-espresso">
              Daily Timeline
            </h2>
            <p className="mt-1 text-sm text-espresso/60 font-medium">
              Chronological schedule of scheduled pickup windows and routes.
            </p>
          </div>
          <Badge tone="sage">{scheduledMovements.length} scheduled</Badge>
        </div>

        {/* Timeline container */}
        <div className="relative border-l-2 border-espresso/15 ml-4 pl-8 space-y-10 py-2">
          {scheduledMovements.length === 0 ? (
            <div className="text-espresso/45 font-medium pl-2">
              No scheduled movements today.
            </div>
          ) : (
            scheduledMovements.map((movement) => (
              <div key={movement.id} className="relative">
                {/* Timeline point */}
                <div className="absolute -left-[41px] top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#fffaf1] ring-2 ring-espresso">
                  <div className="h-2.5 w-2.5 rounded-full bg-espresso" />
                </div>

                <div className="grid gap-4 md:grid-cols-4 items-start">
                  {/* Time & Pax */}
                  <div className="space-y-1">
                    <span className="inline-block rounded-xl bg-espresso text-parchment font-mono text-sm font-semibold px-3 py-1 shadow-sm">
                      {movement.pickupTime}
                    </span>
                    <div className="text-xs font-mono text-espresso/45 font-semibold mt-1">
                      PAX: {movement.pax} · STANDBY: {movement.standbyTime || "N/A"}
                    </div>
                  </div>

                  {/* Guest & Route */}
                  <div className="md:col-span-2 space-y-1.5">
                    <h4 className="text-lg font-bold text-espresso">
                      {movement.guestName}
                    </h4>
                    <p className="text-sm font-semibold text-espresso/75 leading-none">
                      {movement.program}
                    </p>
                    <div className="text-xs font-medium text-espresso/50">
                      Route: {movement.pickupLocation} → {movement.dropoffLocation}
                    </div>
                  </div>

                  {/* Assigned Logistics */}
                  <div className="rounded-xl bg-espresso/[0.03] p-3 text-xs space-y-1.5 ring-1 ring-espresso/5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-espresso/40">GUIDE:</span>
                      <span className="font-bold text-espresso truncate">
                        {movement.guideName || "Unassigned"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-espresso/40">VEHICLE:</span>
                      <span className="font-mono text-espresso truncate">
                        {movement.driverOrVehicle || "Unassigned"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-espresso/40">VENDOR:</span>
                      <span className="text-espresso truncate">
                        {movement.transportVendor || "Unassigned"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Unscheduled / Standby Operations Section */}
      {unscheduledMovements.length > 0 && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-espresso">
                Unscheduled & Standby Operations
              </h2>
              <p className="mt-1 text-sm text-espresso/60 font-medium">
                Tours marked as standby or lacking exact departure windows.
              </p>
            </div>
            <Badge tone="amber">{unscheduledMovements.length} standby</Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {unscheduledMovements.map((movement) => (
              <div
                key={movement.id}
                className="rounded-2xl border border-espresso/10 bg-white/60 p-4"
              >
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h4 className="font-bold text-espresso">
                      {movement.guestName}
                    </h4>
                    <p className="text-sm font-semibold text-espresso/70 mt-1">
                      {movement.program} · <span className="font-mono text-xs">{movement.pax} PAX</span>
                    </p>
                    <p className="text-xs text-espresso/50 mt-1">
                      Standby Location: {movement.standbyLocation || "Lobby"}
                    </p>
                    <p className="text-xs text-espresso/50 mt-0.5">
                      Route: {movement.pickupLocation} → {movement.dropoffLocation}
                    </p>
                  </div>
                  <span className="rounded-full bg-amber/15 px-3 py-1 text-[10px] font-bold text-[#6f4c16] uppercase tracking-wide">
                    Standby {movement.standbyTime || ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
