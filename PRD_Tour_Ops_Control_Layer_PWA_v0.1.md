# PRD: Tour Ops Control Layer PWA

**Version:** 0.1  
**Date:** 30 June 2026  
**Status:** Draft / Review  
**Owner:** Surya / Internal Personal Ops Tool  
**Prepared by:** AI-assisted  
**Product Category:** Internal operational dashboard, PWA, data-control layer  
**Target Market:** Personal/internal use for tour operation coordination  
**Primary Source Asset:** BP TO - DAILY OPS BLAST Google Sheet / Excel export  
**Recommended Stack:** Next.js PWA, Google Sheets API or Apps Script bridge, IndexedDB local cache, optional SQLite/Tauri for desktop-local version  

---

## 1. Executive Summary

Tour Ops Control Layer PWA is a lightweight operational cockpit that reads daily tour-operation movement data from an existing Google Sheet, normalizes the inconsistent sheet structure, stores a local cache, and displays the data in a safer control interface for daily coordination.

The product does not replace the office Google Sheet in the MVP. The Google Sheet remains the operational source of truth used by the office team. The PWA acts as a personal/private control layer that helps the user detect risk, review movements, mark local status, and optionally write a controlled status/flag back to the Google Sheet.

The product is not merely a “better table UI.” It is positioned as a **risk-control cockpit** for tour operation dispatch: pickup timeline, guide/vendor/driver assignments, remarks, missing fields, timing conflicts, and status-based visual signals.

Primary pain points:

1. Daily tour-operation data is spread across date-based tabs with inconsistent column structures.
2. Critical service details such as pickup time, standby time, guide, phone, vendor, driver, and remarks can be missed during manual review.
3. Existing Google Sheet formatting is visually useful but not enough to enforce workflow discipline, auditability, or conflict detection.
4. Directly replacing the office sheet is politically and operationally risky because the sheet is already part of the team’s working habit.
5. Changing row colors manually can create ambiguous meaning unless color is tied to an explicit status rule.

MVP strategy:

- Keep Google Sheet as the source of truth.
- Build a read-first PWA that syncs and normalizes data locally.
- Detect risk automatically without changing the source sheet in the first safe version.
- Add controlled write-back only through dedicated columns such as `App Status`, `App Flag`, `App Note`, and `Last App Sync`.
- Use conditional formatting in Google Sheet to color rows based on status, not arbitrary direct coloring.

---

## 2. Background & Context

### 2.1 Context

The current office workflow uses a Google Sheet-style daily operations blast document. Each date has its own tab, and each row represents a tour movement or service task. Examples of observed data fields include:

- `F.ID`
- `S.Ops`
- `Agent`
- `Name`
- `Pax`
- `Program`
- `Arr By`
- `PU.Loc`
- `DO.Loc`
- `Guide`
- `G.Phone`
- `T.Vendor`
- `Driver`
- `PU.Time`
- `Std-B`
- `Remark`
- `STANDBY LOC`

The sheet is valuable because it already matches the real-world mental model of Tour Ops: daily dispatch, pickup coordination, guide assignment, vehicle/vendor assignment, and special remarks.

However, the sheet is weak as a control system because structure varies between tabs, some headers shift, and the sheet does not inherently provide workflow status, risk flags, audit logs, or change awareness.

### 2.2 Current Workflow / Existing Alternative

Users currently solve the problem through:

- Google Sheet tabs per service date.
- Manual filtering/searching inside the sheet.
- Manual color coding.
- WhatsApp coordination and/or blast messages.
- Human memory and manual cross-checking.

Limitations of current alternatives:

- Manual color has no enforced meaning unless tied to a status column.
- Google Sheet is flexible but easy to break when columns shift.
- Date-based tabs are convenient for humans but harder for software parsing.
- Changes can be missed if there is no row hash, sync comparison, or change log.
- The team can accidentally overwrite, duplicate, or misread rows.
- WhatsApp blast preview can be wrong if it reads from shifted columns.

---

## 3. Problem Statement

### 3.1 User Problem

The user needs to monitor tour operation movements from an existing office Google Sheet without replacing the team’s current workflow.

The user experiences:

- Difficulty seeing operational risk quickly from a dense spreadsheet.
- Fear that manual status/coloring creates hidden risks.
- Need to review guide/vendor/driver allocation faster.
- Need to know which row has changed since the last review.
- Need to control visual status in Google Sheet without manually coloring row-by-row.

### 3.2 Business / Operator Problem

Tour Ops coordination requires many moving parts to align correctly:

- time;
- pickup/drop-off location;
- guide;
- guide phone;
- transport vendor;
- driver or vehicle;
- pax count;
- program details;
- special service remarks.

Operators experience:

- Risk of guide or driver double assignment.
- Risk of pickup/standby timing mismatch.
- Risk of missing important service notes such as BRT, questionnaire, welcome kit, baby seat, luggage van, ESG, or VIP handling.
- Risk of sending incomplete/incorrect information to field staff.
- Risk of silently relying on inconsistent row formatting.

### 3.3 Data / System Problem

System/data issues observed from the sheet structure:

- Daily tabs do not always have identical headers.
- Some tabs include `Adult` and `Child`, while others only include `Pax`.
- Some tabs have shifted guide phone/vendor/driver columns.
- Header casing varies, e.g. `STANDBY LOC`, `standby loc`, and `Standby Loc`.
- Some exported consolidated sheets show formula errors such as `#NAME?`, indicating potential incompatibility between Google Sheets formulas and Excel processing.
- No stable unique `Service ID` exists per movement row.
- Row number alone is not safe because rows can be inserted, deleted, or sorted.

---

## 4. Product Goals

### 4.1 MVP Goals

The MVP must be able to:

1. Connect to a configured Google Sheet source.
2. Read selected date tabs and normalize rows into a consistent movement model.
3. Cache synced data locally using IndexedDB or equivalent browser-local storage.
4. Display daily movements in a dashboard optimized for Tour Ops review.
5. Detect high-priority risk flags from the normalized data.
6. Allow the user to mark local status such as `checked`, `watch`, `issue`, and `done`.
7. Optionally write controlled status fields back to Google Sheet when write-back is enabled.
8. Avoid changing core source columns unless explicitly configured.

### 4.2 Business Goals

- Reduce manual review time for daily Tour Ops coordination.
- Reduce missed pickup, guide, driver, vendor, and remark risks.
- Preserve the office team’s existing Google Sheet workflow.
- Create a lightweight prototype that can later evolve into a shared internal tool.

### 4.3 User Goals

- Open one app and see today’s movements clearly.
- Know which rows need attention before operational briefing or WhatsApp coordination.
- See guide/vendor/driver assignments grouped logically.
- Mark status locally without damaging the office sheet.
- Push safe visual status back to Google Sheet only when needed.

