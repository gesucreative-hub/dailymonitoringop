export type SheetsConfig = { clientEmail?: string; privateKey?: string };
export type SheetsConfigured = { configured: true } | { configured: false; reason: string };

export function assertSheetsConfigured(config: SheetsConfig): SheetsConfigured {
  if (!config.clientEmail || !config.privateKey) {
    return { configured: false, reason: "Google Sheets credentials are not configured." };
  }
  return { configured: true };
}
