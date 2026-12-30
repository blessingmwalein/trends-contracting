"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { mediaUrl } from "@/lib/media";
import { run } from "./action-utils";
import { audit } from "./audit";
import { db } from "./db";
import { assertPermission, getActor, UserError } from "./guard";
import { CONTENT_TAG } from "./queries";
import { deletePrefix } from "./storage";

export type MediaOption = { id: string; title: string; alt: string; url: string; document: boolean };

/** For the image picker. */
export async function listMedia(query: string, page: number, ids?: string[]) {
  return run(async () => {
    const actor = await getActor();
    if (!actor?.permissions.some((p) => ["content.manage", "media.manage", "settings.manage"].includes(p))) {
      throw new UserError("You do not have permission to view media.");
    }
    const search = query.trim().slice(0, 100);
    const where = ids
      ? { id: { in: ids.slice(0, 100) } }
      : search
        ? { OR: (["title", "alt", "filename"] as const).map((f) => ({ [f]: { contains: search, mode: "insensitive" as const } })) }
        : {};
    const take = ids ? 100 : 24;
    const [rows, total] = await Promise.all([
      db.mediaAsset.findMany({ where, orderBy: { createdAt: "desc" }, skip: ids ? 0 : Math.max(0, page) * take, take }),
      db.mediaAsset.count({ where }),
    ]);
    const items: MediaOption[] = rows.map((m) => ({
      id: m.id,
      title: m.title || m.filename,
      alt: m.alt,
      url: mediaUrl(m, 480),
      document: !m.mimeType.startsWith("image/"),
    }));
    return { items, pages: Math.max(1, Math.ceil(total / take)) };
  });
}

export async function updateMedia(id: string, title: string, alt: string) {
  return run(async () => {
    const actor = await assertPermission("media.manage");
    const data = z.object({ title: z.string().trim().max(160), alt: z.string().trim().max(250) }).parse({ title, alt });
    await db.$transaction(async (tx) => {
      await tx.mediaAsset.update({ where: { id }, data });
      await audit(tx, actor, "update", "Media", id, `Edited details of “${data.title}”`);
    });
    updateTag(CONTENT_TAG);
    return undefined;
  });
}

/** Where a file is used; an empty list means it is safe to delete. */
export async function mediaUsage(id: string): Promise<string[]> {
  const row = await db.mediaAsset.findUnique({
    where: { id },
    include: {
      gallery: { include: { service: true, equipment: true, project: true, article: true } },
      pages: true, heroSlides: true, banners: true, companyImages: true, companyLogos: true,
      services: true, equipment: true, projects: true, articles: true, team: true, clients: true,
    },
  });
  if (!row) return [];
  const settings = await db.siteSetting.findMany({ where: { value: id } });
  return [
    ...row.pages.map((x) => `Page section: ${x.title}`),
    ...row.heroSlides.map((x) => `Hero slide: ${x.heading}`),
    ...row.banners.map((x) => `Call to action: ${x.heading}`),
    ...[...row.companyImages, ...row.companyLogos].map((x) => `Company: ${x.name}`),
    ...row.services.map((x) => `Service: ${x.title}`),
    ...row.equipment.map((x) => `Equipment: ${x.name}`),
    ...row.projects.map((x) => `Project: ${x.name}`),
    ...row.articles.map((x) => `Article: ${x.title}`),
    ...row.team.map((x) => `Team: ${x.name}`),
    ...row.clients.map((x) => `Client: ${x.name}`),
    ...row.gallery.map((g) =>
      g.siteGallery ? "Website gallery" : `Gallery: ${g.service?.title ?? g.equipment?.name ?? g.project?.name ?? g.article?.title ?? ""}`,
    ),
    ...settings.map((s) => `Website setting: ${s.key}`),
  ];
}

export async function deleteMedia(id: string) {
  return run(async () => {
    const actor = await assertPermission("media.manage");
    const uses = await mediaUsage(id);
    if (uses.length) throw new UserError(`This file is still used by ${uses.slice(0, 3).join("; ")}${uses.length > 3 ? ` and ${uses.length - 3} more` : ""}.`);
    const row = await db.$transaction(async (tx) => {
      const removed = await tx.mediaAsset.delete({ where: { id } });
      await audit(tx, actor, "delete", "Media", id, `Deleted ${removed.filename}`);
      return removed;
    });
    await deletePrefix(row.key).catch(() => {});
    updateTag(CONTENT_TAG);
    return undefined;
  });
}

export async function saveSiteGallery(ids: string[]) {
  return run(async () => {
    const actor = await assertPermission("content.manage");
    const list = z.array(z.string().max(40)).max(200).parse(ids);
    await db.$transaction(async (tx) => {
      await tx.galleryImage.deleteMany({ where: { siteGallery: true } });
      await tx.galleryImage.createMany({ data: list.map((mediaId, sortOrder) => ({ mediaId, sortOrder, siteGallery: true })) });
      await audit(tx, actor, "update", "Website gallery", null, `Saved ${list.length} gallery images`);
    });
    updateTag(CONTENT_TAG);
    return undefined;
  });
}