### 4.4 Non-goals

The MVP will not handle:

- Replacing Google Sheet as the official source of truth.
- Full multi-user workflow approval.
- Automated WhatsApp sending.
- Payment, booking, invoicing, or accounting.
- Guide mobile app.
- Vendor portal.
- Full CRM or itinerary management.
- Real-time GPS tracking.
- Automatic editing of core operational fields such as pickup time, guide, vendor, or driver.

Rationale:

The first version must minimize operational disruption. The product should work as a safe overlay before attempting to own the workflow.

---

## 5. Target Users and Personas

| Persona | Description | Primary Need | Main Pain | Success Outcome |
|---|---|---|---|---|
| Personal Ops Reviewer | User who wants to monitor office tour ops data personally | Fast risk visibility | Spreadsheet is dense and fragile | Can detect issues before coordination |
| Tour Operations Staff | Staff who checks daily movements | Clear daily dispatch status | Manual checking takes time | Can see color/status cues in Sheet |
| Ops Supervisor | Person responsible for ensuring daily service readiness | Assurance and exception view | Hard to know what is unresolved | Can review only flagged rows |
| Future Admin | Internal app admin if product becomes shared | Manage sync, rules, and permissions | Need governance | Can configure sources and status rules |

---

## 6. Value Proposition

### For Personal Ops Reviewer

> Turn a dense daily blast sheet into a controlled dashboard that highlights the rows most likely to cause operational trouble.

### For Tour Operations Staff

> Keep working from Google Sheet, while receiving clearer status colors and issue indicators generated from explicit rules.

### For Ops Supervisor

> Review operational exceptions instead of scanning every row manually.

### For the Platform / Business

> Preserve the existing Google Sheet workflow while adding structured risk detection, sync history, and future migration path toward a proper internal operations system.

---

## 7. Scope and Prioritization

### 7.1 MVP Scope

| Module | Priority | Description | Included in MVP? |
|---|---:|---|---:|
| Google Sheet Source Setup | P0 | Configure spreadsheet ID, tab inclusion rules, and auth method | Yes |
| Sheet Data Reader | P0 | Read values from selected date tabs | Yes |
| Data Normalizer | P0 | Map inconsistent headers into standard movement fields | Yes |
| Local Cache | P0 | Store normalized movement data locally | Yes |
| Daily Ops Dashboard | P0 | Display movements by date, time, program, pax, guide, vendor, and driver | Yes |
| Risk Detection Engine | P0 | Flag missing data, timing issues, overlap risk, and important remarks | Yes |
| Local Status & Notes | P0 | Allow user to mark status and write private notes locally | Yes |
| Change Detection | P0 | Detect changed rows between syncs using row hash | Yes |
| Controlled Sheet Write-back | P1 | Write `App Status`, `App Flag`, and `Last App Sync` back to Sheet | Optional |
| Conditional Formatting Setup | P1 | Apply or document Google Sheet rules for row coloring | Optional |
| Direct Row Coloring | P2 | Directly format row color via Sheets API when needed | No, fallback only |
| WhatsApp Blast Preview | P1 | Generate copy-ready message preview without auto-send | Optional |
| Multi-user Auth & Shared Server DB | P2 | Support multiple office users and centralized DB | No |

### 7.2 Priority Definitions

| Priority | Meaning |
|---|---|
| P0 | Required for first safe MVP to deliver core value |
| P1 | Important after first validation, especially controlled write-back |
| P2 | Future enhancement or scale feature |
| Out of Scope | Explicitly excluded from this PRD/MVP |

### 7.3 Scope Boundaries

Included:

- Read source data from Google Sheet.
- Normalize rows into a stable local model.
- Display operational dashboard.
- Detect risks.
- Store local review state.
- Controlled write-back to status columns only.

Excluded:

- Automatically changing guide/vendor/driver assignments.
- Automatically sending messages to WhatsApp.
- Editing booking source data.
- Replacing office process.
- Full enterprise permission model in MVP.

---

## 8. Business Model / Monetization / Cost Model

This is an internal/personal efficiency product. No external monetization is required in MVP.

### 8.1 Cost Principles

- Prefer free or low-cost infrastructure.
- Avoid mandatory paid database for MVP.
- Use browser-local storage for personal version.
- Use Google-native APIs because the source data already lives in Google Sheet.

### 8.2 Cost Constraints

| Area | Preferred Cost Approach |
|---|---|
| Hosting | Vercel free tier / local dev / static deployment |
| Database | IndexedDB for PWA; optional SQLite for local desktop build |
| Backend | Optional serverless route or Apps Script bridge |
| Auth | Google OAuth; preferably user-owned access |
| Storage | None required for MVP |
| Analytics | Local-only or simple event log |

---

## 9. Core User Journeys and Process Flows

### 9.1 Journey A — First Source Setup

```mermaid
sequenceDiagram
  actor User
  participant App as PWA
  participant Auth as Google OAuth / Apps Script
  participant Sheet as Google Sheet
  participant DB as Local Cache

  User->>App: Enter spreadsheet source configuration
  App->>Auth: Request read permission
  Auth->>Sheet: Validate access
  Sheet-->>App: Return spreadsheet metadata and tabs
  App->>DB: Save source configuration locally
  App-->>User: Show available date tabs
```

### 9.2 Journey B — Daily Sync and Review

```mermaid
sequenceDiagram
  actor User
  participant App as PWA
  participant Sheet as Google Sheet
  participant Parser as Normalizer
  participant DB as Local Cache
  participant Risk as Risk Engine

  User->>App: Click Sync Today
  App->>Sheet: Read selected date tab values
  Sheet-->>App: Return rows and cells
  App->>Parser: Normalize rows to TourMovement
  Parser->>DB: Upsert normalized movements
  DB->>Risk: Run risk rules
  Risk->>DB: Store risk flags
  App-->>User: Show daily ops dashboard
```

### 9.3 Journey C — Local Status Review

```mermaid
sequenceDiagram
  actor User
  participant App
  participant DB as Local Cache

  User->>App: Mark row as WATCH / ISSUE / DONE
  App->>DB: Save local status and note
  DB-->>App: Return updated review state
  App-->>User: Update UI color and filters
```

### 9.4 Journey D — Controlled Write-back to Google Sheet

```mermaid
sequenceDiagram
  actor User
  participant App
  participant DB as Local Cache
  participant Sheet as Google Sheet
  participant CF as Conditional Formatting

  User->>App: Enable write-back and confirm selected rows
  App->>DB: Read local status, flag, note, row mapping
  App->>Sheet: Update App Status / App Flag / Last App Sync cells
  Sheet->>CF: Apply row color based on status rule
  Sheet-->>App: Return update result
  App-->>User: Show write-back success or failure
```

