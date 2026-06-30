import type { MovementRiskFlag, TourMovement } from "@/lib/domain/types";
import { parseTimeToMinutes } from "@/lib/time/parseTime";

export function buildBriefingSummary(input: {
  movements: TourMovement[];
  risks: MovementRiskFlag[];
  lastSyncAt: string;
}) {
  return {
    totalMovements: input.movements.length,
    unresolvedRisks: input.risks.length,
    changedRows: input.movements.filter(
      (movement) => movement.changedSinceLastSync,
    ).length,
    missingAssignments: input.risks.filter((risk) =>
      ["MISSING_GUIDE", "MISSING_TRANSPORT"].includes(risk.ruleId),
    ).length,
    nextMovements: [...input.movements]
      .sort((a, b) => {
        const aMinutes = parseTimeToMinutes(a.pickupTime);
        const bMinutes = parseTimeToMinutes(b.pickupTime);

        if (aMinutes === null && bMinutes === null) return 0;
        if (aMinutes === null) return 1;
        if (bMinutes === null) return -1;

        return aMinutes - bMinutes;
      })
      .slice(0, 4),
    highSeverityRisks: input.risks.filter((risk) => risk.severity === "high"),
    lastSyncAt: input.lastSyncAt,
  };
}
