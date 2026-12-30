import { getObject } from "@/server/storage";

// Only the names this application generates are served.
const ALLOWED = /^(media\/[0-9a-f-]{36}\/\d{1,5}\.webp|documents\/[0-9a-f-]{36}\.pdf)$/;

/** Files added after the build are not served from public/, so uploads are read from disk here. */
export async function GET(_request: Request, { params }: RouteContext<"/uploads/[...path]">) {
  const key = (await params).path.join("/");
  if (!ALLOWED.test(key)) return new Response("Not found", { status: 404 });
  const body = await getObject(key).catch(() => null);
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": key.endsWith(".pdf") ? "application/pdf" : "image/webp",
      // A replaced file gets a new name, so the old address can be cached for good.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
