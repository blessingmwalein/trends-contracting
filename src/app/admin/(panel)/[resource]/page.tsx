import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { PageTitle } from "@/components/admin/bits";
import { ResourceList } from "@/components/admin/resource-list";
import { Button } from "@/components/ui/button";
import { mediaUrl, type MediaLike } from "@/lib/media";
import { findResource } from "@/lib/resources";
import { requirePermission } from "@/server/guard";
import { delegate, include, orderBy } from "@/server/resource-store";

export async function generateMetadata({ params }: PageProps<"/admin/[resource]">) {
  return { title: findResource((await params).resource)?.plural };
}

export default async function ResourceListPage({ params }: PageProps<"/admin/[resource]">) {
  const resource = findResource((await params).resource);
  if (!resource) notFound();
  await requirePermission(resource.permission);

  const records = await delegate(resource).findMany({ where: { deletedAt: null }, orderBy: orderBy(resource), include: include(resource) });
  const rows = records.map((record) => {
    const row: Record<string, unknown> & { id: string; href: string } = { id: record.id, href: `/admin/${resource.key}/${record.id}`, slug: record.slug, status: record.status };
    for (const column of resource.columns) {
      const value = record[column.name];
      if (column.kind === "image") row[column.name] = value ? mediaUrl(value as MediaLike, 480) : "";
      else row[column.name] = value instanceof Date ? value.toISOString() : value;
    }
    row[resource.titleField] = record[resource.titleField];
    return row;
  });

  return (
    <>
      <PageTitle title={resource.plural} description={`${rows.length} ${rows.length === 1 ? "record" : "records"}`}>
        <Button asChild>
          <Link href={`/admin/${resource.key}/new`}>
            <Plus aria-hidden /> New {resource.singular.toLowerCase()}
          </Link>
        </Button>
      </PageTitle>
      <ResourceList resourceKey={resource.key} rows={rows} />
    </>
  );
}
