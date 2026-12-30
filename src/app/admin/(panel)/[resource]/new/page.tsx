import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/bits";
import { ResourceForm } from "@/components/admin/resource-form";
import { findResource } from "@/lib/resources";
import { requirePermission } from "@/server/guard";
import { formOptions, formValues } from "@/server/resource-form-data";

export default async function NewRecordPage({ params }: PageProps<"/admin/[resource]/new">) {
  const resource = findResource((await params).resource);
  if (!resource) notFound();
  await requirePermission(resource.permission);
  return (
    <>
      <PageTitle title={`New ${resource.singular.toLowerCase()}`} />
      <ResourceForm resourceKey={resource.key} id={null} values={formValues(resource)} options={await formOptions(resource)} />
    </>
  );
}
