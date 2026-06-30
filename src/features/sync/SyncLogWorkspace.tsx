import React from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { SyncRun } from "@/lib/domain/types";

export function SyncLogWorkspace() {
  const mockLogs: SyncRun[] = [
    {
      id: "sync-1",
      sourceSpreadsheetId: "source-1",
      startedAt: "2026-06-30 15:00:00",
      completedAt: "2026-06-30 15:00:02",
      trustState: "synced",
      processedTabs: 1,
      failedTabs: 0,
      rawRows: 24,
      normalizedRows: 24,
      message: "Sync completed with google sheets tab '30 Jun'",
    },
    {
      id: "sync-2",
      sourceSpreadsheetId: "source-1",
      startedAt: "2026-06-30 14:00:00",
      completedAt: "2026-06-30 14:00:03",
      trustState: "synced",
      processedTabs: 1,
      failedTabs: 0,
      rawRows: 24,
      normalizedRows: 24,
      message: "Sync completed. Loaded fresh local cache.",
    },
  ];

  return (
    <div className="mt-8 space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.05em] text-espresso">
              Synchronization Log
            </h2>
            <p className="mt-1 text-sm text-espresso/60 font-medium">
              Audited runs of Google Sheets syncing and cache resolution.
            </p>
          </div>
          <Badge tone="sage">Local mock active</Badge>
        </div>

        <div className="mt-8 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-espresso/15 text-[11px] font-bold uppercase tracking-[0.14em] text-espresso/50">
                <th className="pb-3 pr-4">Sync ID / Time</th>
                <th className="pb-3 px-4">Status</th>
                <th className="pb-3 px-4">Details</th>
                <th className="pb-3 pl-4 text-right">Rows</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso/10">
              {mockLogs.map((log) => (
                <tr key={log.id} className="group hover:bg-espresso/[0.01]">
                  <td className="py-4 pr-4 font-mono text-sm font-semibold text-espresso">
                    <div>{log.id}</div>
                    <div className="text-[10px] text-espresso/40 mt-0.5 font-normal">
                      {log.startedAt}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <Badge tone={log.trustState === "synced" ? "sage" : "amber"}>
                      {log.trustState}
                    </Badge>
                  </td>
                  <td className="py-4 px-4 text-sm text-espresso/70 font-medium">
                    <div>{log.message}</div>
                    {log.failedTabs > 0 && (
                      <span className="inline-block mt-1 text-[10px] text-[#7c2f1d] bg-rust/10 px-2 py-0.5 rounded-full font-bold">
                        {log.failedTabs} tabs failed
                      </span>
                    )}
                  </td>
                  <td className="py-4 pl-4 text-right font-mono text-sm font-semibold text-espresso/60">
                    {log.normalizedRows}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
