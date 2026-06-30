# Tour Ops Control Layer PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a desktop-first, local-first Tour Ops Control Layer PWA that turns Google Sheet-style tour movement data into an Editorial Briefing cockpit with advisory risks, local review state, audit logs, and safe app-column write-back previews.

**Architecture:** The app is a Next.js + TypeScript PWA with isolated domain modules for parsing, row identity, risk detection, briefing selectors, local storage, and write-back planning. MVP starts with local/mock import and IndexedDB persistence, then adds Google Sheets integration boundaries without allowing core ops-field mutation.

**Tech Stack:** Next.js App Router, React, TypeScript, Tailwind CSS, Dexie, Zod, Vitest, Testing Library, happy-dom, Google Sheets API boundary interfaces.

---

## Scope

This plan creates one working MVP in phases: scaffold, parser, row identity, risk engine, local repository, Editorial Briefing UI, local review state, write-back preview, conditional formatting rule generation, and disabled-by-default Google API boundaries.

Core operational correction write-back is out of scope. The MVP writes or previews only app-control columns: `App Row ID`, `App Status`, `App Flag`, `App Note`, `Last App Sync`, and `Reviewed By`.

## File Structure

Create these focused units:

```text
package.json
next.config.mjs
tsconfig.json
postcss.config.mjs
tailwind.config.ts
vitest.config.ts
src/app/globals.css
src/app/layout.tsx
src/app/page.tsx
src/app/api/sheets/read/route.ts
src/app/api/sheets/write-preview/route.ts
src/components/ui/Badge.tsx
src/components/ui/Button.tsx
src/components/ui/Card.tsx
src/components/ui/Drawer.tsx
src/components/ui/Tabs.tsx
src/features/app/AppShell.tsx
src/features/app/navigation.ts
src/features/briefing/BriefingWorkspace.tsx
src/features/briefing/selectors.ts
src/features/movements/MovementDetailDrawer.tsx
src/features/movements/MovementsWorkspace.tsx
src/features/people-transport/PeopleTransportWorkspace.tsx
src/features/risks/RisksWorkspace.tsx
src/features/settings/SettingsWorkspace.tsx
src/features/sync/SourceSetup.tsx
src/features/sync/SyncLogWorkspace.tsx
src/features/timeline/TimelineWorkspace.tsx
src/lib/audit/events.ts
src/lib/data/db.ts
src/lib/data/localRepository.ts
src/lib/domain/types.ts
src/lib/fixtures/sampleRows.ts
src/lib/parser/headerAliases.ts
src/lib/parser/normalize.ts
src/lib/risk/rules.ts
src/lib/rowIdentity/hash.ts
src/lib/sheets/googleSheetsClient.ts
src/lib/writeback/conditionalFormatting.ts
src/lib/writeback/preview.ts
src/test/setup.ts
```

Boundary rules:

- `src/lib/*` contains pure domain, parser, risk, persistence, and write-back logic.
- `src/features/*` contains UI workspaces and consumes normalized view data.
- `src/app/api/*` contains integration boundaries only.
- `AppShell` owns navigation and selected view/date state, not domain logic.

---

### Task 1: Scaffold app, test harness, and baseline styling

**Files:**
- Create: `package.json`
- Create: `next.config.mjs`
- Create: `tsconfig.json`
- Create: `postcss.config.mjs`
- Create: `tailwind.config.ts`
- Create: `vitest.config.ts`
- Create: `src/test/setup.ts`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`

- [ ] **Step 1: Initialize git checkpoints**

Run:

```bash
git init
git add PRD_Tour_Ops_Control_Layer_PWA_v0.1.md docs/superpowers/specs/2026-06-30-tour-ops-control-layer-pwa-design.md docs/superpowers/plans/2026-06-30-tour-ops-control-layer-pwa.md
git commit -m "docs: add tour ops product design"
```

Expected: repository initialized and current product docs committed.

- [ ] **Step 2: Write scaffold files**

`package.json`:

```json
{
  "name": "tour-ops-control-layer",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@googleapis/sheets": "^9.3.0",
    "clsx": "^2.1.1",
    "dexie": "^4.0.11",
    "next": "^15.3.4",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "zod": "^3.25.67"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.3.0",
    "@testing-library/user-event": "^14.6.1",
    "@types/node": "^22.15.34",
    "@types/react": "^19.0.12",
    "@types/react-dom": "^19.0.4",
    "autoprefixer": "^10.4.21",
    "eslint": "^9.29.0",
    "eslint-config-next": "^15.3.4",
    "happy-dom": "^18.0.1",
    "postcss": "^8.5.6",
    "tailwindcss": "^3.4.17",
    "typescript": "^5.8.3",
    "vitest": "^3.2.4"
  }
}
```

`next.config.mjs`:

```js
const nextConfig = { reactStrictMode: true };
export default nextConfig;
```

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "baseUrl": ".",
    "paths": { "@/*": ["./src/*"] },
    "plugins": [{ "name": "next" }]
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

`postcss.config.mjs`:

```js
export default { plugins: { tailwindcss: {}, autoprefixer: {} } };
```

`tailwind.config.ts`:

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        parchment: "#F6EFE3",
        sand: "#E8DCC8",
        espresso: "#211914",
        rust: "#B85F42",
        amber: "#B9893F",
        sage: "#70846D",
        ink: "#253447",
      },
      boxShadow: {
        briefing: "0 24px 80px rgba(33,25,20,0.12)",
        insetHighlight: "inset 0 1px 1px rgba(255,255,255,0.42)",
      },
      transitionTimingFunction: { mass: "cubic-bezier(0.32,0.72,0,1)" },
    },
  },
  plugins: [],
};

export default config;
```

`vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { environment: "happy-dom", setupFiles: ["./src/test/setup.ts"], globals: true },
  resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
});
```

`src/test/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

`src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tour Ops Control Layer",
  description: "Daily tour operations briefing cockpit",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

`src/app/page.tsx`:

```tsx
export default function HomePage() {
  return <main className="min-h-dvh bg-parchment text-espresso">Tour Ops Control Layer</main>;
}
```

`src/app/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root { color-scheme: light; }
* { box-sizing: border-box; }
body {
  margin: 0;
  background: #f6efe3;
  color: #211914;
  font-family: "Geist", "Plus Jakarta Sans", system-ui, sans-serif;
}
button, input, select, textarea { font: inherit; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
```

- [ ] **Step 3: Install and validate**

