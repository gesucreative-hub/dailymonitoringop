# Design Spec: Local DB & Google Sheets API Integration

**Date:** 2026-07-03  
**Status:** Approved  
**Topic:** Local IndexedDB Caching & Google Sheets API Integration (Approach 1)

---

## 1. Objective
Complete the Tour Ops Control Layer PWA by connecting the UI workspaces to the local IndexedDB database, adding interactive status editing/notes, and implementing full Google Sheets API endpoints for data sync, controlled write-back, and conditional formatting.

---

## 2. Scope
### MUST
- **Local DB Hydration:** Load all active movements, risks, and review states from IndexedDB on startup rather than static mock data.
- **Interactive Review Drawer:** Enable users to select review status (`CHECKED`, `WATCH`, `ISSUE`, `DONE`) and input private notes, persisting them to the IndexedDB `reviews` store.
- **Google Sheets Read API (`/api/sheets/read`):** Authenticate with `@googleapis/sheets` using environment variables, fetch target date tabs, normalize fields, generate hashes, and return them for caching.
- **Google Sheets Write-Back (`/api/sheets/write-commit`):** Commit app-controlled status and note columns to the target Google Sheet. Auto-generate columns if they are missing, and perform a row-safety check to verify no row shifting has occurred.
- **Conditional Formatting (`/api/sheets/formatting/setup`):** Programmatically apply status-based color rules to the `App Status` column in the Google Sheet.
- **Audit & History Log:** Display actual IndexedDB sync runs and audit events in the `Sync Log` tab.
- **Credentials & Setup UI:** Provide form fields in the `Settings` workspace for configuring Spreadsheet ID, Service Account details, and custom aliases/keywords.

### SHOULD
- Show inline warning badges in the drawer when a source row has changed since it was last reviewed.
- Mask private credentials in the Settings UI.

### MUST NOT
- Edit or overwrite core operational fields (e.g. pickup time, guide name, driver) on the Google Sheet.
- Send guest or operational data to any third-party analytics or external AI processing.

---

## 3. Definition of Done
- All Next.js routes (`/api/sheets/read`, `/api/sheets/write-commit`, `/api/sheets/formatting/setup`) are fully functional and pass tests.
- UI elements (drawer, sync logs, settings, and dashboard) interact directly with Dexie IndexedDB.
- Write-back displays a visual confirmation preview before modification.
- Automated tests covering local DB persistence and API payloads pass.
- No TypeScript warnings or linter errors exist.

---

## 4. Architecture & Data Flow

### 4.1 Component Diagram
```mermaid
graph TD
    UI[AppShell & Workspaces] --> |Read/Write| DB[(Dexie IndexedDB)]
    UI --> |Trigger Sync/Write-Back| WebAPI[Next.js API Routes]
    WebAPI --> |Google Sheets API| GoogleSheet[Live Google Sheet]
    WebAPI --> |Return Ingested Data| UI
```

### 4.2 Data Flows
#### Ingestion (Sync) Flow:
1. User enters Spreadsheet ID in `Settings` and clicks **Sync**.
2. Client sends a POST to `/api/sheets/read` with target tab names.
3. Server authenticates with Google API using `GOOGLE_SHEETS_CLIENT_EMAIL` and `GOOGLE_SHEETS_PRIVATE_KEY`.
4. Server parses raw cell ranges, normalizes them, and returns the result.
5. Client saves the result to IndexedDB via `localRepository.replaceMovements()`.

#### Write-Back Flow:
1. User updates status/notes in `MovementDetailDrawer`. Review is stored locally in IndexedDB as `writeBackStatus: "pending"`.
2. User clicks **Push to Sheet** on the movements table or drawer.
3. Client renders the **Write-back Preview Modal**.
4. User confirms, triggering a POST to `/api/sheets/write-commit`.
5. Server reads the target row's core columns to confirm it matches the cached row hash.
6. If columns match, it writes status and notes to app columns (`App Status`, `App Note`, etc.).
7. Server returns success; client updates review state to `writeBackStatus: "synced"`.

---

## 5. Error Handling & Safety
- **Row Shifting:** If the target row's F.ID or Guest Name has changed in the sheet, the server rejects the write-back and issues a `509 Conflict` response. The client prompts the user to sync again.
- **API Limits:** Handle Google Sheets quota errors (429) by displaying a retry timer.
- **Offline Mode:** If network connections fail during sync, the app keeps existing cached movements and marks the UI state as `Offline/Cached`.

---

## 6. Testing & QA Steps
- **Unit Tests:** Verify `localRepository` transactions, row safety matching functions, and conditional formatting payload formats.
- **API Mock Testing:** Mock `@googleapis/sheets` responses in Vitest to test the endpoints under edge cases (e.g. missing columns, rate limits).
- **Manual Verification:** Use a duplicate Google Sheet to verify that columns are appended correctly and conditional color formatting applies successfully.
