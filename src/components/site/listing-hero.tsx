import { getPage } from "@/server/queries";
import { PageHero } from "./ui";

/** Header of a listing page. Text and picture come from "Page text" in the admin; the props are the fallback. */
export async function ListingHero({ slug, eyebrow, title, lead }: { slug: string; eyebrow: string; title: string; lead?: string }) {
  const page = await getPage(slug);
  return <PageHero eyebrow={page?.eyebrow ?? eyebrow} title={page?.title ?? title} lead={page?.lead ?? lead} media={page?.image} />;
}
