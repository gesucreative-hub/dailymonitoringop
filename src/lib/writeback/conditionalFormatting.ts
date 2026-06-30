import type { ReviewStatus } from "@/lib/domain/types";

export type StatusFormattingRule = {
  status: ReviewStatus;
  range: string;
  statusColumn: string;
  color: string;
};

export function createStatusFormattingRules(
  range: string,
  statusColumn: string,
): StatusFormattingRule[] {
  return [
    { status: "ISSUE", range, statusColumn, color: "#F2B8A8" },
    { status: "WATCH", range, statusColumn, color: "#F3DFAD" },
    { status: "CHECKED", range, statusColumn, color: "#DCEBCF" },
    { status: "DONE", range, statusColumn, color: "#C9D8E8" },
    { status: "NEW", range, statusColumn, color: "#EFE6D8" },
  ];
}
