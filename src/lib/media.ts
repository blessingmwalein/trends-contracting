/** Public URL helpers. Safe to import from client components. */

/** Pictures that ship with the site live in public/site/; admin uploads are served from the upload folder. */
const root = (key: string) => (key.startsWith("site/") ? "" : "/uploads");

export type MediaLike = { key: string; widths: number[]; alt?: string; title?: string; mimeType?: string };

export const isImage = (media: { mimeType?: string }) => !media.mimeType || media.mimeType.startsWith("image/");

/** `src` for next/image: the loader swaps {w} for the best stored size. */
export function imageSrc(media: MediaLike): string {
  return `${root(media.key)}/${media.key}/{w}.webp?w=${media.widths.join(",")}`;
}

/** A concrete URL, for metadata, previews and documents. */
export function mediaUrl(media: MediaLike, width = 1600): string {
  if (!isImage(media)) return `${root(media.key)}/${media.key}`;
  const best = media.widths.find((w) => w >= width) ?? media.widths[media.widths.length - 1];
  return `${root(media.key)}/${media.key}/${best}.webp`;
}
