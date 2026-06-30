import React from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { TourMovement } from "@/lib/domain/types";

export function PeopleTransportWorkspace({ movements }: { movements: TourMovement[] }) {
  // Grouping by Guide
  const guidesGroup = movements.reduce<Record<string, TourMovement[]>>((acc, m) => {
    const key = m.guideName.trim() || "Unassigned";
    if (!acc[key]) acc[key] = [];
    acc[key].push(m);
    return acc;
  }, {});

  // Grouping by Transport Vendor
  const vendorsGroup = movements.reduce<Record<string, TourMovement[]>>((acc, m) => {
    const key = m.transportVendor.trim() || "Unassigned";
    if (!acc[key]) acc[key] = [];
    acc[key].push(m);
    return acc;
  }, {});

  // Grouping by Driver or Vehicle
  const vehiclesGroup = movements.reduce<Record<string, TourMovement[]>>((acc, m) => {
    const key = m.driverOrVehicle.trim() || "Unassigned";
    if (!acc[key]) acc[key] = [];
    acc[key].push(m);
    return acc;
  }, {});

  const unassignedGuides = guidesGroup["Unassigned"] || [];
  const unassignedVendors = vendorsGroup["Unassigned"] || [];
  const unassignedVehicles = vehiclesGroup["Unassigned"] || [];

  const hasGaps = unassignedGuides.length > 0 || unassignedVendors.length > 0 || unassignedVehicles.length > 0;

  return (
    <div className="mt-8 space-y-8">
      {/* Overview Gaps */}
      {hasGaps && (
        <div className="rounded-3xl border border-rust/20 bg-rust/[0.02] p-6">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-rust animate-pulse" />
            <h3 className="text-lg font-bold text-espresso">Unassigned Dispatch Gaps</h3>
          </div>
          <p className="mt-1 text-sm text-espresso/60 font-medium">
            The following scheduled trips are currently missing crew, vendor, or vehicle details:
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {unassignedGuides.length > 0 && (
              <div className="rounded-2xl bg-white/70 p-4 ring-1 ring-rust/10">
                <span className="text-xs font-bold uppercase tracking-wider text-rust">
                  No Guide Assigned ({unassignedGuides.length})
                </span>
                <ul className="mt-3 space-y-2 text-xs font-medium text-espresso/75">
                  {unassignedGuides.map((m) => (
                    <li key={m.id} className="flex justify-between border-b border-espresso/5 pb-1 last:border-0 last:pb-0">
                      <span>{m.guestName}</span>
                      <span className="font-mono text-espresso/50">{m.pickupTime || "Standby"}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {unassignedVehicles.length > 0 && (
              <div className="rounded-2xl bg-white/70 p-4 ring-1 ring-rust/10">
                <span className="text-xs font-bold uppercase tracking-wider text-rust">
                  No Vehicle/Driver Assigned ({unassignedVehicles.length})
                </span>
                <ul className="mt-3 space-y-2 text-xs font-medium text-espresso/75">
                  {unassignedVehicles.map((m) => (
                    <li key={m.id} className="flex justify-between border-b border-espresso/5 pb-1 last:border-0 last:pb-0">
                      <span>{m.guestName}</span>
                      <span className="font-mono text-espresso/50">{m.pickupTime || "Standby"}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {unassignedVendors.length > 0 && (
              <div className="rounded-2xl bg-white/70 p-4 ring-1 ring-rust/10">
                <span className="text-xs font-bold uppercase tracking-wider text-rust">
                  No Transport Vendor Assigned ({unassignedVendors.length})
                </span>
                <ul className="mt-3 space-y-2 text-xs font-medium text-espresso/75">
                  {unassignedVendors.map((m) => (
                    <li key={m.id} className="flex justify-between border-b border-espresso/5 pb-1 last:border-0 last:pb-0">
                      <span>{m.guestName}</span>
                      <span className="font-mono text-espresso/50">{m.pickupTime || "Standby"}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Aggregations */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Guides Section */}
        <Card>
          <div className="flex items-center justify-between border-b border-espresso/10 pb-4 mb-4">
            <h3 className="text-xl font-bold tracking-tight text-espresso">Guides Directory</h3>
            <Badge tone="sage">{Object.keys(guidesGroup).filter((k) => k !== "Unassigned").length} active</Badge>
          </div>

          <div className="space-y-4">
            {Object.entries(guidesGroup).map(([guide, rows]) => {
              if (guide === "Unassigned") return null;
              const phone = rows[0]?.guidePhone;
              return (
                <div key={guide} className="rounded-2xl bg-espresso/[0.02] border border-espresso/5 p-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-espresso">{guide}</span>
                    {phone && (
                      <span className="font-mono text-[10px] text-espresso/50 bg-[#fffaf1] px-2 py-0.5 rounded ring-1 ring-espresso/5">
                        {phone}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 space-y-2">
                    <span className="text-[10px] font-bold text-espresso/45 uppercase tracking-wide">Assigned Tours:</span>
                    <ul className="space-y-1.5">
                      {rows.map((row) => (
                        <li key={row.id} className="text-xs font-semibold text-espresso/70 flex justify-between bg-white/40 p-2 rounded-xl">
                          <span>{row.program} ({row.guestName})</span>
                          <span className="font-mono text-espresso/50">{row.pickupTime || "Standby"}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Drivers & Vehicles Section */}
        <Card>
          <div className="flex items-center justify-between border-b border-espresso/10 pb-4 mb-4">
            <h3 className="text-xl font-bold tracking-tight text-espresso">Drivers & Fleet</h3>
            <Badge tone="amber">{Object.keys(vehiclesGroup).filter((k) => k !== "Unassigned").length} active</Badge>
          </div>

          <div className="space-y-4">
            {Object.entries(vehiclesGroup).map(([vehicle, rows]) => {
              if (vehicle === "Unassigned") return null;
              return (
                <div key={vehicle} className="rounded-2xl bg-espresso/[0.02] border border-espresso/5 p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-espresso font-mono">{vehicle}</span>
                    <span className="text-xs font-semibold text-espresso/60">
                      {rows.length} tour{rows.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="mt-3 space-y-2">
                    <span className="text-[10px] font-bold text-espresso/45 uppercase tracking-wide">Fleet Schedule:</span>
                    <ul className="space-y-1.5">
                      {rows.map((row) => (
                        <li key={row.id} className="text-xs font-semibold text-espresso/70 flex justify-between bg-white/40 p-2 rounded-xl">
                          <span>{row.program} ({row.guestName})</span>
                          <span className="font-mono text-espresso/50">{row.pickupTime || "Standby"}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Transport Section */}
        <Card>
          <div className="flex items-center justify-between border-b border-espresso/10 pb-4 mb-4">
            <h3 className="text-xl font-bold tracking-tight text-espresso">Transport Vendors</h3>
            <Badge tone="neutral">{Object.keys(vendorsGroup).filter((k) => k !== "Unassigned").length} vendors</Badge>
          </div>

          <div className="space-y-4">
            {Object.entries(vendorsGroup).map(([vendor, rows]) => {
              if (vendor === "Unassigned") return null;
              return (
                <div key={vendor} className="rounded-2xl bg-espresso/[0.02] border border-espresso/5 p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-espresso">{vendor}</span>
                    <span className="text-xs font-semibold text-espresso/60">
                      {rows.length} tour{rows.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="mt-3 space-y-2">
                    <span className="text-[10px] font-bold text-[#253447]/65 uppercase tracking-wide">Assigned Shifts:</span>
                    <ul className="space-y-1.5">
                      {rows.map((row) => (
                        <li key={row.id} className="text-xs font-semibold text-espresso/70 space-y-1 bg-white/40 p-2 rounded-xl">
                          <div className="flex justify-between">
                            <span>{row.program} ({row.guestName})</span>
                            <span className="font-mono text-espresso/50">{row.pickupTime || "Standby"}</span>
                          </div>
                          {row.driverOrVehicle && (
                            <div className="text-[10px] text-espresso/50 font-mono">
                              Vehicle/Driver: {row.driverOrVehicle}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
