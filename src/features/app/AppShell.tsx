"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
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
import { SyncLogWorkspace } from "@/features/sync/SyncLogWorkspace";
import { SettingsWorkspace } from "@/features/settings/SettingsWorkspace";
import { SourceSetup } from "@/features/sync/SourceSetup";

export function AppShell() {
  const [active, setActive] = useState<NavItem>("Briefing");
  const [selectedMovement, setSelectedMovement] = useState<TourMovement | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState("15:00");
  const [sourceId, setSourceId] = useState<string | null>("source-1");

  // Generate normalized mock movements and risks
  const { movements, trustState } = normalizeRows({
    rows: sourceId ? SAMPLE_RAW_ROWS : [],
    sourceSpreadsheetId: sourceId || "",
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
    if (!sourceId) {
      setSourceId("source-1");
    }
  };

  const handleMovementSelect = (movement: TourMovement) => {
    setSelectedMovement(movement);
    setDrawerOpen(true);
  };

  // Render workspace based on active tab
  const renderWorkspace = () => {
    if (!sourceId && active !== "Settings" && active !== "Sync Log") {
      return <SourceSetup onConnect={() => setSourceId("source-1")} />;
    }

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
        return <SyncLogWorkspace />;
      case "Settings":
        return <SettingsWorkspace />;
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
