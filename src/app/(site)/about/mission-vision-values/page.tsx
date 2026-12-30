import { PageHero, PillLink, SectionHeading } from "@/components/site/ui";
import { pageMeta } from "@/lib/metadata";
import { getPage, getValues } from "@/server/queries";

export async function generateMetadata() {
  const page = await getPage("mission-vision-values");
  return pageMeta({ title: page?.seoTitle ?? "Mission, vision and values", description: page?.seoDescription ?? page?.lead, path: "/about/mission-vision-values", image: page?.image });
}

export default async function MissionPage() {
  const [page, vision, mission, values] = await Promise.all([getPage("mission-vision-values"), getPage("vision"), getPage("mission"), getValues()]);
  return (
    <>
      <PageHero eyebrow={page?.eyebrow} title={page?.title ?? "Mission, vision & values"} lead={page?.lead} media={page?.image} />
      {page && <div className="container-x py-14"><div className="rich-text max-w-3xl text-lg text-muted" dangerouslySetInnerHTML={{ __html: page.body }} /></div>}
      <section className="container-x grid gap-6 pb-16 md:grid-cols-2">
        {[vision, mission].map(
          (block) =>
            block && (
              <div key={block.id} className="rounded-2xl bg-charcoal p-9 text-white">
                <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-accent">{block.title}</h2>
                <div className="rich-text mt-4 text-2xl font-bold leading-snug" dangerouslySetInnerHTML={{ __html: block.body }} />
              </div>
            ),
        )}
      </section>
      <section className="bg-mist py-16">
        <div className="container-x">
          <SectionHeading eyebrow="Our values" title="What we stand for" />
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {values.filter((v) => v.kind === "VALUE").map((v, i) => (
              <li key={v.id} className="reveal border-t border-line pt-5">
                <span className="text-sm font-bold text-accent-strong">0{i + 1}</span>
                <h3 className="mt-2 text-xl font-bold">{v.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{v.description}</p>
              </li>
            ))}
          </ol>
          <PillLink href="/contact" className="mt-10">Request a quote</PillLink>
        </div>
      </section>
    </>
  );
}