---

## 10. Operational Model

### 10.1 Operator Roles

| Role | Responsibility | Access Level | Risk |
|---|---|---|---|
| Personal User | Configure source, sync data, review risks, mark status | Full local access; optional Sheet edit access | Can accidentally write incorrect status if write-back is enabled |
| Office Sheet Editor | Maintains original daily ops sheet | Google Sheet editor | Can change structure and break parser |
| Future App Admin | Manages shared rules and user permissions | Admin app access | Misconfiguration can cause wrong flags |
| Guide / Driver / Vendor | Field execution | No app access in MVP | May receive wrong coordination info if source data is wrong |

### 10.2 Operational Lifecycle

| Status | Meaning | Created By | Next Status | Terminal? |
|---|---|---|---|---:|
| `new` | Row imported but not reviewed | System | `checked`, `watch`, `issue` | No |
| `changed` | Row differs from previous sync | System | `checked`, `watch`, `issue` | No |
| `checked` | User reviewed and found no immediate issue | User | `watch`, `issue`, `done` | No |
| `watch` | Needs attention but not confirmed issue | User/System | `checked`, `issue`, `done` | No |
| `issue` | Requires action or escalation | User/System | `watch`, `checked`, `done` | No |
| `done` | Movement considered completed/reviewed | User | None | Yes |

### 10.3 Manual Review Rules

Manual review is required when:

- Risk flag severity is `high`.
- Source row has changed after the user marked it `checked` or `done`.
- Core fields are missing: pickup time, pickup location, guide, vendor, driver, or pax.
- Movement is `Transfer In` or `Transfer Out` and flight/arrival/departure data is missing.
- App intends to write status back to Google Sheet.

---

## 11. Data Model, Data Sources, and Data Lifecycle

### 11.1 Data Sources

MVP accepts data from:

- Google Sheet values API or Apps Script JSON endpoint.
- User-configured spreadsheet ID.
- Date-based sheet tabs.
- Optional manual local notes and review statuses.

### 11.2 Data Quality Issues

| Issue | Example | Control |
|---|---|---|
| Header inconsistency | `STANDBY LOC`, `standby loc`, shifted guide phone column | Header alias map and schema detection |
| Missing data | Guide phone empty, pickup time empty | Required field risk flags |
| Stale data | Row changed after local review | Row hash comparison |
| Formula incompatibility | `#NAME?` in exported consolidated sheet | Avoid relying on formulas; read raw daily tabs |
| Duplicate movement | Same F.ID, date, program, pax, pickup time | Deduplication heuristic + warning |
| Ambiguous row identity | Row numbers change after insert/delete | Generate composite `sourceRowKey` and `rowHash` |
| Manual color ambiguity | Color does not explain why row is important | Use explicit `App Status` and `App Flag` fields |

### 11.3 Data Lifecycle

```mermaid
flowchart LR
  Source[Google Sheet Date Tabs] --> Import[Read Values]
  Import --> Normalize[Normalize Headers & Rows]
  Normalize --> Hash[Generate Row Hash]
  Hash --> Cache[Store in Local DB]
  Cache --> Risk[Run Risk Detection]
  Risk --> Review[User Review & Local Status]
  Review --> OptionalWriteBack[Optional Status Write-back]
  OptionalWriteBack --> SheetColor[Google Sheet Conditional Formatting]
```

---

## 12. User Experience Requirements

### 12.1 Main Screens / Surfaces

| Surface | User Role | Purpose | Priority |
|---|---|---|---:|
| Source Setup | Personal User | Configure spreadsheet and sync method | P0 |
| Daily Ops Dashboard | Personal User | Review movements by selected date | P0 |
| Timeline View | Personal User | See chronological pickup/standby flow | P0 |
| Risk Board | Personal User | See only flagged rows | P0 |
| Guide View | Personal User | Group movements by guide | P0 |
| Vendor/Driver View | Personal User | Group movements by transport vendor or driver | P0 |
| Row Detail Drawer | Personal User | Inspect one movement and notes | P0 |
| Local Review State | Personal User | Mark checked/watch/issue/done | P0 |
| Sheet Write-back Preview | Personal User | Preview cells that will be updated | P1 |
| Conditional Format Config | Personal User/Admin | Configure Sheet color rules | P1 |
| WhatsApp Preview | Personal User | Generate copy-ready message | P1 |

### 12.2 Search / Filter / Navigation Requirements

Users must be able to filter or navigate by:

- service date;
- pickup time;
- standby time;
- F.ID;
- agent;
- guest name;
- program;
- guide;
- guide phone;
- transport vendor;
- driver/vehicle;
- pickup location;
- drop-off location;
- pax threshold;
- risk flag;
- local status;
- changed since last sync.

### 12.3 Status, Badge, and Label System

| Label / Badge | Meaning | Visibility |
|---|---|---|
| `NEW` | Imported but not reviewed | App / optional Sheet |
| `CHANGED` | Source row differs from previous sync | App / optional Sheet |
| `CHECKED` | Reviewed and no action needed | App / optional Sheet |
| `WATCH` | Needs attention | App / optional Sheet |
| `ISSUE` | Needs action/escalation | App / optional Sheet |
| `DONE` | Completed/reviewed | App / optional Sheet |
| `MISSING_GUIDE` | Guide field empty or unmapped | App |
| `MISSING_TRANSPORT` | Vendor/driver missing | App |
| `TIME_ANOMALY` | Standby/pickup time suspicious | App |
| `IMPORTANT_REMARK` | Remark contains critical keyword | App |
| `OVERLAP_RISK` | Potential guide/vendor/driver timing conflict | App |

### 12.4 Empty, Error, and Loading States

| State | Required Behavior |
|---|---|
| Empty source | Show setup instructions and required spreadsheet ID |
| No matching date tab | Show list of available tabs and allow manual selection |
| Loading sync | Show sync progress and current tab being processed |
| OAuth denied | Explain missing permission and keep local data intact |
| Sheet read failed | Show retry button and last successful sync time |
| Parser failed | Show raw header sample and suspected unsupported structure |
| Write-back disabled | Allow local-only review without blocking usage |
| Write-back conflict | Show changed row warning and require user confirmation |
| Permission denied | Do not retry silently; explain that Sheet edit access is required |

---

## 13. Trust, Safety, Fraud, and Abuse Controls

### 13.1 Risk Principles

The MVP must protect:

1. The integrity of the office Google Sheet.
2. Guest privacy and itinerary confidentiality.
3. Operational accuracy of guide/vendor/driver coordination.
4. User trust that app-generated flags are explainable.

