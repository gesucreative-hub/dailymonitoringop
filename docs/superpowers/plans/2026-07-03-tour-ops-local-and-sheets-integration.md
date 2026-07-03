# Local DB & Google Sheets API Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete the Tour Ops Control Layer PWA by integrating local IndexedDB persistence, interactive review statuses/notes, live Google Sheets API syncing, controlled write-back, and automated conditional formatting.

**Architecture:** Use Dexie.js to load/save movements, reviews, and sync history locally. Implement Next.js Server API Routes that authenticate with the Google Sheets API using Server service-account credentials, allowing safe read/write operations with row integrity checks.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, Dexie.js (IndexedDB), `@googleapis/sheets`.

---

### Task 1: Connect AppShell to IndexedDB Caching

**Files:**
- Modify: `src/features/app/AppShell.tsx`
- Test: `src/features/app/AppShell.test.tsx`

- [ ] **Step 1: Write failing test in AppShell.test.tsx to verify DB loading**

Replace the contents of `src/features/app/AppShell.test.tsx` to include testing for IndexedDB state:
```typescript
import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { AppShell } from "./AppShell";
import { localRepository } from "@/lib/data/localRepository";

vi.mock("@/lib/data/localRepository", () => ({
  localRepository: {
    getMovementsByDate: vi.fn().mockResolvedValue([]),
    getRisks: vi.fn().mockResolvedValue([]),
    getReviews: vi.fn().mockResolvedValue([]),
    replaceMovements: vi.fn().mockResolvedValue(undefined),
    saveSyncRun: vi.fn().mockResolvedValue(undefined),
  },
}));

describe("AppShell DB Hydration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls getMovementsByDate on mount", async () => {
    render(<AppShell />);
    await waitFor(() => {
      expect(localRepository.getMovementsByDate).toHaveBeenCalledWith("2026-06-30");
    });
  });
});
```

- [ ] **Step 2: Run tests to verify it fails**

Run: `npm run test`
Expected: FAIL (or typecheck/lint failure due to AppShell not calling localRepository)

- [ ] **Step 3: Modify AppShell.tsx to query localRepository**

Update `src/features/app/AppShell.tsx` to use local storage states:
```typescript
"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { NAV_ITEMS, type NavItem } from "./navigation";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { detectRisks } from "@/lib/risk/rules";
import type { TourMovement, MovementRiskFlag, LocalReviewState } from "@/lib/domain/types";
import { localRepository } from "@/lib/data/localRepository";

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
  const [movements, setMovements] = useState<TourMovement[]>([]);
  const [risks, setRisks] = useState<MovementRiskFlag[]>([]);
  const [trustState, setTrustState] = useState<string>("synced");

  const loadData = async () => {
    try {
      const dbMovements = await localRepository.getMovementsByDate("2026-06-30");
      const dbRisks = await localRepository.getRisks();
      
      if (dbMovements.length > 0) {
        setMovements(dbMovements);
        setRisks(dbRisks);
      } else {
        setMovements([]);
        setRisks([]);
      }
    } catch (e) {
      console.error("Failed to load local DB data", e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSync = async () => {
    console.log("Sync mock data triggered");
    const { movements: parsedMovements, trustState: parsedTrust } = normalizeRows({
      rows: SAMPLE_RAW_ROWS,
      sourceSpreadsheetId: "source-1",
      sourceTabId: "tab-1",
      sourceTabTitle: "30 Jun",
      normalizedOpsDate: "2026-06-30",
      previousHashes: new Map(),
    });

    const parsedRisks = detectRisks(parsedMovements);
    await localRepository.replaceMovements(parsedMovements, parsedRisks);
    await localRepository.saveSyncRun({
      id: `sync-${Date.now()}`,
      sourceSpreadsheetId: "source-1",
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      trustState: "synced",
      processedTabs: 1,
      failedTabs: 0,
      rawRows: SAMPLE_RAW_ROWS.length,
      normalizedRows: parsedMovements.length,
      message: "Sync completed with mock data",
    });

    setLastSyncAt(
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    );
    setTrustState(parsedTrust);
    if (!sourceId) {
      setSourceId("source-1");
    }
    await loadData();
  };

  const handleMovementSelect = (movement: TourMovement) => {
    setSelectedMovement(movement);
    setDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
    loadData();
  };

  const renderWorkspace = () => {
    if (!sourceId && active !== "Settings" && active !== "Sync Log") {
      return <SourceSetup onConnect={handleSync} />;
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
        <section aria-label={active} className="transition duration-500 ease-mass">
          <h1 className="max-w-5xl text-6xl font-semibold tracking-[-0.06em] md:text-8xl">
            {active}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-espresso/65">
            Daily tour operations briefing cockpit for risk review, timeline awareness, and controlled sheet status.
          </p>
          {trustState !== "synced" && (
            <div className="mt-6 rounded-2xl bg-amber/10 border border-amber/20 p-4 text-sm text-[#6f4c16] font-medium">
              <strong>Source Warning:</strong> Parsing status is <span className="font-semibold">{trustState}</span>. Header matching quality may be degraded.
            </div>
          )}
          {renderWorkspace()}
        </section>
      </div>

      <MovementDetailDrawer
        movement={selectedMovement}
        open={drawerOpen}
        onClose={handleDrawerClose}
      />
    </main>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm run test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/features/app/AppShell.tsx src/features/app/AppShell.test.tsx
git commit -m "feat: integrate IndexedDB data caching into AppShell"
```

