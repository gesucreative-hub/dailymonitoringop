import React from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { MovementRiskFlag, TourMovement } from "@/lib/domain/types";
import { buildBriefingSummary } from "./selectors";

export function BriefingWorkspace({
  movements,
  risks,
}: {
  movements: TourMovement[];
  risks: MovementRiskFlag[];
}) {
  const summary = buildBriefingSummary({
    movements,
    risks,
    lastSyncAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-3">
      {/* Readiness Summary Card */}
      <div className="lg:col-span-2 space-y-8">
        <Card className="relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Badge tone="sage">Daily readiness</Badge>
            <span className="text-xs font-mono text-espresso/45">Last sync: {summary.lastSyncAt}</span>
          </div>
          
          <div className="mt-8">
            <h2 className="text-4xl font-semibold tracking-[-0.05em] text-espresso md:text-5xl">
              Readiness Summary
            </h2>
            <p className="mt-2 text-espresso/65 text-lg">
              Operational overview of tour status and warning states.
            </p>
          </div>

          {/* Quick Metrics Bento Grid */}
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-2xl bg-espresso/5 p-4 ring-1 ring-espresso/10 transition hover:bg-espresso/[0.08]">
              <span className="block text-xs font-medium uppercase tracking-wider text-espresso/50">Total</span>
              <span className="mt-2 block text-3xl font-semibold tracking-tight text-espresso">
                {summary.totalMovements}
              </span>
              <span className="mt-1 block text-xs text-espresso/60 font-medium">movements</span>
            </div>
            
            <div className="rounded-2xl bg-rust/10 p-4 ring-1 ring-rust/20 transition hover:bg-rust/[0.12]">
              <span className="block text-xs font-medium uppercase tracking-wider text-rust">Unresolved</span>
              <span className="mt-2 block text-3xl font-semibold tracking-tight text-rust">
                {summary.unresolvedRisks}
              </span>
              <span className="mt-1 block text-xs text-rust/75 font-medium">active risks</span>
            </div>

            <div className="rounded-2xl bg-amber/10 p-4 ring-1 ring-amber/20 transition hover:bg-amber/[0.12]">
              <span className="block text-xs font-medium uppercase tracking-wider text-[#6f4c16]">Unassigned</span>
              <span className="mt-2 block text-3xl font-semibold tracking-tight text-[#6f4c16]">
                {summary.missingAssignments}
              </span>
              <span className="mt-1 block text-xs text-[#6f4c16]/70 font-medium">logistics gaps</span>
            </div>

            <div className="rounded-2xl bg-espresso/5 p-4 ring-1 ring-espresso/10 transition hover:bg-espresso/[0.08]">
              <span className="block text-xs font-medium uppercase tracking-wider text-espresso/50">Sync Changes</span>
              <span className="mt-2 block text-3xl font-semibold tracking-tight text-espresso">
                {summary.changedRows}
              </span>
              <span className="mt-1 block text-xs text-espresso/60 font-medium">updated rows</span>
            </div>
          </div>
        </Card>

        {/* Next Movements Preview */}
        <Card>
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold tracking-tight text-espresso">Next Scheduled Movements</h3>
            <span className="text-xs text-espresso/50">{summary.totalMovements} movements</span>
          </div>
          
          <div className="mt-6 divide-y divide-espresso/10">
            {summary.nextMovements.map((m) => {
              const mRisks = risks.filter((r) => r.movementId === m.id);
              return (
                <div key={m.id} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-sand/40 text-espresso font-mono text-sm font-semibold tracking-tight">
                      {m.pickupTime || "Standby"}
                    </div>
                    <div>
                      <h4 className="font-semibold text-espresso">{m.guestName}</h4>
                      <p className="text-sm text-espresso/65 font-medium mt-0.5">
                        {m.program} · <span className="font-mono text-xs">{m.pax} PAX</span>
                      </p>
                      <p className="text-xs text-espresso/45 mt-1">
                        {m.pickupLocation} → {m.dropoffLocation}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {m.guideName ? (
                      <span className="rounded-full bg-sage/10 px-2.5 py-1 text-xs font-semibold text-[#324431]">
                        Guide: {m.guideName}
                      </span>
                    ) : (
                      <span className="rounded-full bg-rust/10 px-2.5 py-1 text-xs font-semibold text-[#7c2f1d]">
                        No Guide
                      </span>
                    )}
                    {mRisks.length > 0 && (
                      <span className="rounded-full bg-amber/15 px-2.5 py-1 text-xs font-semibold text-[#6f4c16]">
                        {mRisks.length} issue{mRisks.length > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Right Column: High Severity Risks (Attention panel) */}
      <div className="space-y-8">
        <Card className="h-full border-rust/20 bg-rust/[0.02]">
          <Badge tone="rust">Today's attention</Badge>
          <h3 className="mt-5 text-2xl font-bold tracking-tight text-espresso">Critical Advisories</h3>
          <p className="mt-1 text-sm text-espresso/60">
            High priority actions requiring dispatcher attention.
          </p>

          <div className="mt-6 space-y-4">
            {summary.highSeverityRisks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-espresso/10 p-6 text-center">
                <span className="text-sm font-medium text-espresso/45">No high severity alerts active.</span>
              </div>
            ) : (
              summary.highSeverityRisks.map((risk) => (
                <div 
                  key={risk.id} 
                  className="rounded-2xl border border-rust/10 bg-white/60 p-4 shadow-sm transition hover:bg-white"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-mono font-semibold uppercase tracking-wider text-rust bg-rust/10 px-2 py-0.5 rounded-md">
                      {risk.ruleId}
                    </span>
                  </div>
                  <h4 className="mt-2 font-bold text-espresso">{risk.label}</h4>
                  <p className="mt-1 text-sm text-espresso/65 font-medium leading-relaxed">
                    {risk.explanation}
                  </p>
                  {risk.evidence && (
                    <div className="mt-3 rounded-lg bg-espresso/5 px-2.5 py-1.5 font-mono text-[10px] text-espresso/70">
                      Evidence: {risk.evidence}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