Run:

```bash
npm install
npm run typecheck
npm test
```

Expected: dependencies install, typecheck passes, Vitest runs successfully.

- [ ] **Step 4: Commit scaffold**

```bash
git add package.json package-lock.json next.config.mjs tsconfig.json postcss.config.mjs tailwind.config.ts vitest.config.ts src/app src/test
git commit -m "chore: scaffold tour ops pwa"
```

---

### Task 2: Add domain types, fixtures, parser, and row identity

**Files:**
- Create: `src/lib/domain/types.ts`
- Create: `src/lib/fixtures/sampleRows.ts`
- Create: `src/lib/parser/headerAliases.ts`
- Create: `src/lib/parser/normalize.ts`
- Create: `src/lib/rowIdentity/hash.ts`
- Test: `src/lib/parser/normalize.test.ts`
- Test: `src/lib/rowIdentity/hash.test.ts`

- [ ] **Step 1: Write failing parser and hash tests**

`src/lib/parser/normalize.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "./normalize";

describe("normalizeRows", () => {
  it("maps known tour ops headers into movement fields", () => {
    const result = normalizeRows({
      rows: SAMPLE_RAW_ROWS,
      sourceSpreadsheetId: "source-1",
      sourceTabId: "tab-1",
      sourceTabTitle: "30 Jun",
      normalizedOpsDate: "2026-06-30",
      previousHashes: new Map(),
    });

    expect(result.movements).toHaveLength(3);
    expect(result.movements[0].fileId).toBe("BP-2941");
    expect(result.movements[0].pickupLocation).toBe("Alila Ubud");
    expect(result.movements[0].numericPax).toBe(4);
    expect(result.trustState).toBe("synced");
  });

  it("marks parser warning when critical headers are missing", () => {
    const result = normalizeRows({
      rows: [["F.ID", "Name"], ["BP-1", "Guest"]],
      sourceSpreadsheetId: "source-1",
      sourceTabId: "tab-1",
      sourceTabTitle: "Bad Tab",
      normalizedOpsDate: "2026-06-30",
      previousHashes: new Map(),
    });

    expect(result.trustState).toBe("parser_warning");
    expect(result.warnings).toContain("Missing critical header: pickupTime");
  });
});
```

`src/lib/rowIdentity/hash.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createRowHash, createSourceRowKey } from "./hash";

describe("row identity", () => {
  it("creates stable keys from operational identity fields", () => {
    const key = createSourceRowKey({
      sourceTabTitle: "30 Jun",
      fileId: "BP-2941",
      guestName: "Maya Chen",
      program: "Ubud Cultural Tour",
      pickupTime: "09:15",
    });

    expect(key).toBe("30-jun::bp-2941::maya-chen::ubud-cultural-tour::09-15");
  });

  it("creates different hashes when meaningful row values change", () => {
    const first = createRowHash({ fileId: "BP-1", pickupTime: "09:00", guideName: "" });
    const second = createRowHash({ fileId: "BP-1", pickupTime: "10:00", guideName: "" });
    expect(first).not.toBe(second);
  });
});
```

Run:

```bash
npm test -- src/lib/parser/normalize.test.ts src/lib/rowIdentity/hash.test.ts
```

Expected: FAIL because modules are not created.

- [ ] **Step 2: Write domain, fixture, parser, and hash code**

`src/lib/domain/types.ts`:

```ts
export type SourceMode = "local_mock" | "google_sheets_api" | "apps_script_bridge";
export type ReviewStatus = "NEW" | "CHECKED" | "WATCH" | "ISSUE" | "DONE";
export type RiskSeverity = "info" | "low" | "medium" | "high";
export type TrustState = "synced" | "partial_sync" | "parser_warning" | "parser_failed" | "offline_cache" | "permission_denied" | "write_back_blocked";
export type RawSheetRow = string[];

export type MovementCoreFields = {
  fileId: string; sourceOpsDateRaw: string; agent: string; guestName: string; adult: string; child: string; pax: string;
  program: string; arrivalBy: string; pickupLocation: string; dropoffLocation: string; guideName: string; guidePhone: string;
  transportVendor: string; driverOrVehicle: string; pickupTime: string; standbyTime: string; remark: string; standbyLocation: string;
};

export type TourMovement = MovementCoreFields & {
  id: string; sourceSpreadsheetId: string; sourceTabId: string; sourceTabTitle: string; sourceRowIndex: number;
  sourceRowKey: string; rowHash: string; changedSinceLastSync: boolean; normalizedOpsDate: string; numericPax: number | null;
  parserConfidence: number; parserWarnings: string[]; createdAt: string; updatedAt: string;
};

export type MovementRiskFlag = { id: string; movementId: string; ruleId: string; severity: RiskSeverity; label: string; affectedField: keyof MovementCoreFields | "row" | "parser"; explanation: string; evidence?: string };
export type LocalReviewState = { movementId: string; status: ReviewStatus; note: string; reviewedBy: string; updatedAt: string };
export type SyncRun = { id: string; sourceSpreadsheetId: string; startedAt: string; completedAt?: string; trustState: TrustState; processedTabs: number; failedTabs: number; rawRows: number; normalizedRows: number; message: string };
```

`src/lib/fixtures/sampleRows.ts`:

```ts
import type { RawSheetRow } from "@/lib/domain/types";

export const SAMPLE_RAW_ROWS: RawSheetRow[] = [
  ["F.ID", "S.Ops", "Agent", "Name", "Adult", "Child", "Pax", "Program", "Arr By", "PU.Loc", "DO.Loc", "Guide", "G.Phone", "T.Vendor", "Driver", "PU.Time", "Std-B", "Remark", "STANDBY LOC"],
  ["BP-2941", "30-Jun-2026", "Bali Partner", "Maya Chen", "2", "2", "4", "Ubud Cultural Tour", "Hotel", "Alila Ubud", "Tanah Lot", "", "", "Dewata Transport", "DK 1234 AB", "09:15", "08:45", "VIP welcome kit and baby seat", "Lobby"],
  ["BP-2942", "30-Jun-2026", "Direct", "Oliver Stone", "1", "0", "1", "Airport Transfer", "GA-421", "DPS Airport", "Seminyak Resort", "Kadek", "+62 812 0000 2222", "", "", "10:40", "10:00", "Questionnaire pending", "Arrival gate"],
  ["BP-2943", "30-Jun-2026", "Global Tours", "Ava Patel", "2", "0", "2", "Tanah Lot Sunset", "Hotel", "Nusa Dua Beach", "Tanah Lot", "Wayan", "+62 812 0000 3333", "Island Wheels", "Made / DK 9988 ZZ", "15:00", "15:30", "", "Main entrance"],
];
```