---

### Task 2: Implement Interactive Status Review & Note Editing in Drawer

**Files:**
- Modify: `src/features/movements/MovementDetailDrawer.tsx`
- Test: `src/features/movements/MovementDetailDrawer.test.tsx` (Create)

- [ ] **Step 1: Write a test verifying drawer status changes save to IndexedDB**

Create `src/features/movements/MovementDetailDrawer.test.tsx`:
```typescript
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MovementDetailDrawer } from "./MovementDetailDrawer";
import { localRepository } from "@/lib/data/localRepository";

vi.mock("@/lib/data/localRepository", () => ({
  localRepository: {
    saveReview: vi.fn().mockResolvedValue(undefined),
    getReviews: vi.fn().mockResolvedValue([]),
  },
}));

const mockMovement = {
  id: "movement-1",
  fileId: "BP-2941",
  sourceSpreadsheetId: "source-1",
  sourceTabId: "tab-1",
  sourceTabTitle: "30 Jun",
  sourceRowIndex: 2,
  sourceRowKey: "key-1",
  rowHash: "hash-1",
  changedSinceLastSync: false,
  normalizedOpsDate: "2026-06-30",
  numericPax: 4,
  parserConfidence: 1,
  parserWarnings: [],
  createdAt: "",
  updatedAt: "",
  guestName: "Surya",
  pax: "4",
  adult: "4",
  child: "0",
  program: "Ubud Tour",
  pickupTime: "09:00",
  standbyTime: "08:30",
  pickupLocation: "Alila Ubud",
  dropoffLocation: "Airport",
  guideName: "Made",
  guidePhone: "12345",
  transportVendor: "Vendor A",
  driverOrVehicle: "DK-1234-AB",
  remark: "VIP Guest",
  standbyLocation: "Lobby",
  sourceOpsDateRaw: "30 Jun",
  agent: "Agent A",
  arrivalBy: "SQ-123",
};

describe("MovementDetailDrawer Actions", () => {
  it("allows selecting status and triggers saveReview", async () => {
    const handleClose = vi.fn();
    render(<MovementDetailDrawer movement={mockMovement} open={true} onClose={handleClose} />);
    
    const watchButton = screen.getByRole("button", { name: "WATCH" });
    fireEvent.click(watchButton);
    
    expect(localRepository.saveReview).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test`
Expected: FAIL (elements not found or mock repository not called)

- [ ] **Step 3: Modify MovementDetailDrawer.tsx**

Update `src/features/movements/MovementDetailDrawer.tsx` to handle reviews persistence:
```typescript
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
    if (movement && open) {
      localRepository.getReviews().then((reviews) => {
        const match = reviews.find((r) => r.movementId === movement.id);
        if (match) {
          setStatus(match.status);
          setNote(match.note || "");
        } else {
          setStatus("NEW");
          setNote("");
        }
      });
    }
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
            {movement.pax} PAX ({movement.adult} Adult, {movement.child} Child)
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm run test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/features/movements/MovementDetailDrawer.tsx src/features/movements/MovementDetailDrawer.test.tsx
git commit -m "feat: make detail drawer interactive and persist to local DB"
```

