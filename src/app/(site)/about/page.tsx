import Image from "next/image";
import { Card, cardGrid, PageHero, PillLink, SectionHeading } from "@/components/site/ui";
import { imageSrc } from "@/lib/media";
import { pageMeta } from "@/lib/metadata";
import { cn } from "@/lib/utils";
import { getClients, getCompanies, getPage, getStats, getTeam, getTestimonials, getValues } from "@/server/queries";

export async function generateMetadata() {
  const page = await getPage("about");
  return pageMeta({ title: page?.seoTitle ?? "About us", description: page?.seoDescription ?? page?.lead, path: "/about", image: page?.image });
}

export default async function AboutPage() {
  const [page, story, stats, companies, values, team, testimonials, clients] = await Promise.all([
    getPage("about"),
    getPage("home-story"),
    getStats(),
    getCompanies(),
    getValues(),
    getTeam(),
    getTestimonials(),
    getClients(),
  ]);
  const steps = values.filter((v) => v.kind === "PROCESS");
  const leaders = team.filter((m) => m.department === "Executive Leadership");

  return (
    <>
      <PageHero eyebrow={page?.eyebrow} title={page?.title ?? "About us"} lead={page?.lead} media={page?.image} />

      <section className="container-x grid gap-12 py-16 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <SectionHeading eyebrow="Company introduction" title="Who we are" />
          {page && <div className="rich-text mt-6 text-muted" dangerouslySetInnerHTML={{ __html: page.body }} />}
        </div>
        <div className="self-start rounded-2xl bg-mist p-8">
          <h3 className="text-xl font-bold">{story?.title ?? "Our story"}</h3>
          {story && <div className="rich-text mt-3 text-muted" dangerouslySetInnerHTML={{ __html: story.body }} />}
          <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-5">
            {stats.map((s) => (
              <div key={s.id} className="flex flex-col-reverse justify-end">
                <dt className="text-xs text-muted">{s.label}</dt>
                <dd className="text-3xl font-bold text-accent-strong">{s.value}</dd>
              </div>
            ))}
          </dl>
          <PillLink href="/about/mission-vision-values" className="mt-8">
            Mission, vision & values
          </PillLink>
        </div>
      </section>

      {steps.length > 0 && (
        <section className="bg-charcoal py-16 text-white">
          <div className="container-x">
            <SectionHeading eyebrow="Working approach" title="Our working plan" />
            <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, i) => (
                <li key={step.id} className="reveal border-t border-white/20 pt-5">
                  <span className="text-sm font-bold text-accent">0{i + 1}</span>
                  <h3 className="mt-2 text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {companies.length > 0 && (
        <section className="container-x py-16">
          <SectionHeading eyebrow="Trends Africa" title="Our companies" />
          <div className={cn(cardGrid, "mt-8")}>
            {companies.map((c) => (
              <Card key={c.id} href={`/companies/${c.slug}`} title={c.name} text={c.summary} media={c.image} />
            ))}
          </div>
        </section>
      )}

      {leaders.length > 0 && (
        <section className="bg-mist py-16">
          <div className="container-x">
            <SectionHeading eyebrow="Leadership" title="Management" />
            <div className={cn(cardGrid, "mt-8")}>
              {leaders.map((m) => (
                <Card key={m.id} href={`/team/${m.slug}`} title={m.name} text={m.position} media={m.image} portrait />
              ))}
            </div>
            <PillLink href="/team" className="mt-10">
              Meet the whole team
            </PillLink>
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="container-x py-16">
          <SectionHeading eyebrow="Testimonials" title="What clients say" />
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.id} className="flex flex-col rounded-2xl border border-line p-7">
                <blockquote className="grow leading-relaxed text-muted">“{t.quote}”</blockquote>
                <figcaption className="mt-5 border-t border-line pt-4">
                  <span className="block font-bold">{t.author}</span>
                  <span className="text-xs text-muted">{t.context}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {clients.length > 0 && (
        <section className="container-x pb-16">
          <SectionHeading eyebrow="Who we work with" title="Our clients" />
          <ul className="mt-8 flex flex-wrap items-center gap-4">
            {clients.map((c) => (
              <li key={c.id} className="relative grid h-24 w-36 place-items-center rounded-xl border border-line bg-white p-3">
                {c.logo ? <Image fill src={imageSrc(c.logo)} alt={c.name} sizes="150px" className="object-contain p-3" /> : <span className="font-bold">{c.name}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