`src/lib/rowIdentity/hash.ts`:

```ts
export function slug(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function createSourceRowKey(input: { sourceTabTitle: string; fileId: string; guestName: string; program: string; pickupTime: string }): string {
  return [input.sourceTabTitle, input.fileId, input.guestName, input.program, input.pickupTime].map(slug).join("::");
}

export function createRowHash(input: Record<string, string | number | null | undefined>): string {
  const stable = Object.keys(input).sort().map((key) => `${key}:${String(input[key] ?? "")}`).join("|");
  let hash = 5381;
  for (let i = 0; i < stable.length; i += 1) hash = (hash * 33) ^ stable.charCodeAt(i);
  return (hash >>> 0).toString(16);
}
```

`src/lib/parser/headerAliases.ts`:

```ts
import type { MovementCoreFields } from "@/lib/domain/types";

type HeaderField = keyof MovementCoreFields;

const aliases: Record<HeaderField, string[]> = {
  fileId: ["fid", "fileid"], sourceOpsDateRaw: ["sops", "opsdate"], agent: ["agent"], guestName: ["name", "guestname"], adult: ["adult"], child: ["child"], pax: ["pax"],
  program: ["program"], arrivalBy: ["arrby", "arrivalby"], pickupLocation: ["puloc", "pickuplocation"], dropoffLocation: ["doloc", "dropofflocation"],
  guideName: ["guide", "guidename"], guidePhone: ["gphone", "guidephone"], transportVendor: ["tvendor", "transportvendor", "vendor"], driverOrVehicle: ["driver", "vehicle"],
  pickupTime: ["putime", "pickuptime"], standbyTime: ["stdb", "standbytime"], remark: ["remark", "remarks"], standbyLocation: ["standbyloc", "standbylocation"],
};

const critical: HeaderField[] = ["fileId", "guestName", "program", "pickupLocation", "dropoffLocation", "guideName", "transportVendor", "driverOrVehicle", "pickupTime"];

export function normalizeHeaderLabel(label: string): string {
  return label.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function buildHeaderMap(headers: string[]) {
  const normalized = headers.map(normalizeHeaderLabel);
  const map: Partial<Record<HeaderField, number>> = {};
  for (const [field, names] of Object.entries(aliases) as [HeaderField, string[]][]) {
    const index = normalized.findIndex((header) => names.map(normalizeHeaderLabel).includes(header));
    if (index >= 0) map[field] = index;
  }
  const warnings = critical.filter((field) => map[field] === undefined).map((field) => `Missing critical header: ${field}`);
  const confidence = Math.max(0, (critical.length - warnings.length) / critical.length);
  return { map, confidence, warnings };
}
```

`src/lib/parser/normalize.ts`:

```ts
import type { MovementCoreFields, RawSheetRow, TourMovement, TrustState } from "@/lib/domain/types";
import { buildHeaderMap } from "./headerAliases";
import { createRowHash, createSourceRowKey } from "@/lib/rowIdentity/hash";

const fields: (keyof MovementCoreFields)[] = ["fileId", "sourceOpsDateRaw", "agent", "guestName", "adult", "child", "pax", "program", "arrivalBy", "pickupLocation", "dropoffLocation", "guideName", "guidePhone", "transportVendor", "driverOrVehicle", "pickupTime", "standbyTime", "remark", "standbyLocation"];

export function normalizeRows(input: { rows: RawSheetRow[]; sourceSpreadsheetId: string; sourceTabId: string; sourceTabTitle: string; normalizedOpsDate: string; previousHashes: Map<string, string> }): { movements: TourMovement[]; warnings: string[]; trustState: TrustState } {
  const [headers, ...dataRows] = input.rows;
  if (!headers) return { movements: [], warnings: ["Missing header row"], trustState: "parser_failed" };
  const headerResult = buildHeaderMap(headers);
  const now = new Date().toISOString();
  const movements = dataRows.filter((row) => row.some(Boolean)).map((row, index) => {
    const core = Object.fromEntries(fields.map((field) => [field, headerResult.map[field] === undefined ? "" : row[headerResult.map[field]!] ?? ""])) as MovementCoreFields;
    const numericPax = Number(core.pax || Number(core.adult || 0) + Number(core.child || 0));
    const sourceRowKey = createSourceRowKey({ sourceTabTitle: input.sourceTabTitle, fileId: core.fileId, guestName: core.guestName, program: core.program, pickupTime: core.pickupTime });
    const rowHash = createRowHash(core);
    return { ...core, id: sourceRowKey, sourceSpreadsheetId: input.sourceSpreadsheetId, sourceTabId: input.sourceTabId, sourceTabTitle: input.sourceTabTitle, sourceRowIndex: index + 1, sourceRowKey, rowHash, changedSinceLastSync: input.previousHashes.get(sourceRowKey) !== undefined && input.previousHashes.get(sourceRowKey) !== rowHash, normalizedOpsDate: input.normalizedOpsDate, numericPax: Number.isFinite(numericPax) ? numericPax : null, parserConfidence: headerResult.confidence, parserWarnings: headerResult.warnings, createdAt: now, updatedAt: now };
  });
  return { movements, warnings: headerResult.warnings, trustState: headerResult.confidence >= 0.8 ? "synced" : "parser_warning" };
}
```

- [ ] **Step 3: Run tests**

Run:

```bash
npm test -- src/lib/parser/normalize.test.ts src/lib/rowIdentity/hash.test.ts
```

Expected: PASS.

- [ ] **Step 4: Commit parser foundation**

```bash
git add src/lib/domain src/lib/fixtures src/lib/parser src/lib/rowIdentity
git commit -m "feat: normalize tour ops sheet rows"
```

---

### Task 3: Add advisory risk engine and briefing selectors

**Files:**
- Create: `src/lib/risk/rules.ts`
- Create: `src/features/briefing/selectors.ts`
- Test: `src/lib/risk/rules.test.ts`
- Test: `src/features/briefing/selectors.test.ts`

- [ ] **Step 1: Write failing tests**

