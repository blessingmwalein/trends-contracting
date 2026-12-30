import type { Prisma } from "@/generated/prisma/client";
import type { Actor } from "./guard";

/** Always pass the transaction client, so the change and its log entry succeed or fail together. */
export function audit(
  tx: Prisma.TransactionClient,
  actor: Actor,
  action: string,
  entityType: string,
  entityId: string | null,
  summary: string,
) {
  return tx.auditLog.create({ data: { actorId: actor.id, actorLabel: actor.email, action, entityType, entityId, summary } });
}