### 13.2 Risk / Abuse Matrix

| Actor | Risk | Impact | MVP Control |
|---|---|---|---|
| App user | Writes wrong status to Sheet | Team misreads movement readiness | Write-back preview + confirmation |
| App parser | Maps shifted column incorrectly | Wrong guide/driver/vendor display | Header confidence score + parser warning |
| Office editor | Changes sheet structure unexpectedly | Sync/parser failure | Schema drift detection |
| Unauthorized viewer | Accesses guest/ops data | Privacy breach | Google OAuth + local-only storage |
| Future shared user | Updates another user’s notes/status | Confusion or internal conflict | Role-based permissions in P2 |

### 13.3 Proof / Verification Requirements

| Action | Required Proof | Review Type |
|---|---|---|
| Sync from Sheet | Source spreadsheet ID, sheet tab, sync timestamp | Auto |
| Change detection | Previous row hash vs current row hash | Auto |
| Risk flag | Rule ID and explanation | Auto |
| Local status update | User action timestamp | Manual |
| Sheet write-back | Preview of target cells/range and updated values | Manual confirmation |
| Conditional formatting setup | List of target ranges and color/status mapping | Manual confirmation |

### 13.4 Watchlist Rules

Internal watchlist may include:

- rows with changed pickup time;
- rows with changed guide/vendor/driver;
- rows with missing phone;
- rows with high pax;
- rows with VIP/honeymooner keywords;
- rows with BRT/questionnaire/welcome-kit/baby-seat/luggage-van remarks;
- transfer in/out rows missing flight info.

Actions:

- Show risk flag.
- Mark row `watch` by default when severity is medium/high.
- Require manual confirmation before write-back.

---

## 14. Security, Privacy, Authorization, and Compliance

### 14.1 Authentication and Roles

Authentication method:

- MVP option A: Google OAuth directly from PWA/serverless route.
- MVP option B: Google Apps Script bridge with access controlled by Google account and deployment setting.
- Local-only demo mode: import/export file without Google login.

Roles:

- `personal_user`
- `future_admin`
- `future_viewer`

### 14.2 Authorization Rules

| Role | Can Access | Cannot Access | Query/Data Scope |
|---|---|---|---|
| Personal User | Configured source, local cache, local notes, optional write-back | Other users’ local cache | Own browser/device |
| Future Viewer | Dashboard and risk flags | Write-back and config | Assigned source only |
| Future Admin | Source config, rules, formatting setup | Raw OAuth secret exposure | Workspace/team scope |

Principles:

- Client-side guards are for UX only if a backend exists.
- Sensitive access decisions must happen server-side or through Google account permission.
- The app must not store Google client secrets in frontend code.
- Write-back must be scoped to dedicated app columns unless explicitly overridden.
- Guest names, hotel locations, flights, guide phone numbers, and itinerary data must not be sent to third-party services unnecessarily.

### 14.3 Sensitive Data Controls

- Store data locally by default.
- Provide clear “Clear Local Cache” action.
- Avoid cloud database in MVP unless needed.
- Do not log full guest names or phone numbers to public analytics.
- Mask phone numbers in UI where not needed.
- Do not expose spreadsheet ID or access token in shareable URLs.

### 14.4 Audit Logging

Local audit log must capture:

- sync started/completed;
- source tab processed;
- parser warnings;
- row changed since previous sync;
- user status changes;
- local note changes;
- write-back preview generated;
- write-back completed/failed;
- conditional formatting setup completed/failed.

---

## 15. System Architecture

### 15.1 Recommended Stack

| Layer | Technology | Notes |
|---|---|---|
| Frontend | Next.js + React + TypeScript | PWA-capable dashboard UI |
| Styling | Tailwind CSS | Fast internal-tool UI development |
| Local DB | IndexedDB via Dexie.js | Browser-local structured cache |
| Optional Local DB | SQLite via Tauri/Node local server | Stronger desktop-local version |
| Sync Option A | Google Sheets API | Direct read/write and formatting control |
| Sync Option B | Apps Script Web App | Simpler Google-native bridge |
| Auth | Google OAuth | Required for private Sheet access |
| Backend | Next.js Route Handlers / Apps Script | Avoid backend if local-only prototype |
| Formatting | Google Sheets conditional formatting | Preferred row coloring method |
| Analytics | Local event log | No external analytics by default |

### 15.2 Architecture Diagram

```mermaid
flowchart LR
  User[Personal User] --> App[Next.js PWA]
  App --> Auth[Google OAuth]
  Auth --> SheetsAPI[Google Sheets API]
  SheetsAPI --> Sheet[Office Google Sheet]
  App --> Parser[Schema Normalizer]
  Parser --> Risk[Risk Detection Engine]
  Risk --> LocalDB[(IndexedDB Local Cache)]
  LocalDB --> UI[Dashboard UI]
  UI --> WritePreview[Write-back Preview]
  WritePreview --> SheetsAPI
  Sheet --> CF[Conditional Formatting]
```

### 15.3 Integration Points

| Integration | Purpose | Data Direction | Risk |
|---|---|---|---|
| Google Sheets API | Read values, write status columns, optional formatting | Inbound/outbound | Requires correct OAuth scope |
| Apps Script Web App | Optional bridge to return normalized JSON | Inbound/outbound | Endpoint access misconfiguration |
| IndexedDB | Local cache and local notes | Local | Browser data can be cleared by user |
| Conditional Formatting | Row color based on status | Sheet-side | Wrong range can color wrong rows |

---

## 16. Entity Relationship Overview

### 16.1 Core Entities

| Entity | Function | Owner / Source |
|---|---|---|
| `SourceSpreadsheet` | Stores configured spreadsheet metadata | User/App |
| `SourceTab` | Stores sheet tab/date mapping | Google Sheet/App |
| `TourMovement` | Normalized one-row movement/service task | Google Sheet |
| `MovementRiskFlag` | Rule-generated risk per movement | App |
| `LocalReviewState` | User’s local status and notes | App/local DB |
| `SyncRun` | Sync execution record | App |
| `WriteBackJob` | Pending/completed write-back operation | App/Google Sheet |
| `SchemaMapping` | Header alias and column mapping | App |

### 16.2 High-level ERD

```mermaid
erDiagram
  SOURCE_SPREADSHEET ||--o{ SOURCE_TAB : contains
  SOURCE_TAB ||--o{ TOUR_MOVEMENT : imports
  TOUR_MOVEMENT ||--o{ MOVEMENT_RISK_FLAG : has
  TOUR_MOVEMENT ||--o| LOCAL_REVIEW_STATE : has
  SOURCE_SPREADSHEET ||--o{ SYNC_RUN : records
  WRITE_BACK_JOB }o--|| TOUR_MOVEMENT : targets
  SCHEMA_MAPPING }o--|| SOURCE_TAB : applies_to
```

