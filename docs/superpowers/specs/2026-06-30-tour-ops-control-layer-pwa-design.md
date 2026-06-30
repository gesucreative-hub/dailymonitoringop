# Tour Ops Control Layer PWA Design

**Date:** 2026-06-30  
**Source PRD:** `PRD_Tour_Ops_Control_Layer_PWA_v0.1.md`  
**Status:** Approved brainstorming design  
**Design direction:** Editorial Briefing  
**Scope:** Fuller MVP cockpit, personal-first and team-expandable

## 1. Product Shape

Tour Ops Control Layer PWA is a daily operations briefing cockpit that sits above the existing office Google Sheet. It does not replace the Sheet as the operational source of truth. It reads, normalizes, caches, reviews, and optionally writes controlled app status fields back to the Sheet.

The product is designed as a **personal-first, team-expandable** tool. MVP usage is private/local by default, while architecture boundaries keep future shared roles, team audit logs, and admin workflows possible.

The default experience is a **Daily Briefing Dashboard** that answers: is this service date ready, what changed, and what needs human attention?

## 2. Design Principles

1. **Google Sheet remains source of truth**  
   Core operational fields are read-only in MVP.

2. **Advisory risk model**  
   The system detects and explains risks, but does not auto-set user review status.

3. **Trust over automation**  
   Parser confidence, sync freshness, changed rows, and write-back targets must be explicit.

4. **Preview before mutation**  
   Sheet write-back always requires a preview and confirmation.

5. **Local-first privacy**  
   Guest, phone, itinerary, and movement data are stored locally by default and are not sent to external analytics.

6. **Premium but operational**  
   The app should feel like a calm editorial briefing room, not a generic SaaS dashboard or animated marketing page.

## 3. Information Architecture

Primary navigation uses briefing-first tabs:

1. **Briefing**
   - Default post-setup screen.
   - Shows selected date readiness, unresolved risks, changed rows, missing assignments, sync trust, timeline preview, and write-back readiness.

2. **Movements**
   - Full normalized movement table.
   - Supports filters by date, time, F.ID, agent, guest, program, guide, guide phone, vendor, driver/vehicle, pickup/drop-off location, pax, risk, local status, and changed rows.
   - Includes row detail drawer.

3. **Timeline**
   - Chronological standby and pickup flow.
   - Separates invalid or missing times into an unscheduled lane.

4. **Risks**
   - Exception-only board grouped by parser/source trust, missing assignment, missing transport, missing time/location, important remark, changed row, and overlap risk.

5. **People & Transport**
   - Grouped views for guide, transport vendor, and driver/vehicle allocation.
   - Includes unassigned groups and overlap indicators.

6. **Sync Log**
   - Local audit and trust surface.
   - Shows sync runs, processed tabs, parser warnings, row changes, local review events, write-back previews, write-back results, and conditional formatting events.

7. **Settings**
   - Source setup.
   - Sync mode configuration.
   - Parser aliases.
   - Risk keyword list.
   - Write-back columns.
   - Conditional formatting rules.
   - Local cache clear/export.

## 4. Visual and Interaction Model

The selected visual direction is **Editorial Briefing**.

### Visual Language

- Warm ivory, sand, parchment, taupe, and deep espresso base colors.
- Muted amber, rust, red, sage, and ink-blue risk/status accents.
- Premium typography: wide grotesk for UI, refined editorial display face for major headings.
- Major panels use layered briefing-card surfaces with subtle paper texture and double-bezel construction.
- Status uses text-first labels with color as reinforcement.

### Layout

- Desktop/laptop first.
- Wide content container and generous margins.
- Briefing uses an asymmetric editorial layout with one dominant readiness card, stacked attention cards, timeline preview, assignment health, and write-back readiness.
- Dense tables live in `Movements`, not on the default home screen.
- Mobile collapses to single-column cards with source/date/sync controls kept accessible.

### Motion

Motion should be restrained and functional:

- Soft tab transitions.
- Smooth drawer open/close via transform.
- Subtle hover lift for cards and rows.
- Gentle status color interpolation.
- Quiet sync progress steps.
- Respect reduced-motion preferences.

The working app should not use heavy pinned scrolling, cinematic transitions, or decorative GSAP effects.

## 5. System Architecture

### 5.1 App Shell

Owns layout, navigation, selected source, selected date, selected view, and global sync/write-back state.

Responsibilities:

- Briefing-first navigation.
- Date and source command area.
- Global search/filter entry point.
- Offline/local-cache indicator.
- Sync and write-back status banners.

The shell must not contain parsing, risk rules, or direct Google API logic.

### 5.2 Source and Sync Module

Owns source configuration and ingestion.

Supported modes:

1. Local/mock import for safe validation.
2. Direct Google Sheets API as the primary production path.
3. Apps Script bridge as optional fallback.

Responsibilities:

- Store source metadata.
- Read selected tabs.
- Detect date-like tabs.
- Track sync runs.
- Report partial sync failures.
- Preserve last successful local data when a new sync fails.

### 5.3 Parser and Normalization Module

