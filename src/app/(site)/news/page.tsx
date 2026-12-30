import { FilterGrid } from "@/components/site/filter-grid";
import { ListingHero } from "@/components/site/listing-hero";
import { pageMeta } from "@/lib/metadata";
import { formatDate } from "@/lib/utils";
import { getArticles } from "@/server/queries";

export const metadata = pageMeta({ title: "Newsroom", description: "Company updates from Trends.", path: "/news" });

export default async function NewsPage() {
  const articles = await getArticles();
  return (
    <>
      <ListingHero slug="news" eyebrow="Newsroom" title="Company updates" />
      <div className="container-x py-14">
        <FilterGrid
          search
          emptyText="No updates published yet."
          items={articles.map((a) => ({ id: a.id, href: `/news/${a.slug}`, title: a.title, text: `${formatDate(a.publishedAt)} — ${a.excerpt}`, category: a.category?.name ?? "", media: a.image }))}
        />
      </div>
    </>
  );
}
