import type { MovementCoreFields } from "@/lib/domain/types";

type HeaderField = keyof MovementCoreFields;

const aliases: Record<HeaderField, string[]> = {
  fileId: ["fid", "fileid"],
  sourceOpsDateRaw: ["sops", "opsdate"],
  agent: ["agent"],
  guestName: ["name", "guestname"],
  adult: ["adult"],
  child: ["child"],
  pax: ["pax"],
  program: ["program"],
  arrivalBy: ["arrby", "arrivalby"],
  pickupLocation: ["puloc", "pickuplocation"],
  dropoffLocation: ["doloc", "dropofflocation"],
  guideName: ["guide", "guidename"],
  guidePhone: ["gphone", "guidephone"],
  transportVendor: ["tvendor", "transportvendor", "vendor"],
  driverOrVehicle: ["driver", "vehicle"],
  pickupTime: ["putime", "pickuptime"],
  standbyTime: ["stdb", "standbytime"],
  remark: ["remark", "remarks"],
  standbyLocation: ["standbyloc", "standbylocation"],
};

const critical: HeaderField[] = [
  "fileId",
  "guestName",
  "program",
  "pickupLocation",
  "dropoffLocation",
  "guideName",
  "transportVendor",
  "driverOrVehicle",
  "pickupTime",
];

export function normalizeHeaderLabel(label: string): string {
  return label.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function buildHeaderMap(headers: string[]): {
  map: Partial<Record<HeaderField, number>>;
  confidence: number;
  warnings: string[];
} {
  const normalized = headers.map(normalizeHeaderLabel);
  const map: Partial<Record<HeaderField, number>> = {};

  for (const [field, names] of Object.entries(aliases) as [HeaderField, string[]][]) {
    const normalizedAliases = names.map(normalizeHeaderLabel);
    const index = normalized.findIndex((header) => normalizedAliases.includes(header));
    if (index >= 0) {
      map[field] = index;
    }
  }

  const warnings = critical
    .filter((field) => map[field] === undefined)
    .map((field) => `Missing critical header: ${field}`);
  const confidence = Math.max(0, (critical.length - warnings.length) / critical.length);

  return { map, confidence, warnings };
}
