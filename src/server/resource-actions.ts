"use server";

import { updateTag } from "next/cache";
import { findResource, STATUSES, type Resource } from "@/lib/resources";
import { slugify } from "@/lib/utils";
import { schemaFor } from "@/lib/validation";
import { run } from "./action-utils";
import { audit } from "./audit";
import { db } from "./db";
import { assertPermission, UserError } from "./guard";
import { CONTENT_TAG } from "./queries";
import { delegate } from "./resource-store";
import { cleanHtml } from "./sanitize";

type Status = (typeof STATUSES)[number][0];

async function authorise(key: string) {
  const resource = findResource(key);
  if (!resource) throw new UserError("Unknown content type.");
  return { resource, actor: await assertPermission(resource.permission) };
}

async function existing(resource: Resource, id: string) {
  const row = await delegate(resource).findFirst({ where: { id, deletedAt: null } });
  if (!row) throw new UserError("That record no longer exists.");
  return row;
}

export async function saveRecord(key: string, id: string | null, values: Record<string, unknown>, status?: Status) {
  return run(async () => {
    const { resource, actor } = await authorise(key);
    const parsed = schemaFor(resource.fields).safeParse(values);
    if (!parsed.success) throw new UserError(parsed.error.issues[0].message);
    if (status && !STATUSES.some(([s]) => s === status)) throw new UserError("Unknown status.");

    const before = id ? await existing(resource, id) : null;
    const data: Record<string, unknown> = { ...(parsed.data as Record<string, unknown>) };
    let gallery: string[] | undefined;
    let services: string[] | undefined;
    for (const field of resource.fields) {
      if (field.type === "richtext") data[field.name] = cleanHtml(data[field.name] as string);
      if (field.type === "gallery") {
        gallery = data[field.name] as string[];
        delete data[field.name];
      }
      if (field.type === "multirelation") {
        services = data[field.name] as string[];
        delete data[field.name];
      }
      if (field.type === "slug") {
        const fixed = before && resource.fixedSlugs?.includes(before.slug as string);
        data.slug = fixed ? before.slug : slugify((data.slug as string) || (data[resource.titleField] as string));
        if (!data.slug) throw new UserError("Enter a web address using letters or numbers.");
      }
    }
    if (resource.publishable && status) data.status = status;
    if (services) data.services = { [id ? "set" : "connect"]: services.map((serviceId) => ({ id: serviceId })) };

    const title = String(data[resource.titleField] ?? "");
    const saved = await db.$transaction(async (tx) => {
      const table = delegate(resource, tx);
      if (!id && resource.sortable) data.sortOrder = await table.count({ where: { deletedAt: null } });
      const row = id ? await table.update({ where: { id }, data }) : await table.create({ data });
      if (gallery) {
        const owner = { service: "serviceId", equipment: "equipmentId", project: "projectId", newsArticle: "articleId" }[resource.model as "service"];
        await tx.galleryImage.deleteMany({ where: { [owner]: row.id } });
        await tx.galleryImage.createMany({ data: gallery.map((mediaId, sortOrder) => ({ mediaId, sortOrder, [owner]: row.id })) });
      }
      await audit(tx, actor, id ? "update" : "create", resource.singular, row.id, `${id ? "Updated" : "Created"} “${title}”`);
      if (status && before && before.status !== status) {
        await audit(tx, actor, "publication", resource.singular, row.id, `“${title}”: ${before.status} → ${status}`);
      }
      return row;
    });
    updateTag(CONTENT_TAG);
    return saved.id;
  });
}

export async function setStatus(key: string, id: string, status: Status) {
  return run(async () => {
    const { resource, actor } = await authorise(key);
    if (!resource.publishable || !STATUSES.some(([s]) => s === status)) throw new UserError("That status is not available.");
    const before = await existing(resource, id);
    await db.$transaction(async (tx) => {
      await delegate(resource, tx).update({ where: { id }, data: { status } });
      await audit(tx, actor, "publication", resource.singular, id, `“${before[resource.titleField]}”: ${before.status} → ${status}`);
    });
    updateTag(CONTENT_TAG);
    return undefined;
  });
}

export async function deleteRecord(key: string, id: string) {
  return run(async () => {
    const { resource, actor } = await authorise(key);
    const before = await existing(resource, id);
    if (resource.fixedSlugs?.includes(before.slug as string)) throw new UserError("The website depends on this section. Edit it or unpublish it instead.");

    // Soft delete: the row is kept for the record, but frees its web address and its images.
    const data: Record<string, unknown> = { deletedAt: new Date() };
    if (typeof before.slug === "string") data.slug = `${before.slug}--deleted-${id.slice(-6)}`;
    for (const field of resource.fields) if (field.type === "image") data[field.name] = null;

    await db.$transaction(async (tx) => {
      await delegate(resource, tx).update({ where: { id }, data });
      if (resource.fields.some((f) => f.type === "gallery")) {
        await tx.galleryImage.deleteMany({ where: { OR: [{ serviceId: id }, { equipmentId: id }, { projectId: id }, { articleId: id }] } });
      }
      if (resource.model === "equipmentCategory") await tx.equipment.updateMany({ where: { categoryId: id }, data: { categoryId: null } });
      if (resource.model === "projectCategory") await tx.project.updateMany({ where: { categoryId: id }, data: { categoryId: null } });
      if (resource.model === "newsCategory") await tx.newsArticle.updateMany({ where: { categoryId: id }, data: { categoryId: null } });
      await audit(tx, actor, "delete", resource.singular, id, `Deleted “${before[resource.titleField]}”`);
    });
    updateTag(CONTENT_TAG);
    return undefined;
  });
}

export async function moveRecord(key: string, id: string, direction: -1 | 1) {
  return run(async () => {
    const { resource, actor } = await authorise(key);
    if (!resource.sortable) throw new UserError("This list cannot be reordered.");
    const current = await existing(resource, id);
    // Menu links are ordered within their own menu.
    const where = { deletedAt: null, ...(resource.key === "navigation" ? { location: current.location } : {}) };
    const rows = await delegate(resource).findMany({ where, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], select: { id: true } });
    const from = rows.findIndex((r) => r.id === id);
    const to = from + (direction === 1 ? 1 : -1);
    if (to < 0 || to >= rows.length) return undefined;
    [rows[from], rows[to]] = [rows[to], rows[from]];
    await db.$transaction(async (tx) => {
      for (const [sortOrder, row] of rows.entries()) await delegate(resource, tx).update({ where: { id: row.id }, data: { sortOrder } });
      await audit(tx, actor, "reorder", resource.singular, id, `Reordered “${current[resource.titleField]}”`);
    });
    updateTag(CONTENT_TAG);
    return undefined;
  });
}