Converts raw Sheet rows into the standard `TourMovement` model.

Responsibilities:

- Header alias matching.
- Header confidence scoring.
- Adult/child/pax normalization.
- Time parsing.
- Stable row identity generation.
- Row hash generation.
- Parser drift warnings.

Low-confidence mappings must warn or fail safely. The app must not silently map shifted guide, guide phone, vendor, or driver fields.

### 5.4 Local Data Module

Uses IndexedDB/Dexie-style browser storage for MVP.

Stores:

- `SourceSpreadsheet`
- `SourceTab`
- `TourMovement`
- `MovementRiskFlag`
- `LocalReviewState`
- `SyncRun`
- Local audit events

This supports offline review, local notes/status, and row change comparison without a cloud backend.

### 5.5 Risk Engine

Runs advisory-only operational rules.

MVP rules:

- Missing guide.
- Missing pickup time.
- Missing pickup/drop-off location.
- Missing vendor/driver.
- Important remark keywords.
- Time anomaly.
- Overlap risk.
- Changed row hash.
- Parser/source drift warning.

Each risk flag must include rule ID, severity, affected field, label, explanation, and evidence where useful.

### 5.6 Review State Module

Owns user-driven review state.

Statuses:

- `NEW`
- `CHECKED`
- `WATCH`
- `ISSUE`
- `DONE`

The risk engine can recommend attention but does not automatically set these statuses.

### 5.7 Write-back Module

Handles controlled Google Sheet updates.

MVP write-back supports app-control columns only:

- `App Row ID`
- `App Status`
- `App Flag`
- `App Note`
- `Last App Sync`
- `Reviewed By`

Conditional formatting setup is allowed so Google Sheet row color follows `App Status` rules.

Deferred from MVP:

- Guide changes.
- Guide phone changes.
- Vendor changes.
- Driver/vehicle changes.
- Pickup/standby time changes.
- Pickup/drop-off location changes.
- Any other core operational field edits.

## 6. Core Data Flow

```mermaid
flowchart TD
    A[Source setup] --> B[Sync run]
    B --> C[Read tabs and raw rows]
    C --> D[Parser and normalizer]
    D --> E{Mapping confidence OK?}
    E -- No --> F[Parser warning or failed tab]
    E -- Yes --> G[Stable row key and row hash]
    G --> H[Upsert local cache]
    H --> I[Run advisory risk engine]
    I --> J[Store risk flags with explanations]
    J --> K[Render briefing and workspaces]
    K --> L[User marks local status or note]
    L --> M[Local review state and audit log]
    M --> N{Write-back enabled?}
    N -- No --> O[Keep local-only]
    N -- Yes --> P[Generate write-back preview]
    P --> Q[User confirms]
    Q --> R[Write app-control columns only]
    R --> S[Log write-back result]
```

### Sync Flow

1. User configures a source or imports local/mock data.
2. Sync reads selected date tabs.
3. Raw rows pass to parser.
4. Parser maps headers and values into normalized movement fields.
5. Parser assigns confidence and emits warnings for drift or ambiguity.
6. Stable row keys and row hashes are generated.
7. Rows are upserted into local storage.
8. Hash comparison marks rows as changed since the previous sync.

### Review Flow

1. User opens Briefing or another workspace.
2. Risk flags are visible and explainable.
3. User marks local status or adds notes manually.
4. Review state is stored separately from source data.
5. If a source row changes after review, the row keeps its local state but shows a `CHANGED` warning.

### Write-back Flow

1. Write-back is disabled by default.
2. User enables write-back and maps or creates app-control columns.
3. User selects statuses/notes to publish.
4. App generates a preview of exact target cells and values.
5. Unsafe rows are blocked or require explicit confirmation.
6. User confirms.
7. App writes app-control columns only.
8. App logs success or failure.

## 7. Key Screen Requirements

### 7.1 Source Setup

Shown when no valid source exists.

Includes:

- Source mode selector: local/mock import, Google Sheets API, Apps Script bridge.
- Spreadsheet ID or endpoint input.
- Date-tab detection preview.
- Permission/status check.
- Explanation that core sheet fields are read-only in MVP.

Success means a source is configured and at least one date-like tab or local dataset is detected.

### 7.2 Briefing

Default home screen.

Core panels:

- Readiness Summary.
- Today's Attention.
- Upcoming Timeline Slice.
- Assignment Health.
- Write-back Readiness.

Briefing must stay summary-first and avoid becoming a full movement table.

### 7.3 Movements

Full normalized movement table.

Behavior:

- Chronological default sort.
- Dense but readable desktop rows.
- Badges for risk, changed state, local status, and parser warning.
- Row detail drawer with source fields, normalized fields, risk explanations, local status/note, audit/change history, and write-back eligibility.

### 7.4 Timeline

Chronological standby/pickup flow.

Behavior:

- Shows standby and pickup times together.
- Separates time anomalies and missing/invalid time rows.
- Movement cards show guest/program, pax, pickup/drop-off, guide, vendor/driver, status, and risk.

### 7.5 Risks

Exception-only workspace.

Each risk card answers:

- What is wrong?
- Why was it flagged?
- Which row/service is affected?
- What should the user inspect?

### 7.6 People & Transport

Grouped allocation workspace.

Modes:

- Guide groups.
- Vendor groups.
- Driver/vehicle groups.
- Unassigned group.

Purpose:

- Spot double assignments.
- Review all movements for one guide/vendor/driver.
- Inspect missing phone, vendor, or driver data quickly.

### 7.7 Sync Log

Trust and audit workspace.

Shows:

- Sync started/completed.
- Source/tab processed.
- Raw and normalized row counts.
- Parser warnings.
- Changed rows.
- Failed tabs.
- Local status/note changes.
- Write-back previews/completions/failures.
- Conditional formatting setup events.

### 7.8 Settings

Configures:

- Source mode and source credentials/endpoint.
- Selected tabs/date detection.
- Parser aliases.
- Risk keyword list.
- Write-back columns.
- Conditional formatting rules.
- Local cache clear/export.

## 8. Trust, Error Handling, and Safety

### 8.1 Trust States

The UI must expose current trust state:

- `Synced`
- `Partial sync`
- `Parser warning`
- `Parser failed`
- `Offline/local cache`
- `Permission denied`
- `Write-back blocked`

If sync or parsing fails, the app preserves last successful local data and marks the displayed data as cached or partially trusted.

### 8.2 Low-confidence Parsing

For ambiguous or shifted headers, the app must:

- Show raw header row sample.
- Show proposed field mapping.
- Highlight low-confidence fields.
- Allow alias/mapping adjustment in Settings.
- Block write-back for unsafe tabs or rows.

### 8.3 Changed Rows

When a source row changes after previous sync:

- Mark it as `CHANGED`.
- Show changed fields if possible.
- Keep local review state visible.
- Require re-review before publishing that row's status back to Sheet.

### 8.4 Write-back Safety

Write-back preview must show:

- Spreadsheet/source.
- Tab.
- Row identity.
- Target range/cell.
- Current value if known.
- New value.
- Reason for update.
- Risk/conflict warnings.

Blocked write-back conditions:

- Target row cannot be matched safely.
- Parser confidence is unsafe.
- Source row changed since preview.
- App-control columns are missing and user has not approved creation or mapping.
- User lacks permission.
- Update would touch core operational fields in MVP.

### 8.5 Privacy Controls

- Store data locally by default.
- Do not send guest names, phone numbers, or itinerary data to third-party analytics.
- Mask phone numbers where full numbers are not required.
- Provide clear local cache clear/export actions.
- Do not expose spreadsheet IDs or tokens in URLs.

## 9. Testing and Validation Strategy

### 9.1 Unit Tests

Test core logic independently from UI:

- Header alias normalization.
- Parser confidence scoring.
- Adult/child/pax normalization.
- Time parsing.
- Stable row key generation.
- Row hash generation.
- Changed row detection.
- Risk rule output.
- Write-back preview generation.
- Conditional formatting rule generation.

### 9.2 Fixture-based Parser Tests

Use realistic sample sheet fixtures covering:

- Normal date tab.
- Header casing variations.
- Blank columns.
- Shifted guide phone/vendor/driver columns.
- `Adult`/`Child` vs `Pax`.
- Missing header row.
- Duplicate headers.
- Empty tab.
- Formula error values such as `#NAME?`.
- Date tab with unexpected structure.

Expected result: parser warns or fails safely rather than silently producing incorrect normalized fields.

### 9.3 UI Tests

Cover critical flows:

- First setup with local/mock data.
- Daily briefing loads selected date.
- Movement row opens detail drawer.
- User sets local status and note.
- Risk board filters exception rows.
- Timeline separates invalid/unscheduled rows.
- People & Transport groups guide/vendor/driver.
- Sync log records parser warnings.
- Write-back preview blocks unsafe rows.

### 9.4 Integration Tests

For Google integration, use mocks first and live tests only with a dedicated test Sheet.

Cover:

- Read selected tabs.
- Partial sync failure.
- App-control column detection.
- Write-back preview creation.
- Write app-control columns.
- Conditional formatting setup.

### 9.5 Manual Acceptance Checks

Before MVP is considered ready:

- User can understand today's operational readiness within 30 seconds.
- No low-confidence parser state is hidden.
- User can find all changed rows since last sync.
- User can mark local status without touching Google Sheet.
- Write-back preview clearly shows every cell that will change.
- Core operational fields remain read-only in MVP.
- App works from cached local data when offline.

## 10. Implementation Phasing Guidance

Although this design covers the fuller MVP cockpit, implementation should be phased safely:

1. App scaffold, visual shell, and local/mock data path.
2. Parser, local cache, row identity, and row hashing.
3. Briefing, Movements, Timeline, Risks, and People & Transport views.
4. Local review state, notes, and sync log.
5. Google Sheets API read sync.
6. Write-back preview for app-control columns.
7. Confirmed write-back and conditional formatting setup.
8. Apps Script fallback if direct API setup is not practical.

Core operational field correction write-back remains out of MVP scope.