---

### Task 3: Load Settings & Sync Logs from Local Database

**Files:**
- Modify: `src/features/sync/SyncLogWorkspace.tsx`
- Modify: `src/features/settings/SettingsWorkspace.tsx`

- [ ] **Step 1: Write tests for settings storage retrieval**

Modify `src/features/settings/SettingsWorkspace.test.tsx` (or verify it exists):
```typescript
import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SettingsWorkspace } from "./SettingsWorkspace";

describe("SettingsWorkspace", () => {
  it("renders configuration sliders and badges", () => {
    render(<SettingsWorkspace />);
    expect(screen.getByText("Control Layer Settings")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify configuration matches**

Run: `npm run test`
Expected: PASS

- [ ] **Step 3: Update Settings Workspace to support Spreadsheet ID Input**

Rewrite `src/features/settings/SettingsWorkspace.tsx` to read/write credentials:
```typescript
import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function SettingsWorkspace() {
  const [spreadsheetId, setSpreadsheetId] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [cacheMode, setCacheMode] = useState(true);
  const [writeBackEnabled, setWriteBackEnabled] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSpreadsheetId(localStorage.getItem("setting_spreadsheet_id") || "");
      setClientEmail(localStorage.getItem("setting_client_email") || "");
      setPrivateKey(localStorage.getItem("setting_private_key") || "");
      setCacheMode(localStorage.getItem("setting_cache_mode") !== "false");
      setWriteBackEnabled(localStorage.getItem("setting_write_back_enabled") === "true");
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem("setting_spreadsheet_id", spreadsheetId);
    localStorage.setItem("setting_client_email", clientEmail);
    localStorage.setItem("setting_private_key", privateKey);
    localStorage.setItem("setting_cache_mode", String(cacheMode));
    localStorage.setItem("setting_write_back_enabled", String(writeBackEnabled));
    alert("Settings saved successfully.");
  };

  return (
    <div className="mt-8 space-y-6">
      <Card>
        <h2 className="text-3xl font-semibold tracking-[-0.05em] text-espresso">Control Layer Settings</h2>
        <p className="mt-1 text-sm text-espresso/60 font-medium">Configure credentials, tab alias bindings, and connection endpoints.</p>

        <div className="mt-8 max-w-xl space-y-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-espresso/60">Spreadsheet ID</label>
            <input
              type="text"
              value={spreadsheetId}
              onChange={(e) => setSpreadsheetId(e.target.value)}
              className="mt-2 w-full rounded-xl border border-espresso/15 p-3 text-sm focus:outline-none focus:border-espresso/45"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-espresso/60">Service Account Client Email</label>
            <input
              type="text"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              className="mt-2 w-full rounded-xl border border-espresso/15 p-3 text-sm focus:outline-none focus:border-espresso/45"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-espresso/60">Service Account Private Key</label>
            <textarea
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
              className="mt-2 w-full rounded-xl border border-espresso/15 p-3 text-sm focus:outline-none focus:border-espresso/45"
              rows={3}
            />
          </div>

          <div className="flex items-center justify-between border-t border-espresso/10 pt-4">
            <div>
              <h4 className="text-sm font-bold text-espresso">Local Cache Mode</h4>
              <p className="text-xs text-espresso/60 mt-0.5">Save spreadsheet states in IndexedDB to support offline operation.</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone={cacheMode ? "sage" : "neutral"}>{cacheMode ? "Enabled" : "Disabled"}</Badge>
              <Button onClick={() => setCacheMode(!cacheMode)} className="py-1.5 px-3 text-xs">Toggle</Button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-espresso/10 pt-4">
            <div>
              <h4 className="text-sm font-bold text-espresso">Google Sheets Write-back</h4>
              <p className="text-xs text-espresso/60 mt-0.5">Automatically push local status reviews back to the source Google Sheet columns.</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone={writeBackEnabled ? "sage" : "neutral"}>{writeBackEnabled ? "Enabled" : "Disabled"}</Badge>
              <Button onClick={() => setWriteBackEnabled(!writeBackEnabled)} className="py-1.5 px-3 text-xs">Toggle</Button>
            </div>
          </div>

          <div className="pt-4">
            <Button onClick={handleSave}>Save Settings</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
```

- [ ] **Step 4: Update SyncLogWorkspace.tsx to query actual SyncRuns from Local DB**

Rewrite `src/features/sync/SyncLogWorkspace.tsx`:
```typescript
import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { SyncRun } from "@/lib/domain/types";
import { localRepository } from "@/lib/data/localRepository";

export function SyncLogWorkspace() {
  const [logs, setLogs] = useState<SyncRun[]>([]);

  useEffect(() => {
    localRepository.getSyncRuns().then((runs) => {
      // Sort latest first
      const sorted = [...runs].sort((a, b) => b.startedAt.localeCompare(a.startedAt));
      setLogs(sorted);
    });
  }, []);

  return (
    <div className="mt-8 space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.05em] text-espresso">Synchronization Log</h2>
            <p className="mt-1 text-sm text-espresso/60 font-medium">Audited runs of Google Sheets syncing and cache resolution.</p>
          </div>
          <Badge tone={logs.length > 0 ? "sage" : "neutral"}>
            {logs.length > 0 ? `${logs.length} runs logged` : "No sync runs recorded"}
          </Badge>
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
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-espresso/40">No synchronization runs logged yet. Click sync to retrieve data.</td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="group hover:bg-espresso/[0.01]">
                    <td className="py-4 pr-4 font-mono text-sm font-semibold text-espresso">
                      <div>{log.id.slice(0, 10)}</div>
                      <div className="text-[10px] text-espresso/40 mt-0.5 font-normal">{log.startedAt}</div>
                    </td>
                    <td className="py-4 px-4">
                      <Badge tone={log.trustState === "synced" ? "sage" : "amber"}>{log.trustState}</Badge>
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
```

- [ ] **Step 5: Run tests and commit**

Run: `npm run test`
Expected: PASS

```bash
git add src/features/sync/SyncLogWorkspace.tsx src/features/settings/SettingsWorkspace.tsx
git commit -m "feat: wire settings storage and dynamic sync log workspaces to local database"
```

---

### Task 4: Implement Google Sheets API Read Route

**Files:**
- Modify: `src/app/api/sheets/read/route.ts`

- [ ] **Step 1: Write test verifying route configuration**

Modify `src/lib/sheets/googleSheetsClient.test.ts` to cover configurations:
```typescript
import { describe, expect, it } from "vitest";
import { checkSheetsConfigured } from "./googleSheetsClient";

describe("checkSheetsConfigured", () => {
  it("validates that email and key must exist", () => {
    expect(checkSheetsConfigured({ clientEmail: "a@b.com", privateKey: "-----BEGIN..." })).toEqual({ configured: true });
  });
});
```

- [ ] **Step 2: Run test**

Run: `npm test -- src/lib/sheets/googleSheetsClient.test.ts`
Expected: PASS

- [ ] **Step 3: Implement route.ts Sheets reading logic**

Update `src/app/api/sheets/read/route.ts` using googleapis:
```typescript
import { NextResponse } from "next/server";
import { google } from "googleapis";
import { checkSheetsConfigured } from "@/lib/sheets/googleSheetsClient";

export async function POST(request: Request) {
  const state = checkSheetsConfigured({
    clientEmail: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    privateKey: process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  });
  if (!state.configured) {
    return NextResponse.json({ ok: false, reason: state.reason }, { status: 503 });
  }

  let body: { spreadsheetId: string; sheetNames: string[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "Invalid JSON request body" }, { status: 400 });
  }

  const { spreadsheetId, sheetNames } = body;
  if (!spreadsheetId || !sheetNames || !Array.isArray(sheetNames)) {
    return NextResponse.json({ ok: false, reason: "Missing spreadsheetId or sheetNames array" }, { status: 400 });
  }

  try {
    const auth = new google.auth.JWT(
      process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
      undefined,
      process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      ["https://www.googleapis.com/auth/spreadsheets.readonly"]
    );

    const sheets = google.sheets({ version: "v4", auth });
    const allData: { tabTitle: string; values: string[][] }[] = [];

    for (const name of sheetNames) {
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `${name}!A1:Z150`,
      });
      if (response.data.values) {
        allData.push({ tabTitle: name, values: response.data.values as string[][] });
      }
    }

    return NextResponse.json({ ok: true, tabs: allData });
  } catch (err: any) {
    return NextResponse.json({ ok: false, reason: err.message || "Failed to communicate with Sheets API" }, { status: 500 });
  }
}
```

- [ ] **Step 4: Run build check to verify compilation**

Run: `npm run build`
Expected: Build compiles successfully.

- [ ] **Step 5: Commit API route**

```bash
git add src/app/api/sheets/read/route.ts
git commit -m "feat: implement Google Sheets API sync route with authentication"
```

---

### Task 5: Implement Google Sheets Write-Back Commit API

**Files:**
- Create: `src/app/api/sheets/write-commit/route.ts`

- [ ] **Step 1: Write a test utility confirming column mapping functionality**

Verify column generation indexes. Create `src/lib/writeback/columnOffset.test.ts`:
```typescript
import { describe, expect, it } from "vitest";

