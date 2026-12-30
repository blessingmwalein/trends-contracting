import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Gallery } from "@/components/site/gallery";
import { Card, cardGrid, DetailIntro, PillLink, SectionHeading } from "@/components/site/ui";
import { pageMeta } from "@/lib/metadata";
import { cn } from "@/lib/utils";
import { getService } from "@/server/queries";

export async function generateMetadata({ params }: PageProps<"/services/[slug]">) {
  const service = await getService((await params).slug);
  if (!service) return {};
  return pageMeta({ title: service.seoTitle ?? service.title, description: service.seoDescription ?? service.summary, path: `/services/${service.slug}`, image: service.image });
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const service = await getService((await params).slug);
  if (!service) notFound();
  const [featured, ...related] = service.projects;
  return (
    <>
      <DetailIntro back={{ href: "/services", label: "All services" }} eyebrow={service.company?.name ?? "Trends Zimbabwe"} title={service.title} media={service.image}>
        <p className="mt-6 max-w-xl text-muted">{service.summary}</p>
        {service.body && <div className="rich-text mt-4 max-w-xl text-muted" dangerouslySetInnerHTML={{ __html: service.body }} />}
        {service.quoteHint && (
          <>
            <h2 className="mt-7 text-2xl font-bold">For an accurate quote</h2>
            <p className="mt-2">{service.quoteHint}</p>
          </>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-5">
          <PillLink href={`/contact?service=${service.slug}`}>Request a quote</PillLink>
          <Link href="/equipment" className="font-bold hover:text-accent-strong">
            View fleet →
          </Link>
        </div>
      </DetailIntro>
      {featured && (
        <div className="container-x pb-14">
          <Link href={`/projects/${featured.slug}`} className="group inline-flex items-center gap-3 font-bold">
            Featured project · {featured.name}
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-white transition-transform group-hover:rotate-45">
              <ArrowUpRight aria-hidden className="size-4" />
            </span>
          </Link>
        </div>
      )}
      <Gallery heading="Gallery" images={service.gallery.map((g) => ({ ...g.media, id: g.id }))} />
      {related.length > 0 && (
        <section className="container-x py-12">
          <SectionHeading eyebrow="More work" title="Related projects" />
          <div className={cn(cardGrid, "mt-8")}>
            {related.map((p) => (
              <Card key={p.id} href={`/projects/${p.slug}`} title={p.name} text={[p.location, p.summary].filter(Boolean).join(" · ")} media={p.image} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
