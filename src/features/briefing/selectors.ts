import type { MovementRiskFlag, TourMovement } from "@/lib/domain/types";

export function buildBriefingSummary(input: {
  movements: TourMovement[];
  risks: MovementRiskFlag[];
  lastSyncAt: string;
}) {
  return {
    totalMovements: input.movements.length,
    unresolvedRisks: input.risks.length,
    changedRows: input.movements.filter((movement) => movement.changedSinceLastSync)
      .length,
    missingAssignments: input.risks.filter((risk) =>
      ["MISSING_GUIDE", "MISSING_TRANSPORT"].includes(risk.ruleId),
    ).length,
    nextMovements: [...input.movements]
      .sort((a, b) => a.pickupTime.localeCompare(b.pickupTime))
      .slice(0, 4),
    highSeverityRisks: input.risks.filter((risk) => risk.severity === "high"),
    lastSyncAt: input.lastSyncAt,
  };
}