`src/lib/risk/rules.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { detectRisks } from "./rules";

const movements = normalizeRows({ rows: SAMPLE_RAW_ROWS, sourceSpreadsheetId: "source-1", sourceTabId: "tab-1", sourceTabTitle: "30 Jun", normalizedOpsDate: "2026-06-30", previousHashes: new Map() }).movements;

describe("detectRisks", () => {
  it("flags missing guide, missing transport, important remarks, and time anomaly", () => {
    const risks = detectRisks(movements);
    expect(risks.some((risk) => risk.ruleId === "MISSING_GUIDE")).toBe(true);
    expect(risks.some((risk) => risk.ruleId === "MISSING_TRANSPORT")).toBe(true);
    expect(risks.some((risk) => risk.ruleId === "IMPORTANT_REMARK")).toBe(true);
    expect(risks.some((risk) => risk.ruleId === "TIME_ANOMALY")).toBe(true);
  });
});
```

`src/features/briefing/selectors.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { detectRisks } from "@/lib/risk/rules";
import { buildBriefingSummary } from "./selectors";

const movements = normalizeRows({ rows: SAMPLE_RAW_ROWS, sourceSpreadsheetId: "source-1", sourceTabId: "tab-1", sourceTabTitle: "30 Jun", normalizedOpsDate: "2026-06-30", previousHashes: new Map() }).movements;

describe("buildBriefingSummary", () => {
  it("summarizes readiness counts", () => {
    const summary = buildBriefingSummary({ movements, risks: detectRisks(movements), lastSyncAt: "2026-06-30T08:00:00.000Z" });
    expect(summary.totalMovements).toBe(3);
    expect(summary.unresolvedRisks).toBeGreaterThan(0);
    expect(summary.lastSyncAt).toBe("2026-06-30T08:00:00.000Z");
  });
});
```

Run:

```bash
npm test -- src/lib/risk/rules.test.ts src/features/briefing/selectors.test.ts
```

Expected: FAIL because modules are missing.

- [ ] **Step 2: Implement risk rules and selectors**

`src/lib/risk/rules.ts`:

```ts
import type { MovementRiskFlag, TourMovement } from "@/lib/domain/types";

const importantWords = ["vip", "welcome kit", "baby seat", "questionnaire", "brt", "luggage", "honeymoon"];

export function detectRisks(movements: TourMovement[]): MovementRiskFlag[] {
  return movements.flatMap((movement) => {
    const risks: MovementRiskFlag[] = [];
    const add = (ruleId: string, label: string, explanation: string, affectedField: MovementRiskFlag["affectedField"], severity: MovementRiskFlag["severity"] = "medium", evidence?: string) => risks.push({ id: `${movement.id}:${ruleId}`, movementId: movement.id, ruleId, severity, label, affectedField, explanation, evidence });
    if (!movement.guideName.trim()) add("MISSING_GUIDE", "Missing guide", "Guide is empty for this movement.", "guideName", "high");
    if (!movement.pickupTime.trim()) add("PICKUP_TIME_MISSING", "Missing pickup time", "Pickup time is empty.", "pickupTime", "high");
    if (!movement.pickupLocation.trim() || !movement.dropoffLocation.trim()) add("MISSING_LOCATION", "Missing location", "Pickup or drop-off location is empty.", "pickupLocation", "high");
    if (!movement.transportVendor.trim() || !movement.driverOrVehicle.trim()) add("MISSING_TRANSPORT", "Missing transport", "Vendor or driver/vehicle is empty.", "transportVendor", "medium");
    if (movement.standbyTime && movement.pickupTime && movement.standbyTime > movement.pickupTime) add("TIME_ANOMALY", "Standby after pickup", "Standby time is later than pickup time.", "standbyTime", "medium", `${movement.standbyTime} > ${movement.pickupTime}`);
    const remark = movement.remark.toLowerCase();
    const matched = importantWords.find((word) => remark.includes(word));
    if (matched) add("IMPORTANT_REMARK", "Important remark", "Remark contains an operational keyword.", "remark", "medium", matched);
    if (movement.changedSinceLastSync) add("CHANGED_ROW", "Changed row", "Source row hash changed since the previous sync.", "row", "medium");
    if (movement.parserWarnings.length > 0) add("PARSER_WARNING", "Parser warning", "This row came from a tab with parser warnings.", "parser", "high", movement.parserWarnings.join("; "));
    return risks;
  });
}
```

`src/features/briefing/selectors.ts`:

```ts
import type { MovementRiskFlag, TourMovement } from "@/lib/domain/types";

export function buildBriefingSummary(input: { movements: TourMovement[]; risks: MovementRiskFlag[]; lastSyncAt: string }) {
  return {
    totalMovements: input.movements.length,
    unresolvedRisks: input.risks.length,
    changedRows: input.movements.filter((movement) => movement.changedSinceLastSync).length,
    missingAssignments: input.risks.filter((risk) => ["MISSING_GUIDE", "MISSING_TRANSPORT"].includes(risk.ruleId)).length,
    nextMovements: [...input.movements].sort((a, b) => a.pickupTime.localeCompare(b.pickupTime)).slice(0, 4),
    highSeverityRisks: input.risks.filter((risk) => risk.severity === "high"),
    lastSyncAt: input.lastSyncAt,
  };
}
```

- [ ] **Step 3: Run tests**

Run:

```bash
npm test -- src/lib/risk/rules.test.ts src/features/briefing/selectors.test.ts
```

Expected: PASS.

- [ ] **Step 4: Commit risk and selectors**

```bash
git add src/lib/risk src/features/briefing/selectors.ts src/**/*.test.ts
git commit -m "feat: add advisory risk summaries"
```

---

### Task 4: Add local data repository and audit event model

**Files:**
- Create: `src/lib/audit/events.ts`
- Create: `src/lib/data/db.ts`
- Create: `src/lib/data/localRepository.ts`
- Test: `src/lib/audit/events.test.ts`

- [x] **Step 1: Write failing audit test**

`src/lib/audit/events.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createAuditEvent } from "./events";

describe("createAuditEvent", () => {
  it("creates structured local audit events", () => {
    const event = createAuditEvent("sync.completed", { normalizedRows: 3 });
    expect(event.type).toBe("sync.completed");
    expect(event.payload).toEqual({ normalizedRows: 3 });
    expect(event.id).toMatch(/^audit-/);
  });
});
```

Run:

```bash
npm test -- src/lib/audit/events.test.ts
```

Expected: FAIL because audit module is missing.

- [x] **Step 2: Implement audit and repository files**

