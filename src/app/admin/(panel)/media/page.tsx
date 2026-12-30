import { PageTitle } from "@/components/admin/bits";
import { MediaLibrary } from "@/components/admin/media-library";
import { mediaUrl } from "@/lib/media";
import { formatDate } from "@/lib/utils";
import { db } from "@/server/db";
import { requirePermission } from "@/server/guard";

export const metadata = { title: "Media library" };

export default async function MediaPage({ searchParams }: PageProps<"/admin/media">) {
  await requirePermission("media.manage");
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.slice(0, 100) : "";
  const kind = params.kind === "image" || params.kind === "document" ? params.kind : "";
  const page = Math.max(1, Number(params.page) || 1);
  const take = 36;
  const where = {
    ...(q ? { OR: (["title", "alt", "filename"] as const).map((f) => ({ [f]: { contains: q, mode: "insensitive" as const } })) } : {}),
    ...(kind ? { mimeType: { startsWith: kind === "image" ? "image/" : "application/" } } : {}),
  };
  const [items, total] = await Promise.all([
    db.mediaAsset.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * take, take }),
    db.mediaAsset.count({ where }),
  ]);
  return (
    <>
      <PageTitle title="Media library" description={`${total} file${total === 1 ? "" : "s"}`} />
      <MediaLibrary
        q={q}
        kind={kind}
        page={page}
        pages={Math.max(1, Math.ceil(total / take))}
        items={items.map((m) => ({
          id: m.id,
          filename: m.filename,
          title: m.title,
          alt: m.alt,
          url: mediaUrl(m, 480),
          full: mediaUrl(m, 2400),
          document: !m.mimeType.startsWith("image/"),
          info: [m.width && `${m.width} × ${m.height}px`, `${Math.max(1, Math.round(m.size / 1024))} KB`, m.mimeType, formatDate(m.createdAt)].filter(Boolean).join(" · "),
        }))}
      />
    </>
  );
}
