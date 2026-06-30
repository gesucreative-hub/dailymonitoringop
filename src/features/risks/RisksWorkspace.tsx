import React from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { MovementRiskFlag, TourMovement } from "@/lib/domain/types";

export function RisksWorkspace({
  movements,
  risks,
}: {
  movements: TourMovement[];
  risks: MovementRiskFlag[];
}) {
  // Group risks by severity
  const highRisks = risks.filter((r) => r.severity === "high");
  const mediumRisks = risks.filter((r) => r.severity === "medium");
  const lowRisks = risks.filter((r) => r.severity === "low" || r.severity === "info");

  const getMovementInfo = (mId: string) => {
    const found = movements.find((m) => m.id === mId);
    return found ? `${found.guestName} (${found.fileId})` : "Unknown Movement";
  };

  return (
    <div className="mt-8 space-y-8">
      {/* Risk Metrics */}
      <div className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-3xl bg-rust/10 p-6 ring-1 ring-rust/20">
          <span className="text-xs font-bold uppercase tracking-wider text-rust">Critical Warnings</span>
          <span className="block mt-4 text-5xl font-semibold tracking-tight text-rust">{highRisks.length}</span>
          <p className="mt-2 text-xs text-[#7c2f1d]/75 font-semibold">Immediate resolution required.</p>
        </div>

        <div className="rounded-3xl bg-amber/10 p-6 ring-1 ring-amber/20">
          <span className="text-xs font-bold uppercase tracking-wider text-[#6f4c16]">Advisory Gaps</span>
          <span className="block mt-4 text-5xl font-semibold tracking-tight text-[#6f4c16]">{mediumRisks.length}</span>
          <p className="mt-2 text-xs text-[#6f4c16]/70 font-semibold">Verify details with crew before dispatch.</p>
        </div>

        <div className="rounded-3xl bg-espresso/5 p-6 ring-1 ring-espresso/10">
          <span className="text-xs font-bold uppercase tracking-wider text-espresso/55">Info & Minor</span>
          <span className="block mt-4 text-5xl font-semibold tracking-tight text-espresso">{lowRisks.length}</span>
          <p className="mt-2 text-xs text-espresso/50 font-semibold">Informational logs or sync remarks.</p>
        </div>
      </div>

      {/* Main Board */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-espresso/10 pb-6 mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-espresso">Daily Risk Audit</h2>
            <p className="text-sm text-espresso/60 font-medium">
              Automated parser and rules-based logic flagging logistical discrepancies.
            </p>
          </div>
          <Badge tone={risks.length > 0 ? "rust" : "sage"}>
            {risks.length} active flag{risks.length !== 1 ? "s" : ""}
          </Badge>
        </div>

        {risks.length === 0 ? (
          <div className="py-12 text-center">
            <span className="text-base font-semibold text-espresso/45">No risk flags triggered. All systems nominal.</span>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {/* High Priority list */}
            {highRisks.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-rust flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-rust animate-pulse" />
                  High Severity Gaps ({highRisks.length})
                </h3>
                <div className="space-y-3">
                  {highRisks.map((risk) => (
                    <article 
                      key={risk.id} 
                      className="rounded-2xl border border-rust/10 bg-rust/[0.02] p-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold text-rust bg-rust/10 px-2 py-0.5 rounded">
                          {risk.ruleId}
                        </span>
                        <span className="text-[11px] font-semibold text-espresso/45 truncate max-w-[200px]">
                          {getMovementInfo(risk.movementId)}
                        </span>
                      </div>
                      <h4 className="mt-2 font-bold text-espresso">{risk.label}</h4>
                      <p className="mt-1 text-xs text-espresso/65 font-medium leading-relaxed">
                        {risk.explanation}
                      </p>
                      {risk.evidence && (
                        <div className="mt-2.5 rounded-lg bg-espresso/5 px-2 py-1 font-mono text-[10px] text-espresso/60">
                          Evidence: {risk.evidence}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* Medium & Minor list */}
            <div className="space-y-4 md:col-span-1">
              <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-espresso/50">
                Logistics advisories ({mediumRisks.length + lowRisks.length})
              </h3>
              <div className="space-y-3">
                {[...mediumRisks, ...lowRisks].map((risk) => {
                  const isMed = risk.severity === "medium";
                  return (
                    <article 
                      key={risk.id} 
                      className={`rounded-2xl border p-4 shadow-sm bg-white/60 ${isMed ? "border-amber/10 bg-amber/[0.01]" : "border-espresso/5 bg-espresso/[0.01]"}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded ${isMed ? "text-amber bg-amber/15" : "text-espresso/60 bg-espresso/10"}`}>
                          {risk.ruleId}
                        </span>
                        <span className="text-[11px] font-semibold text-espresso/45 truncate max-w-[200px]">
                          {getMovementInfo(risk.movementId)}
                        </span>
                      </div>
                      <h4 className="mt-2 font-bold text-espresso">{risk.label}</h4>
                      <p className="mt-1 text-xs text-espresso/65 font-medium leading-relaxed">
                        {risk.explanation}
                      </p>
                      {risk.evidence && (
                        <div className="mt-2.5 rounded-lg bg-espresso/5 px-2 py-1 font-mono text-[10px] text-espresso/60">
                          Evidence: {risk.evidence}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
