export function slug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function createSourceRowKey(input: {
  sourceTabTitle: string;
  fileId: string;
  guestName: string;
  program: string;
  pickupTime: string;
}): string {
  return [input.sourceTabTitle, input.fileId, input.guestName, input.program, input.pickupTime]
    .map(slug)
    .join("::");
}

export function createRowHash(input: Record<string, string | number | null | undefined>): string {
  const stable = Object.keys(input)
    .sort()
    .map((key) => `${key}:${String(input[key] ?? "")}`)
    .join("|");
  let hash = 5381;
  for (let i = 0; i < stable.length; i += 1) {
    hash = (hash * 33) ^ stable.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}