`src/lib/audit/events.ts`:

```ts
export type AuditEventType = "sync.started" | "sync.completed" | "sync.failed" | "parser.warning" | "review.updated" | "writeback.previewed" | "writeback.completed" | "formatting.configured";
export type AuditEvent = { id: string; type: AuditEventType; createdAt: string; payload: Record<string, unknown> };

export function createAuditEvent(type: AuditEventType, payload: Record<string, unknown>): AuditEvent {
  return { id: `audit-${Date.now()}-${Math.random().toString(36).slice(2)}`, type, createdAt: new Date().toISOString(), payload };
}
```

`src/lib/data/db.ts`:

```ts
import Dexie, { type Table } from "dexie";
import type { AuditEvent } from "@/lib/audit/events";
import type { LocalReviewState, MovementRiskFlag, SyncRun, TourMovement } from "@/lib/domain/types";

export class TourOpsDatabase extends Dexie {
  movements!: Table<TourMovement, string>;
  risks!: Table<MovementRiskFlag, string>;
  reviews!: Table<LocalReviewState, string>;
  syncRuns!: Table<SyncRun, string>;
  auditEvents!: Table<AuditEvent, string>;

  constructor() {
    super("tour_ops_control_layer");
    this.version(1).stores({
      movements: "id, normalizedOpsDate, sourceTabId, changedSinceLastSync",
      risks: "id, movementId, ruleId, severity",
      reviews: "movementId, status, updatedAt",
      syncRuns: "id, sourceSpreadsheetId, startedAt, trustState",
      auditEvents: "id, type, createdAt",
    });
  }
}

export const db = new TourOpsDatabase();
```

`src/lib/data/localRepository.ts`:

```ts
import { db } from "./db";
import type { AuditEvent } from "@/lib/audit/events";
import type { LocalReviewState, MovementRiskFlag, SyncRun, TourMovement } from "@/lib/domain/types";

export const localRepository = {
  async replaceMovements(movements: TourMovement[], risks: MovementRiskFlag[]) {
    await db.transaction("rw", db.movements, db.risks, async () => {
      await db.movements.bulkPut(movements);
      await db.risks.bulkPut(risks);
    });
  },
  getMovementsByDate(date: string) {
    return db.movements.where("normalizedOpsDate").equals(date).toArray();
  },
  getRisks() {
    return db.risks.toArray();
  },
  saveReview(review: LocalReviewState) {
    return db.reviews.put(review);
  },
  saveSyncRun(syncRun: SyncRun) {
    return db.syncRuns.put(syncRun);
  },
  saveAuditEvent(event: AuditEvent) {
    return db.auditEvents.put(event);
  },
  clearLocalCache() {
    return db.transaction("rw", db.movements, db.risks, db.reviews, db.syncRuns, db.auditEvents, async () => {
      await Promise.all([db.movements.clear(), db.risks.clear(), db.reviews.clear(), db.syncRuns.clear(), db.auditEvents.clear()]);
    });
  },
};
```

- [x] **Step 3: Run audit test and typecheck**

Run:

```bash
npm test -- src/lib/audit/events.test.ts
npm run typecheck
```

Expected: PASS.

- [x] **Step 4: Commit local repository**

```bash
git add src/lib/audit src/lib/data
git commit -m "feat: add local ops repository"
```

---

### Task 5: Build shared UI primitives and app shell

**Files:**
- Create: `src/components/ui/Badge.tsx`
- Create: `src/components/ui/Button.tsx`
- Create: `src/components/ui/Card.tsx`
- Create: `src/components/ui/Drawer.tsx`
- Create: `src/components/ui/Tabs.tsx`
- Create: `src/features/app/navigation.ts`
- Create: `src/features/app/AppShell.tsx`
- Modify: `src/app/page.tsx`
- Test: `src/features/app/AppShell.test.tsx`

- [x] **Step 1: Write failing app shell test**

`src/features/app/AppShell.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppShell } from "./AppShell";

describe("AppShell", () => {
  it("renders briefing-first navigation", () => {
    render(<AppShell />);
    expect(screen.getByRole("button", { name: "Briefing" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Movements" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sync Log" })).toBeInTheDocument();
  });
});
```

Run:

```bash
npm test -- src/features/app/AppShell.test.tsx
```

Expected: FAIL because shell is missing.

- [x] **Step 2: Implement UI primitives and shell**

Use these component interfaces:

```tsx
// src/components/ui/Card.tsx
import { clsx } from "clsx";
export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={clsx("rounded-[2rem] bg-white/45 p-2 shadow-briefing ring-1 ring-espresso/10", className)}><div className="rounded-[1.55rem] bg-[#fffaf1] p-5 shadow-insetHighlight">{children}</div></section>;
}
```

```tsx
// src/components/ui/Button.tsx
import { clsx } from "clsx";
export function Button({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={clsx("rounded-full bg-espresso px-5 py-3 text-sm font-medium text-parchment transition duration-500 ease-mass hover:-translate-y-0.5 active:scale-[0.98]", className)} {...props}>{children}</button>;
}
```

```tsx
// src/components/ui/Badge.tsx
import { clsx } from "clsx";
export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "amber" | "rust" | "sage" }) {
  const tones = { neutral: "bg-espresso/10 text-espresso", amber: "bg-amber/15 text-[#6f4c16]", rust: "bg-rust/15 text-[#7c2f1d]", sage: "bg-sage/15 text-[#324431]" };
  return <span className={clsx("rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]", tones[tone])}>{children}</span>;
}
```

`src/features/app/navigation.ts`:

```ts
export const NAV_ITEMS = ["Briefing", "Movements", "Timeline", "Risks", "People & Transport", "Sync Log", "Settings"] as const;
export type NavItem = (typeof NAV_ITEMS)[number];
```

`src/features/app/AppShell.tsx`:

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { NAV_ITEMS, type NavItem } from "./navigation";

