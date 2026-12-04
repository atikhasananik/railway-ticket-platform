import type { ObjectId } from "mongodb";

import { db } from "../config/db.ts";

/** Actor recorded on an append-only audit entry (08 §3.19). */
export type AuditActor =
  | { type: "user"; id: ObjectId | string; role: string }
  | { type: "system" };

export type AuditEntryInput = {
  actor: AuditActor;
  action: string;
  entityType: string;
  entityId: ObjectId;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  reason?: string;
  correlationId?: string;
  ipHash?: string;
};

/**
 * Appends one entry to `auditLogs`. The collection is append-only: callers
 * never update or delete an entry, so history cannot be rewritten.
 */
export async function writeAuditEntry(
  entry: AuditEntryInput,
): Promise<void> {
  await db.collection("auditLogs").insertOne({
    ...entry,
    createdAt: new Date(),
  });
}
