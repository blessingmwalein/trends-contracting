import type { Metadata } from "next";
import { FilterGrid } from "@/components/site/filter-grid";
import { Hero } from "@/components/site/hero";
import { Card, cardGrid, Eyebrow, FaqList, NewsRows, Photo, PillLink, SectionHeading } from "@/components/site/ui";
import { cn } from "@/lib/utils";
import { getArticles, getBanner, getEquipmentList, getFaqs, getHeroSlides, getPage, getProjects, getServices, getStats } from "@/server/queries";

export const metadata: Metadata = { alternates: { canonical: "/" } };

async function Banner({ slug, align = "left" }: { slug: string; align?: "left" | "right" }) {
  const banner = await getBanner(slug);
  if (!banner) return null;
  return (
    <section className="relative flex min-h-[26rem] items-end overflow-hidden bg-charcoal text-white md:min-h-[29rem]">
      <Photo media={banner.image} sizes="100vw" />
      <span aria-hidden className={cn("absolute inset-0 from-black/85 via-black/45 to-black/10", align === "left" ? "bg-gradient-to-r" : "bg-gradient-to-l")} />
      <div className={cn("container-x relative flex flex-col py-12", align === "left" ? "items-start" : "items-end text-right")}>
        {banner.eyebrow && <Eyebrow className="mb-3">{banner.eyebrow}</Eyebrow>}
        <h2 className="max-w-[13ch] text-[clamp(2.5rem,5vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.035em]">
          {banner.heading}
          <span className="text-accent">.</span>
        </h2>
        <PillLink href={banner.buttonHref} className="mt-7">
          {banner.buttonLabel}
        </PillLink>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const [slides, story, stats, services, equipment, projects, articles, faqs] = await Promise.all([
    getHeroSlides(),
    getPage("home-story"),
    getStats(),
    getServices(),
    getEquipmentList(),
    getProjects(),
    getArticles(),
    getFaqs(),
  ]);
  const featured = <T extends { featured: boolean }>(list: T[], count: number) => {
    const picked = list.filter((x) => x.featured);
    return (picked.length ? picked : list).slice(0, count);
  };

  return (
    <>
      <Hero slides={slides} />

      {story && (
        <section className="relative overflow-hidden bg-charcoal text-white">
          <Photo media={story.image} sizes="100vw" alt="" />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/20 max-md:bg-black/75" />
          <div className="container-x relative py-16 md:py-20">
            <div className="max-w-md">
              <h2 className="text-[clamp(2.75rem,4.8vw,4.2rem)] font-bold leading-none tracking-[-0.035em]">{story.title}</h2>
              <span aria-hidden className="mt-6 block h-0.5 w-10 bg-accent" />
              {story.eyebrow && <p className="mt-5 text-lg text-accent">{story.eyebrow}</p>}
              <div className="rich-text mt-4" dangerouslySetInnerHTML={{ __html: story.body }} />
              {stats.length > 0 && (
                <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-white/20 pt-5">
                  {stats.map((s) => (
                    <div key={s.id} className="flex flex-col-reverse justify-end">
                      <dt className="mt-1 text-xs text-white/75">{s.label}</dt>
                      <dd className="text-3xl font-bold text-accent">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="container-x py-16 md:py-20">
        <SectionHeading eyebrow="Our capabilities" title="Our services" />
        <div className={cn(cardGrid, "mt-8")}>
          {featured(services, 6).map((s) => (
            <Card key={s.id} href={`/services/${s.slug}`} title={s.title} text={s.summary} media={s.image} />
          ))}
        </div>
        {services.length > 6 && (
          <PillLink href="/services" className="mt-10">
            All services
          </PillLink>
        )}
      </section>

      <Banner slug="home-fleet" />

      <section className="container-x py-16 md:py-20">
        <SectionHeading eyebrow="Fleet directory" title="Plant & equipment" className="mb-8" />
        <FilterGrid
          items={featured(equipment, 6).map((e) => ({ id: e.id, href: `/equipment/${e.slug}`, title: e.name, text: e.summary, category: e.category?.name ?? "", categoryOrder: e.category?.sortOrder, media: e.image }))}
        />
      </section>

      {projects.length > 0 && (
        <section className="bg-charcoal py-16 text-white md:py-20">
          <div className="container-x">
            <SectionHeading eyebrow="Selected work" title="Projects in Zimbabwe" />
            <div className={cn(cardGrid, "mt-8")}>
              {featured(projects, 3).map((p) => (
                <Card key={p.id} dark href={`/projects/${p.slug}`} title={p.name} text={[p.location, p.summary].filter(Boolean).join(" · ")} media={p.image} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Banner slug="home-project" align="right" />

      {articles.length > 0 && (
        <section className="container-x py-16 md:py-20">
          <SectionHeading eyebrow="Newsroom" title="Company updates" className="mb-6" />
          <NewsRows articles={articles.slice(0, 3)} />
          <PillLink href="/news" className="mt-8">
            All updates
          </PillLink>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="bg-mist py-16 md:py-20">
          <div className="container-x">
            <SectionHeading eyebrow="Before you hire" title="Frequently asked questions" className="mb-6" />
            <FaqList faqs={faqs.filter((f) => f.featured).slice(0, 4)} />
          </div>
        </section>
      )}
    </>
  );
}
