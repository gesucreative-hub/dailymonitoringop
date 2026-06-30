export type SourceMode = "local_mock" | "google_sheets_api" | "apps_script_bridge";
export type ReviewStatus = "NEW" | "CHECKED" | "WATCH" | "ISSUE" | "DONE";
export type RiskSeverity = "info" | "low" | "medium" | "high";
export type TrustState =
  | "synced"
  | "partial_sync"
  | "parser_warning"
  | "parser_failed"
  | "offline_cache"
  | "permission_denied"
  | "write_back_blocked";
export type RawSheetRow = string[];

export type MovementCoreFields = {
  fileId: string;
  sourceOpsDateRaw: string;
  agent: string;
  guestName: string;
  adult: string;
  child: string;
  pax: string;
  program: string;
  arrivalBy: string;
  pickupLocation: string;
  dropoffLocation: string;
  guideName: string;
  guidePhone: string;
  transportVendor: string;
  driverOrVehicle: string;
  pickupTime: string;
  standbyTime: string;
  remark: string;
  standbyLocation: string;
};

export type TourMovement = MovementCoreFields & {
  id: string;
  sourceSpreadsheetId: string;
  sourceTabId: string;
  sourceTabTitle: string;
  sourceRowIndex: number;
  sourceRowKey: string;
  rowHash: string;
  changedSinceLastSync: boolean;
  normalizedOpsDate: string;
  numericPax: number | null;
  parserConfidence: number;
  parserWarnings: string[];
  createdAt: string;
  updatedAt: string;
};

export type MovementRiskFlag = {
  id: string;
  movementId: string;
  ruleId: string;
  severity: RiskSeverity;
  label: string;
  affectedField: keyof MovementCoreFields | "row" | "parser";
  explanation: string;
  evidence?: string;
};

export type LocalReviewState = {
  movementId: string;
  status: ReviewStatus;
  note: string;
  reviewedBy: string;
  updatedAt: string;
};

export type SyncRun = {
  id: string;
  sourceSpreadsheetId: string;
  startedAt: string;
  completedAt?: string;
  trustState: TrustState;
  processedTabs: number;
  failedTabs: number;
  rawRows: number;
  normalizedRows: number;
  message: string;
};