export function AppShell() {
  const [active, setActive] = useState<NavItem>("Briefing");
  return (
    <main className="min-h-dvh overflow-x-hidden bg-parchment px-6 py-8 text-espresso md:px-10">
      <div className="mx-auto max-w-7xl">
        <nav className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-full bg-white/45 p-2 shadow-briefing ring-1 ring-espresso/10">
          <div className="rounded-full bg-espresso px-5 py-3 text-sm font-semibold text-parchment">Tour Ops Control</div>
          <div className="flex flex-wrap gap-2">
            {NAV_ITEMS.map((item) => <button key={item} onClick={() => setActive(item)} className={active === item ? "rounded-full bg-espresso px-4 py-2 text-sm text-parchment" : "rounded-full px-4 py-2 text-sm text-espresso/70 hover:bg-espresso/10"}>{item}</button>)}
          </div>
          <Button>Sync mock data</Button>
        </nav>
        <section aria-label={active} className="transition duration-500 ease-mass">
          <h1 className="max-w-5xl text-6xl font-semibold tracking-[-0.06em] md:text-8xl">{active}</h1>
          <p className="mt-4 max-w-2xl text-lg text-espresso/65">Daily tour operations briefing cockpit for risk review, timeline awareness, and controlled sheet status.</p>
        </section>
      </div>
    </main>
  );
}
```

`src/app/page.tsx`:

```tsx
import { AppShell } from "@/features/app/AppShell";
export default function HomePage() { return <AppShell />; }
```

- [x] **Step 3: Run shell tests**

Run:

```bash
npm test -- src/features/app/AppShell.test.tsx
npm run typecheck
```

Expected: PASS.

- [x] **Step 4: Commit shell**

```bash
git add src/components src/features/app src/app/page.tsx
git commit -m "feat: add editorial briefing shell"
```

---

### Task 6: Build Briefing, Movements, Timeline, Risks, and People views from mock data

**Files:**
- Create: `src/features/briefing/BriefingWorkspace.tsx`
- Create: `src/features/movements/MovementsWorkspace.tsx`
- Create: `src/features/movements/MovementDetailDrawer.tsx`
- Create: `src/features/timeline/TimelineWorkspace.tsx`
- Create: `src/features/risks/RisksWorkspace.tsx`
- Create: `src/features/people-transport/PeopleTransportWorkspace.tsx`
- Modify: `src/features/app/AppShell.tsx`
- Test: `src/features/briefing/BriefingWorkspace.test.tsx`

- [x] **Step 1: Write failing briefing render test**

`src/features/briefing/BriefingWorkspace.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { detectRisks } from "@/lib/risk/rules";
import { BriefingWorkspace } from "./BriefingWorkspace";

const movements = normalizeRows({ rows: SAMPLE_RAW_ROWS, sourceSpreadsheetId: "source-1", sourceTabId: "tab-1", sourceTabTitle: "30 Jun", normalizedOpsDate: "2026-06-30", previousHashes: new Map() }).movements;

describe("BriefingWorkspace", () => {
  it("shows readiness summary and attention count", () => {
    render(<BriefingWorkspace movements={movements} risks={detectRisks(movements)} />);
    expect(screen.getByText("Readiness Summary")).toBeInTheDocument();
    expect(screen.getByText("3 movements")).toBeInTheDocument();
  });
});
```

Run:

```bash
npm test -- src/features/briefing/BriefingWorkspace.test.tsx
```

Expected: FAIL because workspace is missing.

- [x] **Step 2: Implement workspace components**

`src/features/briefing/BriefingWorkspace.tsx`:

```tsx
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { MovementRiskFlag, TourMovement } from "@/lib/domain/types";
import { buildBriefingSummary } from "./selectors";

export function BriefingWorkspace({ movements, risks }: { movements: TourMovement[]; risks: MovementRiskFlag[] }) {
  const summary = buildBriefingSummary({ movements, risks, lastSyncAt: "Local mock sync" });
  return <div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]"><Card><Badge tone="sage">Daily readiness</Badge><h2 className="mt-5 text-5xl font-semibold tracking-[-0.06em]">Readiness Summary</h2><p className="mt-4 text-xl">{summary.totalMovements} movements</p><p className="text-espresso/60">{summary.unresolvedRisks} advisory risks · {summary.changedRows} changed rows</p></Card><Card><Badge tone="amber">Today&apos;s attention</Badge><div className="mt-5 space-y-3">{summary.highSeverityRisks.slice(0, 4).map((risk) => <div key={risk.id} className="rounded-2xl bg-rust/10 p-3"><strong>{risk.label}</strong><p className="text-sm text-espresso/65">{risk.explanation}</p></div>)}</div></Card></div>;
}
```

Use the same prop pattern for other workspaces:

```tsx
// src/features/risks/RisksWorkspace.tsx
import { Card } from "@/components/ui/Card";
import type { MovementRiskFlag, TourMovement } from "@/lib/domain/types";
export function RisksWorkspace({ risks }: { movements: TourMovement[]; risks: MovementRiskFlag[] }) { return <Card><h2 className="text-4xl font-semibold tracking-[-0.05em]">Risk Board</h2><div className="mt-5 grid gap-3">{risks.map((risk) => <article key={risk.id} className="rounded-2xl bg-white/60 p-4"><strong>{risk.label}</strong><p className="text-sm text-espresso/65">{risk.explanation}</p></article>)}</div></Card>; }
```

```tsx
// src/features/timeline/TimelineWorkspace.tsx
import { Card } from "@/components/ui/Card";
import type { TourMovement } from "@/lib/domain/types";
export function TimelineWorkspace({ movements }: { movements: TourMovement[] }) { const sorted = [...movements].sort((a, b) => a.pickupTime.localeCompare(b.pickupTime)); return <Card><h2 className="text-4xl font-semibold tracking-[-0.05em]">Timeline</h2><div className="mt-5 space-y-3">{sorted.map((movement) => <div key={movement.id} className="grid grid-cols-[80px_1fr] rounded-2xl bg-white/60 p-4"><span>{movement.pickupTime || "No time"}</span><span>{movement.guestName} · {movement.program}</span></div>)}</div></Card>; }
```

```tsx
// src/features/movements/MovementsWorkspace.tsx
import { Card } from "@/components/ui/Card";
import type { MovementRiskFlag, TourMovement } from "@/lib/domain/types";
export function MovementsWorkspace({ movements }: { movements: TourMovement[]; risks: MovementRiskFlag[] }) { return <Card><h2 className="text-4xl font-semibold tracking-[-0.05em]">Movements</h2><div className="mt-5 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th>Time</th><th>Guest</th><th>Program</th><th>Guide</th><th>Transport</th></tr></thead><tbody>{movements.map((movement) => <tr key={movement.id} className="border-t border-espresso/10"><td>{movement.pickupTime}</td><td>{movement.guestName}</td><td>{movement.program}</td><td>{movement.guideName || "Unassigned"}</td><td>{movement.transportVendor || "Missing"}</td></tr>)}</tbody></table></div></Card>; }
```

```tsx
// src/features/people-transport/PeopleTransportWorkspace.tsx
import { Card } from "@/components/ui/Card";
import type { TourMovement } from "@/lib/domain/types";
export function PeopleTransportWorkspace({ movements }: { movements: TourMovement[] }) { const guides = Map.groupBy(movements, (movement) => movement.guideName || "Unassigned"); return <Card><h2 className="text-4xl font-semibold tracking-[-0.05em]">People & Transport</h2><div className="mt-5 grid gap-3">{Array.from(guides.entries()).map(([guide, rows]) => <section key={guide} className="rounded-2xl bg-white/60 p-4"><strong>{guide}</strong><p className="text-sm text-espresso/65">{rows.length} movements</p></section>)}</div></Card>; }
```

`src/features/movements/MovementDetailDrawer.tsx`:

```tsx
import type { TourMovement } from "@/lib/domain/types";
export function MovementDetailDrawer({ movement }: { movement: TourMovement | null }) { if (!movement) return null; return <aside className="fixed right-4 top-4 max-w-md rounded-[2rem] bg-[#fffaf1] p-6 shadow-briefing"><h2 className="text-2xl font-semibold">{movement.guestName}</h2><p>{movement.program}</p><p className="text-sm text-espresso/60">{movement.sourceRowKey}</p></aside>; }
```

Modify `AppShell.tsx` to create mock movements and render the active workspace:

```tsx
import { SAMPLE_RAW_ROWS } from "@/lib/fixtures/sampleRows";
import { normalizeRows } from "@/lib/parser/normalize";
import { detectRisks } from "@/lib/risk/rules";
```

Inside `AppShell`:

```tsx
const movements = normalizeRows({ rows: SAMPLE_RAW_ROWS, sourceSpreadsheetId: "source-1", sourceTabId: "tab-1", sourceTabTitle: "30 Jun", normalizedOpsDate: "2026-06-30", previousHashes: new Map() }).movements;
const risks = detectRisks(movements);
```

Render matching workspace for each nav item.

- [x] **Step 3: Run workspace tests and typecheck**

Run:

```bash
npm test -- src/features/briefing/BriefingWorkspace.test.tsx
npm run typecheck
```

Expected: PASS.

- [x] **Step 4: Commit workspaces**

```bash
git add src/features src/components src/app src/lib
git commit -m "feat: add briefing workspaces"
```

---

### Task 7: Add local review state, Sync Log, Settings, and write-back preview

**Files:**
- Create: `src/lib/writeback/preview.ts`
- Create: `src/lib/writeback/conditionalFormatting.ts`
- Create: `src/features/sync/SyncLogWorkspace.tsx`
- Create: `src/features/settings/SettingsWorkspace.tsx`
- Create: `src/features/sync/SourceSetup.tsx`
- Test: `src/lib/writeback/preview.test.ts`
- Test: `src/lib/writeback/conditionalFormatting.test.ts`

- [ ] **Step 1: Write failing write-back tests**

`src/lib/writeback/preview.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createWriteBackPreview } from "./preview";

