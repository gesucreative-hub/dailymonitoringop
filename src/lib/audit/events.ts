export type AuditEventType =
  | "sync.started"
  | "sync.completed"
  | "sync.failed"
  | "parser.warning"
  | "review.updated"
  | "writeback.previewed"
  | "writeback.completed"
  | "formatting.configured";

export type AuditEvent = {
  id: string;
  type: AuditEventType;
  createdAt: string;
  payload: Record<string, unknown>;
};

export function createAuditEvent(
  type: AuditEventType,
  payload: Record<string, unknown>,
): AuditEvent {
  return {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type,
    createdAt: new Date().toISOString(),
    payload,
  };
}
