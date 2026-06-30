import type { ReviewStatus } from "@/lib/domain/types";

export type WriteBackUpdate = {
  tabTitle: string;
  rowNumber: number;
  column: string;
  value: string;
};

export type WriteBackPreview = {
  movementId: string;
  blocked: boolean;
  warnings: string[];
  updates: WriteBackUpdate[];
};

export function createWriteBackPreview(input: {
  tabTitle: string;
  rowNumber: number;
  movementId: string;
  status: ReviewStatus;
  flag: string;
  note: string;
  reviewedBy: string;
}): WriteBackPreview {
  const lastSync = new Date().toISOString();
  const values = {
    "App Row ID": input.movementId,
    "App Status": input.status,
    "App Flag": input.flag,
    "App Note": input.note,
    "Last App Sync": lastSync,
    "Reviewed By": input.reviewedBy,
  };
  return {
    movementId: input.movementId,
    blocked: false,
    warnings: [],
    updates: Object.entries(values).map(([column, value]) => ({
      tabTitle: input.tabTitle,
      rowNumber: input.rowNumber,
      column,
      value,
    })),
  };
}