---

## 17. Database Schema Draft / Data Structure Draft

MVP local storage may use IndexedDB object stores. TypeScript types below define the expected structure.

### 17.1 `SourceSpreadsheet`

```ts
type SourceSpreadsheet = {
  id: string
  spreadsheetId: string
  displayName: string
  syncMethod: "sheets_api" | "apps_script" | "file_import"
  appsScriptUrl?: string
  defaultTimezone: "Asia/Makassar" | "Asia/Jakarta" | string
  writeBackEnabled: boolean
  createdAt: string
  updatedAt: string
}
```

### 17.2 `SourceTab`

```ts
type SourceTab = {
  id: string
  sourceSpreadsheetId: string
  sheetId?: number
  sheetName: string
  serviceDate: string | null
  detectedHeaderRow: number | null
  dataStartRow: number | null
  lastSyncedAt: string | null
  parserStatus: "ok" | "warning" | "failed"
}
```

### 17.3 `TourMovement`

```ts
type TourMovement = {
  id: string
  sourceSpreadsheetId: string
  sourceTabId: string
  sourceSheetName: string
  sourceSheetId?: number
  sourceRowNumber: number
  sourceRowKey: string
  serviceDate: string
  fileId: string | null
  sourceOpsDateRaw: string | null
  agent: string | null
  guestName: string | null
  adult: number | null
  child: number | null
  pax: number | null
  program: string | null
  arrivalBy: string | null
  pickupLocation: string | null
  dropoffLocation: string | null
  guideName: string | null
  guidePhone: string | null
  transportVendor: string | null
  driverOrVehicle: string | null
  pickupTime: string | null
  standbyTime: string | null
  remark: string | null
  standbyLocation: string | null
  rawRow: Record<string, unknown>
  rowHash: string
  previousRowHash?: string
  changedSinceLastSync: boolean
  importedAt: string
  lastSyncedAt: string
}
```

### 17.4 `MovementRiskFlag`

```ts
type MovementRiskFlag = {
  id: string
  movementId: string
  ruleId: string
  severity: "low" | "medium" | "high"
  label: string
  explanation: string
  field?: string
  createdAt: string
}
```

### 17.5 `LocalReviewState`

```ts
type LocalReviewState = {
  id: string
  movementId: string
  status: "new" | "changed" | "checked" | "watch" | "issue" | "done"
  privateNote: string | null
  reviewedAt: string | null
  reviewedBy: string | "local_user"
  writeBackStatus: "not_enabled" | "pending" | "synced" | "failed"
  lastWriteBackAt: string | null
}
```

### 17.6 `SyncRun`

```ts
type SyncRun = {
  id: string
  sourceSpreadsheetId: string
  startedAt: string
  completedAt: string | null
  status: "running" | "success" | "partial" | "failed"
  tabsProcessed: number
  rowsImported: number
  rowsChanged: number
  parserWarnings: string[]
  errorMessage?: string
}
```

### 17.7 Initial Enums

```text
review_status: new, changed, checked, watch, issue, done
risk_severity: low, medium, high
sync_status: running, success, partial, failed
write_back_status: not_enabled, pending, synced, failed
sync_method: sheets_api, apps_script, file_import
```

---

## 18. Functional Requirements

### FR-001 — Configure Google Sheet Source

**Priority:** P0  
**Primary User:** Personal User  
**Description:** The app must allow the user to configure a source spreadsheet and choose sync method.

Acceptance criteria:

- Given no source exists, when the user opens the app, then the app shows a setup screen.
- Given the user enters a spreadsheet ID, when validation succeeds, then the app stores source metadata locally.
- Given validation fails, when the user submits the source, then the app displays a clear error and does not store invalid config.

Edge cases / failure cases:

- Missing Google permission.
- Spreadsheet not found.
- Sheet exists but no date-like tabs detected.

Dependencies:

- Google Sheets API or Apps Script endpoint.

---

### FR-002 — Read Date Tabs from Google Sheet

**Priority:** P0  
**Primary User:** Personal User  
**Description:** The app must read values from selected sheet tabs and prepare rows for normalization.

Acceptance criteria:

- Given a configured source, when the user clicks sync, then the app fetches values from selected tabs.
- Given a tab has values, when sync completes, then the app records raw rows and metadata.
- Given a tab cannot be read, when sync continues, then the app marks the sync as partial and reports the failed tab.

Edge cases / failure cases:

- Empty tab.
- Hidden tab.
- Protected sheet range.
- API rate or quota issue.

Dependencies:

- Source setup.

---

### FR-003 — Normalize Inconsistent Headers

**Priority:** P0  
**Primary User:** System  
**Description:** The app must map inconsistent daily sheet headers into a standard `TourMovement` model.

Acceptance criteria:

- Given headers such as `STANDBY LOC`, `Standby Loc`, or `standby loc`, when the parser runs, then they map to `standbyLocation`.
- Given a tab includes `Adult` and `Child`, when the parser runs, then the app stores adult/child and computes or reads `pax` safely.
- Given guide phone appears shifted due to a blank column, when confidence is low, then the parser must warn instead of silently mapping wrong columns.

Edge cases / failure cases:

- Header row missing.
- Merged cells affecting header detection.
- Duplicate header labels.
- Blank columns between critical fields.

Dependencies:

- Header alias map.
- Parser confidence score.

---

### FR-004 — Store Local Cache

**Priority:** P0  
**Primary User:** System  
**Description:** The app must store normalized movement data locally for offline review and change comparison.

Acceptance criteria:

- Given sync succeeds, when data is normalized, then rows are upserted into local DB.
- Given the app is opened offline, when local cache exists, then the app shows last synced data.
- Given the user clears local cache, when confirmed, then local movement data and notes are removed from the device.

Edge cases / failure cases:

- Browser storage unavailable.
- IndexedDB blocked/private mode.
- Local data corrupted.

Dependencies:

- IndexedDB/Dexie or equivalent.

---

### FR-005 — Generate Stable Row Identity and Row Hash

**Priority:** P0  
**Primary User:** System  
**Description:** The app must generate stable identifiers and hashes for change detection.

Acceptance criteria:

- Given a movement row is imported, when normalized, then the app generates `sourceRowKey` and `rowHash`.
- Given a row has changed since previous sync, when the new hash differs, then `changedSinceLastSync` is true.
- Given row number changes but key fields remain similar, then the app should attempt to preserve identity using composite key matching.

Edge cases / failure cases:

- Duplicate F.ID with multiple service rows.
- Same F.ID, same date, multiple programs.
- Row sorted or inserted above.

Dependencies:

- Normalized field model.

---

### FR-006 — Daily Ops Dashboard

**Priority:** P0  
**Primary User:** Personal User  
**Description:** The app must display daily movement rows in a dashboard optimized for operational review.

Acceptance criteria:

- Given synced data exists, when the user selects a date, then movements for that date are displayed.
- Given movements have pickup time, when displayed, then rows are sorted chronologically by pickup/standby time.
- Given a movement has risk flags, then the row displays visible badges and status color.
- Given no data exists for a date, then the app shows an empty state with sync options.

Dependencies:

- Local cache.
- Risk detection.

---

### FR-007 — Timeline View

**Priority:** P0  
**Primary User:** Personal User  
**Description:** The app must show chronological pickup and standby flow for selected date.

Acceptance criteria:

- Given a selected date, when the user opens Timeline View, then each movement appears by time.
- Given `Std-B` and `PU.Time` exist, then both are visible in each movement card.
- Given time values are missing or invalid, then the movement appears in an “unscheduled/invalid time” section.

Dependencies:

- Time parser.

---

### FR-008 — Guide, Vendor, and Driver Grouping

**Priority:** P0  
**Primary User:** Personal User  
**Description:** The app must group movements by guide, transport vendor, and driver/vehicle.

Acceptance criteria:

- Given movements have guide names, when the user opens Guide View, then rows are grouped by guide.
- Given movements have vendor/driver values, when the user opens Vendor/Driver View, then rows are grouped by vendor and driver.
- Given guide/vendor/driver is missing, then the row appears in an “Unassigned” group.

Dependencies:

- Normalized `guideName`, `transportVendor`, and `driverOrVehicle` fields.

---

### FR-009 — Risk Detection Engine

**Priority:** P0  
**Primary User:** System / Personal User  
**Description:** The app must run operational risk rules against normalized movements.

Acceptance criteria:

- Given a row has no guide for guide-required program, then the app generates `MISSING_GUIDE`.
- Given pickup time is missing, then the app generates `PICKUP_TIME_MISSING`.
- Given standby time is later than pickup time and not allowed by rule exception, then the app generates `TIME_ANOMALY`.
- Given remark contains configured keywords, then the app generates `IMPORTANT_REMARK`.
- Given the same guide or driver has overlapping movements, then the app generates `OVERLAP_RISK`.

Dependencies:

- Rule registry.
- Time parser.
- Keyword list.

---

### FR-010 — Local Review Status and Notes

**Priority:** P0  
**Primary User:** Personal User  
**Description:** The app must allow user to mark local review status and notes without writing to Google Sheet.

Acceptance criteria:

- Given a movement row, when the user marks status, then status is saved locally.
- Given the user adds a note, then note is saved locally and visible in row detail.
- Given the source row changes, then local status remains but row shows `changed` warning.

Dependencies:

- LocalReviewState store.

---

### FR-011 — Controlled Sheet Write-back

**Priority:** P1  
**Primary User:** Personal User  
**Description:** The app must optionally write controlled status fields back to the Google Sheet.

Acceptance criteria:

- Given write-back is disabled, when user marks local status, then Google Sheet is not modified.
- Given write-back is enabled, when user selects rows and confirms preview, then app writes only configured app columns.
- Given target columns do not exist, when write-back setup runs, then app offers to create or map columns.
- Given a row changed since last sync, then write-back requires explicit confirmation.

Edge cases / failure cases:

- User lacks edit permission.
- Protected range blocks updates.
- Target row no longer exists.
- Target columns shifted.

Dependencies:

- Google Sheets write access.
- Row mapping.
- Write-back preview.

---

### FR-012 — Google Sheet Conditional Formatting Setup

**Priority:** P1  
**Primary User:** Personal User / Future Admin  
**Description:** The app must support status-based row coloring through conditional formatting rules.

Acceptance criteria:

- Given app status columns exist, when conditional formatting is configured, then rows change color based on `App Status`.
- Given status is `ISSUE`, then the target row receives the configured issue color.
- Given status is `WATCH`, then the target row receives the configured watch color.
- Given the user disables app formatting, then the app must stop creating/updating formatting rules.

Dependencies:

- Google Sheets API formatting access or manual Sheet rules.

---

### FR-013 — Direct Formatting Fallback

**Priority:** P2  
**Primary User:** Future Admin  
**Description:** The app may directly set row/cell background color via Sheets API only when conditional formatting cannot meet the requirement.

Acceptance criteria:

- Given direct formatting is used, then the app logs target sheet, row, columns, and color.
- Given direct formatting would overwrite existing manual colors, then app warns user.
- Given conditional formatting is available, then the app recommends conditional formatting instead.

Dependencies:

- Google Sheets `spreadsheets.batchUpdate`.

---

### FR-014 — WhatsApp Message Preview

**Priority:** P1  
**Primary User:** Personal User  
**Description:** The app may generate copy-ready WhatsApp message previews for guide/vendor coordination without auto-send.

Acceptance criteria:

- Given a movement row has guide phone, when user opens message preview, then app generates a draft message.
- Given critical fields are missing, then preview clearly marks missing fields.
- Given auto-send is requested, then MVP must reject or defer the action as out of scope.

Dependencies:

- Normalized movement data.

---

### FR-015 — Source Structure Drift Detection

**Priority:** P0  
**Primary User:** System / Personal User  
**Description:** The app must detect when a sheet tab structure no longer matches known parser expectations.

Acceptance criteria:

- Given a new tab has missing headers, then parser status becomes `warning` or `failed`.
- Given critical columns are ambiguous, then the app does not silently sync wrong fields.
- Given parser fails, then app shows raw header row and recommended mapping action.

Dependencies:

- SchemaMapping and header alias config.

---

## 19. Non-Functional Requirements

| Area | Requirement | Measurement / Acceptance |
|---|---|---|
| Performance | Sync and display one date tab under 3 seconds for up to 100 rows | Tested on local laptop/browser |
| Performance | Dashboard filtering should update under 300 ms for 2,000 cached movements | Local test dataset |
| Reliability | Existing local data remains viewable when Google sync fails | Offline fallback test |
| Security | No Google client secret is exposed in frontend bundle | Build inspection |
| Privacy | Full guest data is not sent to external analytics | Code review |
| Privacy | User can clear local cache | Clear-cache acceptance test |
| Maintainability | Parser aliases are config-driven | Add alias without editing parser core |
| Data Quality | Parser warnings are visible and not swallowed | Sync log test |
| Accessibility | Dashboard supports keyboard navigation for core review actions | Manual keyboard test |
| Cost | MVP can run without paid database | Deployment check |

