"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { NAV_ITEMS, type NavItem } from "./navigation";

import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { detectRisks } from "@/lib/risk/rules";
import type { TourMovement } from "@/lib/domain/types";

// Import workspaces
import { BriefingWorkspace } from "@/features/briefing/BriefingWorkspace";
import { MovementsWorkspace } from "@/features/movements/MovementsWorkspace";
import { MovementDetailDrawer } from "@/features/movements/MovementDetailDrawer";
import { TimelineWorkspace } from "@/features/timeline/TimelineWorkspace";
import { RisksWorkspace } from "@/features/risks/RisksWorkspace";
import { PeopleTransportWorkspace } from "@/features/people-transport/PeopleTransportWorkspace";

export function AppShell() {
  const [active, setActive] = useState<NavItem>("Briefing");
  const [selectedMovement, setSelectedMovement] = useState<TourMovement | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState("15:00");

  // Generate normalized mock movements and risks
  const { movements, warnings, trustState } = normalizeRows({
    rows: SAMPLE_RAW_ROWS,
    sourceSpreadsheetId: "source-1",
    sourceTabId: "tab-1",
    sourceTabTitle: "30 Jun",
    normalizedOpsDate: "2026-06-30",
    previousHashes: new Map(),
  });

  const risks = detectRisks(movements);

  const handleSync = () => {
    console.log("Sync mock data triggered");
    setLastSyncAt(
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    );
  };

  const handleMovementSelect = (movement: TourMovement) => {
    setSelectedMovement(movement);
    setDrawerOpen(true);
  };

  // Render workspace based on active tab
  const renderWorkspace = () => {
    switch (active) {
      case "Briefing":
        return (
          <BriefingWorkspace
            movements={movements}
            risks={risks}
            lastSyncAt={lastSyncAt}
          />
        );
      case "Movements":
        return (
          <MovementsWorkspace
            movements={movements}
            risks={risks}
            onMovementSelect={handleMovementSelect}
          />
        );
      case "Timeline":
        return <TimelineWorkspace movements={movements} />;
      case "Risks":
        return <RisksWorkspace movements={movements} risks={risks} />;
      case "People & Transport":
        return <PeopleTransportWorkspace movements={movements} />;
      case "Sync Log":
        return (
          <div className="mt-8">
            <Card>
              <h3 className="text-2xl font-bold tracking-tight text-espresso">
                Synchronization Log
              </h3>
              <p className="mt-2 text-sm text-espresso/60 font-medium">
                Audited runs of Google Sheets syncing and cache resolution.
              </p>
              <div className="mt-6 rounded-2xl bg-espresso/[0.02] border border-espresso/5 p-6 text-center">
                <span className="text-sm font-medium text-espresso/45">
                  No historical sync logs stored locally.
                </span>
              </div>
            </Card>
          </div>
        );
      case "Settings":
        return (
          <div className="mt-8">
            <Card>
              <h3 className="text-2xl font-bold tracking-tight text-espresso">
                Control Layer Settings
              </h3>
              <p className="mt-2 text-sm text-espresso/60 font-medium">
                Configure parser thresholds, tab alias bindings, and connection
                endpoints.
              </p>
              <div className="mt-6 space-y-4 max-w-md">
                <div className="flex items-center justify-between border-b border-espresso/10 pb-3">
                  <span className="text-sm font-bold text-espresso">
                    Local Cache Mode
                  </span>
                  <Badge tone="sage">Enabled</Badge>
                </div>
                <div className="flex items-center justify-between border-b border-espresso/10 pb-3">
                  <span className="text-sm font-bold text-espresso">
                    Google Sheets Endpoint
                  </span>
                  <span className="font-mono text-xs text-espresso/60">
                    Not Connected
                  </span>
                </div>
              </div>
            </Card>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <main className="min-h-dvh overflow-x-hidden bg-parchment px-6 py-8 text-espresso md:px-10">
      <div className="mx-auto max-w-7xl">
        <nav className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-full bg-white/45 p-2 shadow-briefing ring-1 ring-espresso/10">
          <div className="rounded-full bg-espresso px-5 py-3 text-sm font-semibold text-parchment">
            Tour Ops Control
          </div>
          <Tabs
            tabs={NAV_ITEMS}
            activeTab={active}
            onChange={(tab) => setActive(tab as NavItem)}
          />
          <Button onClick={handleSync}>Sync mock data</Button>
        </nav>
        <section
          aria-label={active}
          className="transition duration-500 ease-mass"
        >
          <h1 className="max-w-5xl text-6xl font-semibold tracking-[-0.06em] md:text-8xl">
            {active}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-espresso/65">
            Daily tour operations briefing cockpit for risk review, timeline
            awareness, and controlled sheet status.
          </p>
          {trustState !== "synced" && (
            <div className="mt-6 rounded-2xl bg-amber/10 border border-amber/20 p-4 text-sm text-[#6f4c16] font-medium">
              <strong>Source Warning:</strong> Parsing status is{" "}
              <span className="font-semibold">{trustState}</span>. Header
              matching quality may be degraded.
            </div>
          )}
          {renderWorkspace()}
        </section>
      </div>

      <MovementDetailDrawer
        movement={selectedMovement}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </main>
  );
}
