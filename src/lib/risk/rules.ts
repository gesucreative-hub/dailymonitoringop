import type { MovementRiskFlag, TourMovement } from "@/lib/domain/types";
import { parseTimeToMinutes } from "@/lib/time/parseTime";

const importantWords = [
  "vip",
  "welcome kit",
  "baby seat",
  "questionnaire",
  "brt",
  "luggage",
  "honeymoon",
];

export function detectRisks(movements: TourMovement[]): MovementRiskFlag[] {
  return movements.flatMap((movement) => {
    const risks: MovementRiskFlag[] = [];
    const add = (
      ruleId: string,
      label: string,
      explanation: string,
      affectedField: MovementRiskFlag["affectedField"],
      severity: MovementRiskFlag["severity"] = "medium",
      evidence?: string,
    ) =>
      risks.push({
        id: `${movement.id}:${ruleId}`,
        movementId: movement.id,
        ruleId,
        severity,
        label,
        affectedField,
        explanation,
        evidence,
      });

    if (!movement.guideName.trim()) {
      add(
        "MISSING_GUIDE",
        "Missing guide",
        "Guide is empty for this movement.",
        "guideName",
        "high",
      );
    }
    if (!movement.pickupTime.trim()) {
      add(
        "PICKUP_TIME_MISSING",
        "Missing pickup time",
        "Pickup time is empty.",
        "pickupTime",
        "high",
      );
    }
    if (!movement.pickupLocation.trim() || !movement.dropoffLocation.trim()) {
      add(
        "MISSING_LOCATION",
        "Missing location",
        "Pickup or drop-off location is empty.",
        "pickupLocation",
        "high",
      );
    }
    if (!movement.transportVendor.trim() || !movement.driverOrVehicle.trim()) {
      add(
        "MISSING_TRANSPORT",
        "Missing transport",
        "Vendor or driver/vehicle is empty.",
        "transportVendor",
        "medium",
      );
    }
    const standbyMinutes = parseTimeToMinutes(movement.standbyTime);
    const pickupMinutes = parseTimeToMinutes(movement.pickupTime);
    if (
      standbyMinutes !== null &&
      pickupMinutes !== null &&
      standbyMinutes > pickupMinutes
    ) {
      add(
        "TIME_ANOMALY",
        "Standby after pickup",
        "Standby time is later than pickup time.",
        "standbyTime",
        "medium",
        `${movement.standbyTime} > ${movement.pickupTime}`,
      );
    }

    const remark = movement.remark.toLowerCase();
    const matched = importantWords.find((word) => remark.includes(word));
    if (matched) {
      add(
        "IMPORTANT_REMARK",
        "Important remark",
        "Remark contains an operational keyword.",
        "remark",
        "medium",
        matched,
      );
    }
    if (movement.changedSinceLastSync) {
      add(
        "CHANGED_ROW",
        "Changed row",
        "Source row hash changed since the previous sync.",
        "row",
        "medium",
      );
    }
    if (movement.parserWarnings.length > 0) {
      add(
        "PARSER_WARNING",
        "Parser warning",
        "This row came from a tab with parser warnings.",
        "parser",
        "high",
        movement.parserWarnings.join("; "),
      );
    }

    return risks;
  });
}
