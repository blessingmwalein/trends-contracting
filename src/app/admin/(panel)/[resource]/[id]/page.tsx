import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/bits";
import { ResourceForm } from "@/components/admin/resource-form";
import { findResource } from "@/lib/resources";
import { formatDateTime } from "@/lib/utils";
import { requirePermission } from "@/server/guard";
import { formOptions, formValues } from "@/server/resource-form-data";
import { delegate, include } from "@/server/resource-store";

export default async function EditRecordPage({ params }: PageProps<"/admin/[resource]/[id]">) {
  const { resource: key, id } = await params;
  const resource = findResource(key);
  if (!resource) notFound();
  await requirePermission(resource.permission);
  const record = await delegate(resource).findFirst({ where: { id, deletedAt: null }, include: include(resource) });
  if (!record) notFound();

  return (
    <>
      <PageTitle title={String(record[resource.titleField])} description={`Last updated ${formatDateTime(record.updatedAt as Date)}`} />
      <ResourceForm
        key={record.id}
        resourceKey={resource.key}
        id={record.id}
        values={formValues(resource, record)}
        options={await formOptions(resource)}
        status={resource.publishable ? (record.status as "DRAFT") : undefined}
        publicHref={resource.publicPath ? `${resource.publicPath}/${record.slug}` : undefined}
        canDelete={!resource.fixedSlugs?.includes(record.slug as string)}
      />
    </>
  );
}
