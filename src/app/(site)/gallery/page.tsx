import { Gallery } from "@/components/site/gallery";
import { ListingHero } from "@/components/site/listing-hero";
import { pageMeta } from "@/lib/metadata";
import { getSiteGallery } from "@/server/queries";

export const metadata = pageMeta({ title: "Gallery", description: "Photographs of Trends plant, people and projects.", path: "/gallery" });

export default async function GalleryPage() {
  const images = await getSiteGallery();
  return (
    <>
      <ListingHero slug="gallery" eyebrow="On site" title="Gallery" />
      {images.length ? <Gallery images={images.map((g) => ({ ...g.media, id: g.id }))} /> : <p className="container-x py-16 text-muted">Photos are coming soon.</p>}
    </>
  );
}
