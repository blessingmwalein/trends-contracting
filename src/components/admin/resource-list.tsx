"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { findResource, STATUSES } from "@/lib/resources";
import { deleteRecord, moveRecord, setStatus } from "@/server/resource-actions";
import { Confirm } from "./confirm";
import { DataTable, type TableRowData } from "./data-table";

export function ResourceList({ resourceKey, rows }: { resourceKey: string; rows: TableRowData[] }) {
  const resource = findResource(resourceKey)!;
  const router = useRouter();

  const report = (result: { ok: boolean; error?: string }, message?: string) => {
    if (!result.ok) return void toast.error(result.error);
    if (message) toast.success(message);
    router.refresh();
  };

  const filters = [
    ...(resource.publishable ? [{ key: "status", label: "Status", options: STATUSES.map(([v, l]) => [v, l] as [string, string]) }] : []),
    ...resource.fields.filter((f) => f.type === "select" && resource.columns.some((c) => c.name === f.name)).map((f) => ({ key: f.name, label: f.label, options: f.options! })),
  ];

  return (
    <DataTable
      columns={resource.columns}
      rows={rows}
      filters={filters}
      empty={`No ${resource.plural.toLowerCase()} yet. Create the first one.`}
      onMove={resource.sortable ? async (id, direction) => report(await moveRecord(resource.key, id, direction)) : undefined}
      actions={(row) => (
        <>
          {resource.publishable && (
            <Button
              variant="ghost"
              size="icon"
              title={row.status === "PUBLISHED" ? "Unpublish" : "Publish"}
              onClick={async () => {
                const next = row.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
                report(await setStatus(resource.key, row.id, next), next === "PUBLISHED" ? "Published" : "Unpublished");
              }}
            >
              {row.status === "PUBLISHED" ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
              <span className="sr-only">{row.status === "PUBLISHED" ? "Unpublish" : "Publish"}</span>
            </Button>
          )}
          <Button asChild variant="ghost" size="icon">
            <Link href={row.href!}>
              <Pencil aria-hidden />
              <span className="sr-only">Edit</span>
            </Link>
          </Button>
          {!resource.fixedSlugs?.includes(row.slug as string) && (
            <Confirm
              title={`Delete “${row[resource.titleField]}”?`}
              description="It will be removed from the website."
              action="Delete"
              onConfirm={async () => report(await deleteRecord(resource.key, row.id), "Deleted")}
            >
              <Button variant="ghost" size="icon" className="text-destructive">
                <Trash2 aria-hidden />
                <span className="sr-only">Delete</span>
              </Button>
            </Confirm>
          )}
        </>
      )}
    />
  );
}