describe("createWriteBackPreview", () => {
  it("creates app-control column updates only", () => {
    const preview = createWriteBackPreview({ tabTitle: "30 Jun", rowNumber: 5, reviewedBy: "Surya", movementId: "row-1", status: "WATCH", flag: "Missing guide", note: "Call ops" });
    expect(preview.updates.map((update) => update.column)).toEqual(["App Row ID", "App Status", "App Flag", "App Note", "Last App Sync", "Reviewed By"]);
    expect(preview.blocked).toBe(false);
  });
});
```

`src/lib/writeback/conditionalFormatting.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createStatusFormattingRules } from "./conditionalFormatting";

describe("createStatusFormattingRules", () => {
  it("creates status to color mappings", () => {
    const rules = createStatusFormattingRules("A2:Z500", "App Status");
    expect(rules).toContainEqual({ status: "ISSUE", range: "A2:Z500", statusColumn: "App Status", color: "#F2B8A8" });
  });
});
```

Run:

```bash
npm test -- src/lib/writeback/preview.test.ts src/lib/writeback/conditionalFormatting.test.ts
```

Expected: FAIL because modules are missing.

- [ ] **Step 2: Implement write-back logic and settings screens**

`src/lib/writeback/preview.ts`:

```ts
import type { ReviewStatus } from "@/lib/domain/types";

export type WriteBackUpdate = { tabTitle: string; rowNumber: number; column: string; value: string };
export type WriteBackPreview = { movementId: string; blocked: boolean; warnings: string[]; updates: WriteBackUpdate[] };

export function createWriteBackPreview(input: { tabTitle: string; rowNumber: number; movementId: string; status: ReviewStatus; flag: string; note: string; reviewedBy: string }): WriteBackPreview {
  const lastSync = new Date().toISOString();
  const values = { "App Row ID": input.movementId, "App Status": input.status, "App Flag": input.flag, "App Note": input.note, "Last App Sync": lastSync, "Reviewed By": input.reviewedBy };
  return { movementId: input.movementId, blocked: false, warnings: [], updates: Object.entries(values).map(([column, value]) => ({ tabTitle: input.tabTitle, rowNumber: input.rowNumber, column, value })) };
}
```

`src/lib/writeback/conditionalFormatting.ts`:

```ts
import type { ReviewStatus } from "@/lib/domain/types";
export type StatusFormattingRule = { status: ReviewStatus; range: string; statusColumn: string; color: string };
export function createStatusFormattingRules(range: string, statusColumn: string): StatusFormattingRule[] {
  return [
    { status: "ISSUE", range, statusColumn, color: "#F2B8A8" },
    { status: "WATCH", range, statusColumn, color: "#F3DFAD" },
    { status: "CHECKED", range, statusColumn, color: "#DCEBCF" },
    { status: "DONE", range, statusColumn, color: "#C9D8E8" },
    { status: "NEW", range, statusColumn, color: "#EFE6D8" },
  ];
}
```

`src/features/sync/SyncLogWorkspace.tsx`:

```tsx
import { Card } from "@/components/ui/Card";
export function SyncLogWorkspace() { return <Card><h2 className="text-4xl font-semibold tracking-[-0.05em]">Sync Log</h2><p className="mt-4 text-espresso/65">Local mock sync completed. Parser warnings and write-back previews will appear here.</p></Card>; }
```

`src/features/settings/SettingsWorkspace.tsx`:

```tsx
import { Card } from "@/components/ui/Card";
export function SettingsWorkspace() { return <Card><h2 className="text-4xl font-semibold tracking-[-0.05em]">Settings</h2><div className="mt-4 grid gap-3 text-sm text-espresso/70"><p>Source mode: Local/mock import</p><p>Write-back: Disabled by default</p><p>Core ops fields: Read-only in MVP</p></div></Card>; }
```

`src/features/sync/SourceSetup.tsx`:

```tsx
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
export function SourceSetup() { return <Card><h2 className="text-4xl font-semibold tracking-[-0.05em]">Connect a source</h2><p className="mt-4 text-espresso/65">Start with local mock data, then connect Google Sheets API or Apps Script bridge.</p><Button className="mt-6">Use mock data</Button></Card>; }
```

- [ ] **Step 3: Wire Sync Log and Settings into AppShell**

In `AppShell.tsx`, import and render `SyncLogWorkspace` and `SettingsWorkspace` for matching tabs. Keep `SourceSetup` available for the empty-source state used in the next iteration.

- [ ] **Step 4: Run tests and typecheck**

Run:

```bash
npm test -- src/lib/writeback/preview.test.ts src/lib/writeback/conditionalFormatting.test.ts
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit write-back preview and settings**

