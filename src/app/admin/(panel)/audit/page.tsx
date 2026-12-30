import { PageTitle } from "@/components/admin/bits";
import { DataTable } from "@/components/admin/data-table";
import { formatDateTime } from "@/lib/utils";
import { db } from "@/server/db";
import { requirePermission } from "@/server/guard";

export const metadata = { title: "Audit log" };

const LIMIT = 1000;

export default async function AuditPage() {
  await requirePermission("audit.view");
  const logs = await db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: LIMIT });
  const unique = (values: string[]) => [...new Set(values)].sort().map((v) => [v, v] as [string, string]);
  return (
    <>
      <PageTitle title="Audit log" description={`The most recent ${LIMIT.toLocaleString("en")} actions.`} />
      <DataTable
        columns={[{ name: "when", label: "When" }, { name: "who", label: "Who" }, { name: "action", label: "Action" }, { name: "entity", label: "Item" }, { name: "summary", label: "Details" }]}
        filters={[
          { key: "action", label: "Action", options: unique(logs.map((l) => l.action)) },
          { key: "who", label: "User", options: unique(logs.map((l) => l.actorLabel)) },
        ]}
        rows={logs.map((l) => ({ id: l.id, when: formatDateTime(l.createdAt), who: l.actorLabel, action: l.action, entity: l.entityType, summary: l.summary }))}
      />
    </>
  );
}