---

## 20. Analytics, Metrics, and KPIs

### 20.1 Product KPIs

| KPI | Category | Definition | Target | Measurement Source |
|---|---|---|---:|---|
| Daily Sync Success Rate | Product | Successful sync runs / total sync attempts | ≥ 95% | SyncRun log |
| Review Coverage | Product | Movements with local status / total movements | ≥ 80% for selected date | LocalReviewState |
| Time to Review Today | Product | Time from opening dashboard to all P0 flags reviewed | Baseline first, reduce 30% | Local event log |

### 20.2 Operational KPIs

| KPI | Category | Definition | Target | Measurement Source |
|---|---|---|---:|---|
| High-risk Flag Count | Operations | Number of high severity flags per date | Monitored daily | RiskFlag store |
| Changed Rows After Review | Operations | Rows changed after status checked/done | Visible, not hidden | RowHash comparison |
| Missing Critical Field Rate | Operations | Rows missing guide/time/location/vendor/driver | Trend down | Risk rules |

### 20.3 Data Quality KPIs

| KPI | Category | Definition | Target | Measurement Source |
|---|---|---|---:|---|
| Parser Confidence Rate | Data Quality | Rows parsed without warning / total rows | ≥ 95% | Parser logs |
| Header Mapping Failure Count | Data Quality | Tabs with failed/ambiguous mapping | 0 for active tabs | SyncRun warnings |
| Duplicate Movement Suspicions | Data Quality | Rows flagged as possible duplicate | Reviewable | Risk rules |

---

## 21. MVP Release Plan

### Phase 0 — Discovery & Schema Mapping

- Document observed sheet structures.
- Build header alias map.
- Define target normalized movement model.
- Decide OAuth vs Apps Script bridge for prototype.
- Define status/color mapping.

### Phase 1 — Read-only Operational Cockpit

- Configure source spreadsheet.
- Read selected tabs.
- Normalize rows.
- Store local cache.
- Build Daily Ops Dashboard.
- Build Timeline View.
- Build Guide/Vendor/Driver grouping.
- Add local status and notes.

### Phase 2 — Risk Detection

- Implement missing field rules.
- Implement time anomaly rules.
- Implement important remark keyword rules.
- Implement change detection via row hash.
- Implement overlap heuristics for guide/vendor/driver.
- Add Risk Board and severity filters.

### Phase 3 — Controlled Write-back

- Add app columns mapping:
  - `App Status`
  - `App Flag`
  - `App Note`
  - `Last App Sync`
  - `Reviewed By`
  - `App Row ID`
- Add write-back preview.
- Add confirmation modal.
- Add write-back audit log.
- Add permission error handling.

### Phase 4 — Conditional Formatting

- Define status-to-color map.
- Apply or document conditional formatting rules.
- Verify row coloring against test tab.
- Add rollback/instructions if formatting misapplies.

### Phase 5 — Optional Extensions

- WhatsApp message preview.
- Export daily risk report.
- Shared team mode.
- Desktop-local Tauri app with SQLite.
- Server DB migration if app becomes office-wide.

---

## 22. Product Policies and Business Rules

### 22.1 Source of Truth Rule

Google Sheet remains the source of truth for core operational fields in MVP.

Core fields include:

- guest name;
- pax;
- program;
- pickup/drop-off location;
- guide;
- guide phone;
- vendor;
- driver;
- pickup time;
- standby time;
- remarks.

The app must not update these fields unless explicitly moved to a future controlled-editing scope.

### 22.2 Write-back Rule

The app may write only to dedicated app-owned columns unless user explicitly enables advanced mode.

Allowed MVP write-back fields:

- `App Status`
- `App Flag`
- `App Note`
- `Last App Sync`
- `Reviewed By`
- `App Row ID`

### 22.3 Color Rule

Color must represent explicit status, not hidden meaning.

Recommended color logic:

| App Status | Meaning | Suggested Color Intent |
|---|---|---|
| `CHECKED` | Reviewed, no action needed | calm/green |
| `WATCH` | Needs attention | yellow/amber |
| `ISSUE` | Requires action | red/pink |
| `CHANGED` | Source changed since review | blue |
| `DONE` | Completed | gray |

Implementation should prefer conditional formatting over direct row coloring.

### 22.4 Privacy Rule

Guest names, hotel locations, phone numbers, and itinerary details must be treated as confidential operational data. The app should avoid external logging, telemetry, or third-party AI processing unless explicitly approved.

### 22.5 Blast Safety Rule

The app may generate WhatsApp previews but must not auto-send messages in MVP. Manual review is required before any operational message leaves the app.

---

## 23. Risks, Dependencies, and Assumptions

### 23.1 Risks

| Risk | Impact | Likelihood | Mitigation |
|---|---|---:|---|
| Parser maps wrong columns due to shifted headers | Wrong operational display | Medium | Header confidence score and warning |
| User accidentally writes wrong status to Sheet | Team coordination confusion | Medium | Preview + confirmation + app-only columns |
| Office team changes sheet format | Sync breaks | High | Schema drift detection and alias map |
| Google OAuth verification friction | Setup friction | Medium | Apps Script bridge or local import fallback |
| Protected ranges block write-back | Status sync fails | Medium | Show permission error and keep local-only mode |
| Browser cache is cleared | Local notes lost | Medium | Export/backup option in P1/P2 |
| Manual colors conflict with app colors | Misinterpretation | Medium | Conditional formatting based on explicit `App Status` |
| Sensitive data leaks through analytics/logs | Privacy issue | Low/Medium | Local-only analytics and masking |
| Formula errors in exported workbook | Consolidated view unreliable | Medium | Read raw date tabs, not formula-dependent consolidated sheet |

### 23.2 Dependencies

- User has read access to the Google Sheet.
- Write-back requires Google Sheet edit access.
- Google Sheet tab naming remains reasonably date-like or manually selectable.
- Google API or Apps Script access is allowed by the account/workspace.
- The app has a maintained header alias map.

### 23.3 Assumptions

- MVP is for personal/internal use, not public SaaS.
- Google Sheet remains official office source of truth.
- User is allowed to access the sheet data in their role.
- Controlled write-back will be tested on a duplicate/test Sheet before live use.
- Conditional formatting is preferred over direct coloring.
- Local cache is acceptable for early prototype.

---

## 24. Open Questions

1. Does the office permit any app-driven write-back to the live Google Sheet?
2. Should write-back be tested only on a duplicate sheet first?
3. What exact colors/status labels are already understood by the team?
4. Does the Google Sheet use protected ranges?
5. Will the app use direct Google Sheets API or Apps Script bridge first?
6. Should `App Status` columns be added to every date tab or to one central control tab?
7. How should row identity survive if the office team sorts or inserts rows?
8. What risk thresholds should count as high severity?
9. Is this app strictly personal, or could it become a shared tool for the Tour Ops team?
10. Should local notes ever be written back to Sheet, or remain private?

