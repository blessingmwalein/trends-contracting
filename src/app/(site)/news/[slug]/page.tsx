import { notFound } from "next/navigation";
import { Gallery } from "@/components/site/gallery";
import { BackLink, Eyebrow, NewsRows, Photo } from "@/components/site/ui";
import { mediaUrl } from "@/lib/media";
import { pageMeta } from "@/lib/metadata";
import { formatDate, siteUrl } from "@/lib/utils";
import { getArticle, getArticles } from "@/server/queries";

export async function generateMetadata({ params }: PageProps<"/news/[slug]">) {
  const article = await getArticle((await params).slug);
  if (!article) return {};
  return pageMeta({ title: article.seoTitle ?? article.title, description: article.seoDescription ?? article.excerpt, path: `/news/${article.slug}`, image: article.image });
}

export default async function ArticlePage({ params }: PageProps<"/news/[slug]">) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  const others = (await getArticles()).filter((a) => a.id !== article.id).slice(0, 3);
  const schema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    datePublished: new Date(article.publishedAt).toISOString(),
    dateModified: new Date(article.updatedAt).toISOString(),
    image: article.image ? [new URL(mediaUrl(article.image), siteUrl()).href] : undefined,
    mainEntityOfPage: `${siteUrl()}/news/${article.slug}`,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <article className="mx-auto max-w-3xl px-5 py-12">
        <BackLink href="/news">All updates</BackLink>
        <Eyebrow className="mb-4 mt-8">
          {article.category?.name ?? "News"} · {formatDate(article.publishedAt)}
        </Eyebrow>
        <h1 className="text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.1] tracking-[-0.03em]">{article.title}</h1>
        {article.image && (
          <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-2xl">
            <Photo media={article.image} sizes="(min-width: 800px) 46rem, 100vw" priority />
          </div>
        )}
        <div className="rich-text mt-8 text-lg text-muted" dangerouslySetInnerHTML={{ __html: article.body }} />
      </article>
      <Gallery heading="Photos" images={article.gallery.map((g) => ({ ...g.media, id: g.id }))} />
      {others.length > 0 && (
        <section className="container-x py-12">
          <h2 className="mb-4 text-2xl font-bold">More updates</h2>
          <NewsRows articles={others} />
        </section>
      )}
    </>
  );
}
