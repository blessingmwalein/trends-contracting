"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldValues } from "react-hook-form";
import { ExternalLink, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { findResource } from "@/lib/resources";
import { schemaFor } from "@/lib/validation";
import { deleteRecord, saveRecord } from "@/server/resource-actions";
import { StatusBadge } from "./bits";
import { Confirm } from "./confirm";
import { Fields } from "./fields";

type Status = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export function ResourceForm({
  resourceKey,
  id,
  values,
  options,
  status,
  publicHref,
  canDelete,
}: {
  resourceKey: string;
  id: string | null;
  values: FieldValues;
  options: Record<string, [string, string][]>;
  status?: Status;
  publicHref?: string;
  canDelete?: boolean;
}) {
  const resource = findResource(resourceKey)!;
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const list = `/admin/${resource.key}`;
  const form = useForm<FieldValues>({
    // `raw` keeps the typed values; the server parses them again with the same schema.
    resolver: zodResolver(schemaFor(resource.fields), undefined, { raw: true }),
    defaultValues: values,
  });

  const save = (next?: Status) =>
    form.handleSubmit(
      async (data) => {
        setBusy(true);
        const result = await saveRecord(resource.key, id, data, next);
        setBusy(false);
        if (!result.ok) return void toast.error(result.error);
        toast.success(next === "PUBLISHED" ? "Saved and published" : "Saved");
        form.reset(data);
        if (id) router.refresh();
        else router.replace(`${list}/${result.data}`);
      },
      () => toast.error("Check the highlighted fields."),
    )();

  const remove = async () => {
    const result = await deleteRecord(resource.key, id!);
    if (!result.ok) return void toast.error(result.error);
    toast.success("Deleted");
    router.replace(list);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save(resource.publishable && !id ? "DRAFT" : undefined);
      }}
      noValidate
    >
      <Card>
        <CardContent>
          <Fields fields={resource.fields} control={form.control} options={options} />
        </CardContent>
      </Card>
      <div className="sticky bottom-0 mt-4 flex flex-wrap items-center gap-2 border-t border-border bg-neutral-50/95 py-3">
        <Button type="submit" variant={resource.publishable ? "outline" : "default"} disabled={busy}>
          {busy ? "Saving…" : resource.publishable && !id ? "Save as draft" : "Save"}
        </Button>
        {resource.publishable && status !== "PUBLISHED" && (
          <Button type="button" disabled={busy} onClick={() => save("PUBLISHED")}>
            Save and publish
          </Button>
        )}
        {resource.publishable && id && status === "PUBLISHED" && (
          <Button type="button" variant="outline" disabled={busy} onClick={() => save("DRAFT")}>
            Unpublish
          </Button>
        )}
        {resource.publishable && id && status !== "ARCHIVED" && (
          <Button type="button" variant="ghost" disabled={busy} onClick={() => save("ARCHIVED")}>
            Archive
          </Button>
        )}
        {status && id && <StatusBadge value={status} />}
        <span className="grow" />
        {publicHref && status === "PUBLISHED" && (
          <Button asChild variant="ghost">
            <Link href={publicHref} target="_blank">
              <ExternalLink aria-hidden /> View
            </Link>
          </Button>
        )}
        <Button asChild variant="ghost">
          <Link href={list}>Back to list</Link>
        </Button>
        {canDelete && (
          <Confirm title={`Delete this ${resource.singular.toLowerCase()}?`} description="It will be removed from the website. This cannot be undone from the dashboard." action="Delete" onConfirm={remove}>
            <Button type="button" variant="ghost" className="text-destructive">
              <Trash2 aria-hidden /> Delete
            </Button>
          </Confirm>
        )}
      </div>
    </form>
  );
}