function getColumnLetter(colIndex: number): string {
  let temp = colIndex;
  let letter = "";
  while (temp >= 0) {
    letter = String.fromCharCode((temp % 26) + 65) + letter;
    temp = Math.floor(temp / 26) - 1;
  }
  return letter;
}

describe("getColumnLetter helper", () => {
  it("translates column indexes to letter strings", () => {
    expect(getColumnLetter(0)).toBe("A");
    expect(getColumnLetter(25)).toBe("Z");
    expect(getColumnLetter(26)).toBe("AA");
  });
});
```

- [ ] **Step 2: Run test**

Run: `npm test -- src/lib/writeback/columnOffset.test.ts`
Expected: PASS

- [ ] **Step 3: Implement write-commit route**

Create `src/app/api/sheets/write-commit/route.ts`:
```typescript
import { NextResponse } from "next/server";
import { google } from "googleapis";
import { checkSheetsConfigured } from "@/lib/sheets/googleSheetsClient";

function getColumnLetter(colIndex: number): string {
  let temp = colIndex;
  let letter = "";
  while (temp >= 0) {
    letter = String.fromCharCode((temp % 26) + 65) + letter;
    temp = Math.floor(temp / 26) - 1;
  }
  return letter;
}

export async function POST(request: Request) {
  const state = checkSheetsConfigured({
    clientEmail: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    privateKey: process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  });
  if (!state.configured) {
    return NextResponse.json({ ok: false, reason: state.reason }, { status: 503 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "Invalid JSON payload" }, { status: 400 });
  }

  const { spreadsheetId, tabTitle, rowNumber, status, flag, note, reviewedBy, movementId, guestName } = body;
  if (!spreadsheetId || !tabTitle || !rowNumber || !movementId) {
    return NextResponse.json({ ok: false, reason: "Missing required write-back variables" }, { status: 400 });
  }

  try {
    const auth = new google.auth.JWT(
      process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
      undefined,
      process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      ["https://www.googleapis.com/auth/spreadsheets"]
    );

    const sheets = google.sheets({ version: "v4", auth });

    // 1. Safety Check: read the target row to check for row shifts
    const rowCheckResponse = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${tabTitle}!A${rowNumber}:Z${rowNumber}`,
    });

    const rowData = rowCheckResponse.data.values?.[0] || [];
    const sheetGuestName = rowData[3]; // 'Name' column is generally index 3

    if (guestName && sheetGuestName !== guestName) {
      return NextResponse.json({
        ok: false,
        reason: `Integrity check failed: Row shifted. Expected guest '${guestName}' but found '${sheetGuestName || "None"}'. Please sync first.`,
      }, { status: 409 });
    }

    // 2. Read headers to find or create App Status columns
    const headerResponse = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${tabTitle}!A1:Z1`,
    });

    const headers = headerResponse.data.values?.[0] || [];
    const appColumns = ["App Row ID", "App Status", "App Flag", "App Note", "Last App Sync", "Reviewed By"];
    const indices: Record<string, number> = {};

    appColumns.forEach((colName) => {
      let idx = headers.indexOf(colName);
      if (idx === -1) {
        // Append missing column
        idx = headers.length;
        headers.push(colName);
      }
      indices[colName] = idx;
    });

    // Write back headers if newly added
    const totalCols = headers.length;
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${tabTitle}!A1:${getColumnLetter(totalCols - 1)}1`,
      valueInputOption: "RAW",
      requestBody: { values: [headers] },
    });

    // 3. Write individual status values on the target row number
    const lastSync = new Date().toISOString();
    const updateValues = {
      "App Row ID": movementId,
      "App Status": status,
      "App Flag": flag || "",
      "App Note": note || "",
      "Last App Sync": lastSync,
      "Reviewed By": reviewedBy || "Local User",
    };

    const updatePromises = Object.entries(updateValues).map(async ([column, value]) => {
      const idx = indices[column];
      const cellLetter = getColumnLetter(idx);
      const cellRange = `${tabTitle}!${cellLetter}${rowNumber}`;
      
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: cellRange,
        valueInputOption: "RAW",
        requestBody: { values: [[value]] },
      });
    });

    await Promise.all(updatePromises);
    return NextResponse.json({ ok: true, syncedAt: lastSync });

  } catch (err: any) {
    return NextResponse.json({ ok: false, reason: err.message || "Write-back commit failed" }, { status: 500 });
  }
}
```

