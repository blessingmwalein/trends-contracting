import type { Metadata } from "next";
import { mediaUrl, type MediaLike } from "./media";

/** Title, description, canonical URL and Open Graph data for one page. */
export function pageMeta(input: { title: string; description?: string | null; path: string; image?: MediaLike | null }): Metadata {
  const description = input.description?.slice(0, 200) || undefined;
  return {
    title: input.title,
    description,
    alternates: { canonical: input.path },
    openGraph: {
      title: input.title,
      description,
      url: input.path,
      images: input.image ? [{ url: mediaUrl(input.image, 1600), alt: input.image.alt }] : undefined,
    },
  };
}