```bash
git add src/lib/writeback src/features/sync src/features/settings src/features/app
git commit -m "feat: add safe write-back preview"
```

---

### Task 8: Add disabled-by-default Google Sheets API boundaries

**Files:**
- Create: `src/lib/sheets/googleSheetsClient.ts`
- Create: `src/app/api/sheets/read/route.ts`
- Create: `src/app/api/sheets/write-preview/route.ts`
- Test: `src/lib/sheets/googleSheetsClient.test.ts`

- [ ] **Step 1: Write failing boundary test**

`src/lib/sheets/googleSheetsClient.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { assertSheetsConfigured } from "./googleSheetsClient";

describe("assertSheetsConfigured", () => {
  it("returns disabled state without credentials", () => {
    expect(assertSheetsConfigured({ clientEmail: "", privateKey: "" })).toEqual({ configured: false, reason: "Google Sheets credentials are not configured." });
  });
});
```

Run:

```bash
npm test -- src/lib/sheets/googleSheetsClient.test.ts
```

Expected: FAIL because module is missing.

- [ ] **Step 2: Implement disabled-safe Sheets boundary**

`src/lib/sheets/googleSheetsClient.ts`:

```ts
export type SheetsConfig = { clientEmail?: string; privateKey?: string };
export type SheetsConfigured = { configured: true } | { configured: false; reason: string };

export function assertSheetsConfigured(config: SheetsConfig): SheetsConfigured {
  if (!config.clientEmail || !config.privateKey) return { configured: false, reason: "Google Sheets credentials are not configured." };
  return { configured: true };
}
```

`src/app/api/sheets/read/route.ts`:

```ts
import { NextResponse } from "next/server";
import { assertSheetsConfigured } from "@/lib/sheets/googleSheetsClient";

export async function POST() {
  const state = assertSheetsConfigured({ clientEmail: process.env.GOOGLE_SHEETS_CLIENT_EMAIL, privateKey: process.env.GOOGLE_SHEETS_PRIVATE_KEY });
  if (!state.configured) return NextResponse.json({ ok: false, reason: state.reason }, { status: 503 });
  return NextResponse.json({ ok: false, reason: "Google Sheets read execution requires a dedicated test Sheet and OAuth/service-account setup." }, { status: 501 });
}
```

`src/app/api/sheets/write-preview/route.ts`:

```ts
import { NextResponse } from "next/server";
import { createWriteBackPreview } from "@/lib/writeback/preview";

export async function POST(request: Request) {
  const body = await request.json();
  const preview = createWriteBackPreview({ tabTitle: String(body.tabTitle), rowNumber: Number(body.rowNumber), movementId: String(body.movementId), status: body.status, flag: String(body.flag ?? ""), note: String(body.note ?? ""), reviewedBy: String(body.reviewedBy ?? "Local User") });
  return NextResponse.json({ ok: true, preview });
}
```

- [ ] **Step 3: Run boundary tests**

Run:

```bash
npm test -- src/lib/sheets/googleSheetsClient.test.ts
npm run typecheck
```

Expected: PASS.

- [ ] **Step 4: Commit integration boundaries**

```bash
git add src/lib/sheets src/app/api
git commit -m "feat: add sheets integration boundaries"
```

---

### Task 9: Final validation and acceptance pass

**Files:**
- Modify only files needed to fix validation failures caused by earlier tasks.

- [ ] **Step 1: Run full automated validation**

Run:

```bash
npm test
npm run typecheck
npm run build
```

Expected: all tests pass, typecheck passes, production build succeeds.

- [ ] **Step 2: Run manual app check**

Run:

```bash
npm run dev
```

Open the local Next.js URL and verify:

- Briefing opens by default.
- Navigation includes `Briefing`, `Movements`, `Timeline`, `Risks`, `People & Transport`, `Sync Log`, and `Settings`.
- Briefing shows total movement count and advisory risk count.
- Movements table shows mock rows.
- Timeline sorts by pickup time.
- Risks view explains each risk.
- People & Transport groups unassigned and assigned guides.
- Settings states write-back is disabled by default and core ops fields are read-only.

Stop the dev server after the check.

- [ ] **Step 3: Commit final validation fixes**

```bash
git status --short
git add src package.json package-lock.json next.config.mjs tsconfig.json postcss.config.mjs tailwind.config.ts vitest.config.ts
git commit -m "chore: validate tour ops mvp"
```

Expected: final working-tree changes are committed.

## Self-Review Notes

Spec coverage:

- Product shell and briefing-first navigation: Task 5 and Task 6.
- Parser aliases, confidence, normalization, row hash: Task 2.
- Advisory risk engine: Task 3.
- Local storage and audit boundaries: Task 4.
- Main workspaces: Task 6 and Task 7.
- Write-back preview and conditional formatting generation: Task 7.
- Google Sheets integration boundary: Task 8.
- Validation: Task 9.

Known implementation sequencing:

- The first working app uses local mock data.
- Real Sheets execution remains disabled until credentials and a dedicated test Sheet are configured.
- Core ops-field correction write-back is intentionally absent from MVP code paths.