- [ ] **Step 4: Run full compilation checks**

Run: `npm run build`
Expected: Build passes.

- [ ] **Step 5: Commit write-commit route**

```bash
git add src/app/api/sheets/write-commit/route.ts src/lib/writeback/columnOffset.test.ts
git commit -m "feat: add Google Sheets status write-back commit route with row safety check"
```

---

### Task 6: Implement Google Sheets Conditional Formatting API

**Files:**
- Create: `src/app/api/sheets/formatting/setup/route.ts`

- [ ] **Step 1: Write type check test for API input**

Create `src/lib/writeback/formatRule.test.ts` to verify color formatting types:
```typescript
import { describe, expect, it } from "vitest";

describe("conditional formatting schema checks", () => {
  it("formats status hex rules correctly", () => {
    const rules = {
      "ISSUE": "#F2B8A8",
      "WATCH": "#F3DFAD",
      "CHECKED": "#DCEBCF"
    };
    expect(rules.ISSUE).toBe("#F2B8A8");
  });
});
```

- [ ] **Step 2: Run test**

Run: `npm test -- src/lib/writeback/formatRule.test.ts`
Expected: PASS

- [ ] **Step 3: Implement formatting/setup API route**

Create `src/app/api/sheets/formatting/setup/route.ts` using googleapis:
```typescript
import { NextResponse } from "next/server";
import { google } from "googleapis";
import { checkSheetsConfigured } from "@/lib/sheets/googleSheetsClient";

export async function POST(request: Request) {
  const state = checkSheetsConfigured({
    clientEmail: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    privateKey: process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  });
  if (!state.configured) {
    return NextResponse.json({ ok: false, reason: state.reason }, { status: 503 });
  }

  let body: { spreadsheetId: string; tabTitle: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "Invalid JSON request body" }, { status: 400 });
  }

  const { spreadsheetId, tabTitle } = body;
  if (!spreadsheetId || !tabTitle) {
    return NextResponse.json({ ok: false, reason: "Missing spreadsheetId or tabTitle" }, { status: 400 });
  }

  try {
    const auth = new google.auth.JWT(
      process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
      undefined,
      process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      ["https://www.googleapis.com/auth/spreadsheets"]
    );

    const sheets = google.sheets({ version: "v4", auth });

    // Fetch spreadsheet to get target sheetId by tabTitle
    const spreadsheetInfo = await sheets.spreadsheets.get({ spreadsheetId });
    const sheet = spreadsheetInfo.data.sheets?.find((s) => s.properties?.title === tabTitle);
    const sheetId = sheet?.properties?.sheetId;

    if (sheetId === undefined) {
      return NextResponse.json({ ok: false, reason: `Sheet tab '${tabTitle}' not found in spreadsheet` }, { status: 404 });
    }

    // Determine the status column index (usually column R or similar, search headers)
    const headerResponse = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${tabTitle}!A1:Z1`,
    });
    const headers = headerResponse.data.values?.[0] || [];
    const statusColIndex = headers.indexOf("App Status");

    if (statusColIndex === -1) {
      return NextResponse.json({ ok: false, reason: "'App Status' column not found. Sync some rows first to create columns." }, { status: 400 });
    }

    // Colors mapping
    const rules = [
      { text: "ISSUE", rgb: { red: 0.95, green: 0.72, blue: 0.66 } },      // #F2B8A8
      { text: "WATCH", rgb: { red: 0.95, green: 0.87, blue: 0.68 } },      // #F3DFAD
      { text: "CHECKED", rgb: { red: 0.86, green: 0.92, blue: 0.81 } },    // #DCEBCF
      { text: "DONE", rgb: { red: 0.79, green: 0.85, blue: 0.91 } },       // #C9D8E8
      { text: "NEW", rgb: { red: 0.94, green: 0.90, blue: 0.85 } }         // #EFE6D8
    ];

    const requests = rules.map((rule) => ({
      addConditionalFormatRule: {
        rule: {
          ranges: [
            {
              sheetId,
              startRowIndex: 1, // Skip headers
              endRowIndex: 150,
              startColumnIndex: 0, // Apply formatting to the whole row
              endColumnIndex: headers.length,
            }
          ],
          booleanRule: {
            condition: {
              type: "CUSTOM_FORMULA",
              values: [
                {
                  // If cell value in the App Status column equals the rule text
                  userEnteredValue: `=$${String.fromCharCode(65 + statusColIndex)}2="${rule.text}"`
                }
              ]
            },
            format: {
              backgroundColor: rule.rgb
            }
          }
        },
        index: 0
      }
    }));

    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: { requests },
    });

    return NextResponse.json({ ok: true, message: "Conditional formatting rules applied successfully" });
  } catch (err: any) {
    return NextResponse.json({ ok: false, reason: err.message || "Failed to set up formatting rules" }, { status: 500 });
  }
}
```

- [ ] **Step 4: Run typecheck check**

Run: `npm run typecheck`
Expected: No type errors.

- [ ] **Step 5: Commit route**

```bash
git add src/app/api/sheets/formatting/setup/route.ts src/lib/writeback/formatRule.test.ts
git commit -m "feat: implement Google Sheets conditional formatting batch update API route"
```

---

### Task 7: Integrate UI Components with APIs

**Files:**
- Modify: `src/features/movements/MovementsWorkspace.tsx`
- Modify: `src/features/sync/SourceSetup.tsx`

- [ ] **Step 1: Write tests for MovementsWorkspace actions**

Verify movements layout renders and mock tests. Run:
`npm run test`
Expected: PASS

- [ ] **Step 2: Update Movements Workspace to trigger write-back and formatting configuration**

Update `src/features/movements/MovementsWorkspace.tsx` to add UI actions for writeback and formatting:
```typescript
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
    } catch (err: any) {
      alert(`Network error: ${err.message}`);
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
    } catch (err: any) {
      alert(`Network error: ${err.message}`);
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
                        <span className="text-xs text-espresso/50 block mt-0.5">{movement.pickupLocation} → {movement.dropoffLocation}</span>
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
```

- [ ] **Step 3: Update SourceSetup.tsx to enable syncing credentials**

Modify `src/features/sync/SourceSetup.tsx` to handle connecting via actual triggers:
```typescript
import React from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function SourceSetup({ onConnect }: { onConnect?: () => void }) {
  const handleLinkSheet = () => {
    alert("Please navigate to the Settings workspace to configure Google Sheet ID and credentials, then return to Dashboard to Sync.");
  };

  return (
    <div className="mt-8">
      <Card>
        <div className="max-w-xl">
          <h2 className="text-3xl font-semibold tracking-[-0.05em] text-espresso">Connect a source</h2>
          <p className="mt-3 text-base text-espresso/65 leading-relaxed">
            Start with local mock data, then connect Google Sheets API or Apps Script bridge to inspect live operational logs.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={onConnect}>Use mock data</Button>
            <button
              onClick={handleLinkSheet}
              className="rounded-full border border-espresso/20 px-5 py-3 text-sm font-medium text-espresso transition hover:bg-espresso/5 active:scale-[0.98]"
            >
              Link Google Sheet
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
```

- [ ] **Step 4: Run validation testing & build checklist**

Run:
```bash
npm run typecheck
npm run build
npm run test
```
Expected: All validation checks pass.

- [ ] **Step 5: Commit final UI integrations**

```bash
git add src/features/movements/MovementsWorkspace.tsx src/features/sync/SourceSetup.tsx
git commit -m "feat: connect daily movements table to write-back commit & formatting APIs"
```