---

## 25. Implementation Notes for Developers

### 25.1 Recommended Folder Structure

```text
app/
  page.tsx
  dashboard/
  settings/
  api/
    sheets/
      sync/
      write-back/
components/
  dashboard/
  movement-table/
  movement-card/
  risk-badge/
  timeline/
  filters/
  write-back-preview/
lib/
  auth/
  sheets/
    client.ts
    read-values.ts
    write-values.ts
    formatting.ts
  parser/
    detect-header.ts
    normalize-row.ts
    aliases.ts
  db/
    indexeddb.ts
    schema.ts
  risk/
    rules.ts
    engine.ts
  status/
    lifecycle.ts
  utils/
    hash.ts
    time.ts
    date-tabs.ts
```

### 25.2 Background Jobs / Workers

| Worker | Function | Trigger |
|---|---|---|
| Sync Worker | Fetch and normalize selected tabs | Manual sync button / optional interval |
| Risk Worker | Recalculate flags for cached rows | After sync / after rule update |
| Change Detection Worker | Compare new row hash against previous hash | After sync |
| Write-back Worker | Update app-owned Sheet columns | User-confirmed write-back |
| Formatting Worker | Apply/update conditional formatting rules | User-confirmed setup |

### 25.3 Developer Rules

- Keep parser logic out of UI components.
- Never rely on row number alone as identity.
- Never write to core operational columns in MVP.
- Treat direct row coloring as P2 fallback, not primary behavior.
- All write-back actions must have a preview and audit log.
- Risk flags must be explainable by rule ID and field.
- Do not send guest/itinerary data to third-party analytics.
- Persist local data with schema versioning.
- Always support local-only mode if write-back fails.

### 25.4 Suggested API Routes

| Route | Method | Purpose | Priority |
|---|---|---|---:|
| `/api/sheets/metadata` | GET | Fetch spreadsheet tabs and metadata | P0 |
| `/api/sheets/sync` | POST | Read and normalize selected tabs | P0 |
| `/api/sheets/write-back/preview` | POST | Build write-back diff preview | P1 |
| `/api/sheets/write-back/commit` | POST | Commit status columns to Sheet | P1 |
| `/api/sheets/formatting/setup` | POST | Apply conditional formatting rules | P1 |

For local-only PWA, these may be implemented client-side or through Apps Script instead of Next.js API routes.

### 25.5 Parser Alias Starter Map

```ts
const HEADER_ALIASES = {
  fileId: ["F.ID", "FID", "File ID"],
  sourceOpsDateRaw: ["S.Ops", "S Ops", "Date", "Service Date"],
  agent: ["Agent"],
  guestName: ["Name", "Guest", "Guest Name"],
  adult: ["Adult", "ADT"],
  child: ["Child", "CHD"],
  pax: ["Pax", "Total Pax"],
  program: ["Program", "Service", "Tour Program"],
  arrivalBy: ["Arr By", "Flight", "Arrival By"],
  pickupLocation: ["PU.Loc", "PU Loc", "Pickup Loc", "Pick-up Loc"],
  dropoffLocation: ["DO.Loc", "DO Loc", "Dropoff Loc", "Drop-off Loc"],
  guideName: ["Guide", "Guide Name"],
  guidePhone: ["G.Phone", "Guide Phone", "Phone"],
  transportVendor: ["T.Vendor", "Transport Vendor", "Vendor"],
  driverOrVehicle: ["Driver", "Vehicle", "Driver/Vehicle"],
  pickupTime: ["PU.Time", "PU Time", "Pickup Time"],
  standbyTime: ["Std-B", "Standby", "Standby Time"],
  remark: ["Remark", "Remarks", "Note", "Notes"],
  standbyLocation: ["STANDBY LOC", "Standby Loc", "standby loc", "STANDBYLOC"]
}
```

---

## 26. Reference Notes

Technical references:

1. Google Sheets API overview — https://developers.google.com/workspace/sheets/api/guides/concepts
2. Google Sheets API `spreadsheets.batchUpdate` — https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/batchUpdate
3. Google Sheets API formatting samples — https://developers.google.com/workspace/sheets/api/samples/formatting
4. Google Sheets API conditional formatting guide — https://developers.google.com/workspace/sheets/api/guides/conditional-format
5. Google Sheets API conditional formatting samples — https://developers.google.com/workspace/sheets/api/samples/conditional-formatting
6. Google Apps Script overview — https://developers.google.com/apps-script
7. Google Apps Script web apps — https://developers.google.com/apps-script/guides/web
8. MDN IndexedDB API — https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API

Internal references:

1. BP TO - DAILY OPS BLAST workbook/export.
2. Standard PRD Template + AI Prompt Kit v1.0.

---

## 27. Changelog

| Version | Date | Change |
|---|---|---|
| 0.1 | 30 June 2026 | Initial PRD for Tour Ops Control Layer PWA |

---

# Appendix A — First Build Milestone for Coding Agent

Build the first milestone as a read-only local prototype:

1. Create Next.js + TypeScript + Tailwind project.
2. Add IndexedDB/Dexie schema for `SourceSpreadsheet`, `SourceTab`, `TourMovement`, `MovementRiskFlag`, `LocalReviewState`, and `SyncRun`.
3. Add mock import from XLSX/JSON or hardcoded sample rows.
4. Implement parser alias map and normalized `TourMovement` model.
5. Implement Daily Ops Dashboard table.
6. Implement risk rules:
   - missing guide;
   - missing pickup time;
   - missing pickup/drop-off location;
   - missing vendor/driver;
   - important remark keywords;
   - changed row hash.
7. Add local status and notes.
8. Add sync log UI.
9. Defer real Google OAuth/write-back until dashboard value is validated.

# Appendix B — Suggested Status Column Layout in Google Sheet

Add these columns to the far right of each date tab or to a dedicated app-control tab:

| Column | Purpose |
|---|---|
| `App Row ID` | Stable app-generated ID for mapping |
| `App Status` | `CHECKED`, `WATCH`, `ISSUE`, `CHANGED`, `DONE` |
| `App Flag` | Short risk explanation |
| `App Note` | Optional short note |
| `Last App Sync` | Timestamp of last write-back |
| `Reviewed By` | User/app identity |

Preferred coloring approach:

- Google Sheet conditional formatting watches `App Status`.
- App writes status text only.
- Color follows explicit rule.
- Direct coloring is not used unless there is a strong reason.
