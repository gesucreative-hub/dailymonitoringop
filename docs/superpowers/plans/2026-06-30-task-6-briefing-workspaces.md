# Task 6: Briefing Workspaces Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the remaining workspace views (Briefing, Movements, Timeline, Risks, People & Transport) and details drawer in Tour Ops Control Layer app, integrated with AppShell.

**Architecture:** Create modular, typed React workspace components in their respective feature folders. Connect them via AppShell state. Use the shared Drawer primitive. Avoid ES2024 runtime features like `Map.groupBy` (use `reduce` or manual grouping).

**Tech Stack:** React, Tailwind CSS, TypeScript, Vitest, Testing Library.

---

### Task 1: Write failing briefing render test

**Files:**
- Create: `src/features/briefing/BriefingWorkspace.test.tsx`

- [ ] **Step 1: Create BriefingWorkspace.test.tsx**
Create `src/features/briefing/BriefingWorkspace.test.tsx` with the specified render test (include React import to prevent Vitest compilation errors).

- [ ] **Step 2: Run test to verify failure**
Run: `npm test -- src/features/briefing/BriefingWorkspace.test.tsx`
Expected: Failure with compilation error or missing import of BriefingWorkspace.

---

### Task 2: Implement BriefingWorkspace

**Files:**
- Create: `src/features/briefing/BriefingWorkspace.tsx`

- [ ] **Step 1: Implement BriefingWorkspace component**
Create the file and export `BriefingWorkspace` component with clean bento layout, statistics card (using `buildBriefingSummary`), and today's attention list of high-severity risks.

- [ ] **Step 2: Verify tests pass**
Run: `npm test -- src/features/briefing/BriefingWorkspace.test.tsx`
Expected: PASS

---

### Task 3: Implement Movements Workspace and Drawer

**Files:**
- Create: `src/features/movements/MovementsWorkspace.tsx`
- Create: `src/features/movements/MovementDetailDrawer.tsx`

- [ ] **Step 1: Implement MovementDetailDrawer**
Create `src/features/movements/MovementDetailDrawer.tsx` using the `Drawer` component from `@/components/ui/Drawer`. Make it accept `movement: TourMovement | null`, `open: boolean`, and `onClose: () => void`.

- [ ] **Step 2: Implement MovementsWorkspace**
Create `src/features/movements/MovementsWorkspace.tsx`. Make it display movements in a structured table or grid list. Add an `onRowClick` handler that gets passed up to the parent.

---

### Task 4: Implement Timeline, Risks, and People & Transport Workspaces

**Files:**
- Create: `src/features/timeline/TimelineWorkspace.tsx`
- Create: `src/features/risks/RisksWorkspace.tsx`
- Create: `src/features/people-transport/PeopleTransportWorkspace.tsx`

- [ ] **Step 1: Implement TimelineWorkspace**
Sort movements chronologically by `pickupTime` and display them as a vertical timeline.

- [ ] **Step 2: Implement RisksWorkspace**
Display all active risks for the daily movements, grouped by severity or in an elegant card grid.

- [ ] **Step 3: Implement PeopleTransportWorkspace**
Group movements by guide and driver/vendor using `reduce` or manual object mapping (no ES2024 `Map.groupBy`).

---

### Task 5: Modify AppShell to Integrate Components

**Files:**
- Modify: `src/features/app/AppShell.tsx`

- [ ] **Step 1: Update AppShell**
Generate normalized movements and risks from mock data `SAMPLE_RAW_ROWS`. Track active tab state and current selected movement. Render respective workspaces and detail drawer.

---

### Task 6: QA Verification

- [ ] **Step 1: Run typecheck and tests**
Run type checking and tests.
`npm run typecheck`
`npm test -- src/features/briefing/BriefingWorkspace.test.tsx`
Expected: All green.

- [ ] **Step 2: Commit**
Commit changes to git with message `"feat: add briefing workspaces"`.
