import { revalidateTag } from "next/cache";
import { siteUrl } from "@/lib/utils";
import { audit } from "@/server/audit";
import { db } from "@/server/db";
import { getActor } from "@/server/guard";
import { IMAGE_TYPES, MAX_DOCUMENT_BYTES, MAX_IMAGE_BYTES, storeUpload } from "@/server/media-processing";
import { CONTENT_TAG } from "@/server/queries";
import { deletePrefix } from "@/server/storage";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

/** Receives one file as the request body, checks it, makes the web sizes and records it. */
export async function POST(request: Request) {
  // The session cookie is sent automatically, so refuse requests started by another site.
  if (request.headers.get("origin") !== new URL(siteUrl()).origin) return fail("Upload refused.", 403);
  const actor = await getActor();
  if (!actor?.permissions.includes("media.manage")) return fail("You do not have permission to upload files.", 403);

  const query = new URL(request.url).searchParams;
  const filename = (query.get("filename") ?? "").trim().slice(0, 200);
  const replaceId = query.get("replaceId");
  const type = request.headers.get("content-type") ?? "";
  const document = type === "application/pdf";
  if (!filename) return fail("The file has no name.");
  if (!document && !IMAGE_TYPES.includes(type)) return fail("Only JPEG, PNG, WebP, AVIF and PDF files can be uploaded.");

  const limit = document ? MAX_DOCUMENT_BYTES : MAX_IMAGE_BYTES;
  const tooLarge = `That file is too large (limit ${limit / 1024 / 1024} MB).`;
  if (Number(request.headers.get("content-length")) > limit) return fail(tooLarge, 413);
  const data = Buffer.from(await request.arrayBuffer());
  if (!data.length || data.length > limit) return fail(tooLarge, 413);

  const previous = replaceId ? await db.mediaAsset.findUnique({ where: { id: replaceId } }) : null;
  if (replaceId && !previous) return fail("The image being replaced no longer exists.", 404);
  if (previous && previous.mimeType.startsWith("image/") === document) return fail("Replace an image with an image, or a document with a document.");

  let stored;
  try {
    // Only the resized copies are written; the original, which may carry GPS data, is never saved.
    stored = await storeUpload(data, type);
  } catch (error) {
    console.error(error);
    return fail(error instanceof Error && !("code" in error) ? error.message : "That file could not be processed.");
  }

  const row = await db.$transaction(async (tx) => {
    const saved = previous
      ? await tx.mediaAsset.update({ where: { id: previous.id }, data: { ...stored, filename } })
      : await tx.mediaAsset.create({ data: { ...stored, filename, title: filename.replace(/\.[^.]+$/, "") } });
    await audit(tx, actor, previous ? "update" : "create", "Media", saved.id, `${previous ? "Replaced" : "Uploaded"} ${filename}`);
    return saved;
  });
  if (previous) await deletePrefix(previous.key).catch(() => {});
  revalidateTag(CONTENT_TAG, { expire: 0 });
  return Response.json({ id: row.id });
}
