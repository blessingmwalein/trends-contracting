import { Gallery } from "@/components/site/gallery";
import { PageHero } from "@/components/site/ui";
import { pageMeta } from "@/lib/metadata";
import { getSiteGallery } from "@/server/queries";

export const metadata = pageMeta({ title: "Gallery", description: "Photographs of Trends plant, people and projects.", path: "/gallery" });

export default async function GalleryPage() {
  const images = await getSiteGallery();
  return (
    <>
      <PageHero eyebrow="On site" title="Gallery" />
      {images.length ? <Gallery images={images.map((g) => ({ ...g.media, id: g.id }))} /> : <p className="container-x py-16 text-muted">Photos are coming soon.</p>}
    </>
  );
}
