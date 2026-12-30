import { PageTitle } from "@/components/admin/bits";
import { SiteGalleryForm } from "@/components/admin/site-gallery-form";
import { db } from "@/server/db";
import { requirePermission } from "@/server/guard";

export const metadata = { title: "Gallery page" };

export default async function GalleryAdminPage() {
  await requirePermission("content.manage");
  const images = await db.galleryImage.findMany({ where: { siteGallery: true }, orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageTitle title="Gallery page" description="Choose and order the photos shown on the public gallery." />
      <SiteGalleryForm initial={images.map((i) => i.mediaId)} />
    </>
  );
}
