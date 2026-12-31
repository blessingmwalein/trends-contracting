import Image from "next/image";
import { notFound } from "next/navigation";
import { BackLink, Card, cardGrid, PageHero, PillLink, SectionHeading } from "@/components/site/ui";
import { imageSrc } from "@/lib/media";
import { pageMeta } from "@/lib/metadata";
import { cn } from "@/lib/utils";
import { getCompany } from "@/server/queries";

export async function generateMetadata({ params }: PageProps<"/companies/[slug]">) {
  const company = await getCompany((await params).slug);
  if (!company) return {};
  return pageMeta({ title: company.seoTitle ?? company.name, description: company.seoDescription ?? company.summary, path: `/companies/${company.slug}`, image: company.image });
}

export default async function CompanyPage({ params }: PageProps<"/companies/[slug]">) {
  const company = await getCompany((await params).slug);
  if (!company) notFound();
  return (
    <>
      <PageHero eyebrow="Trends Africa company" title={company.name} lead={company.summary} media={company.image} />
      <div className="container-x py-14">
        <BackLink href="/companies">All companies</BackLink>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div className="rich-text text-lg text-muted" dangerouslySetInnerHTML={{ __html: company.body }} />
          <div className="self-start rounded-2xl bg-mist p-8">
            {company.logo && (
              <span className="relative block h-20 w-52">
                <Image fill src={imageSrc(company.logo)} alt={company.logo.alt} sizes="220px" className="object-contain object-left" />
              </span>
            )}
            {company.tagline && <p className="mt-4 font-bold">{company.tagline}</p>}
            {company.legalName && <p className="mt-1 text-sm text-muted">{company.legalName}</p>}
            <PillLink href="/contact" className="mt-6">Request a quote</PillLink>
          </div>
        </div>
      </div>
      {company.services.length > 0 && (
        <section className="container-x pb-16">
          <SectionHeading eyebrow="What we do" title="Services" />
          <div className={cn(cardGrid, "mt-8")}>
            {company.services.map((s) => (
              <Card key={s.id} href={`/services/${s.slug}`} title={s.title} text={s.summary} media={s.image} />
            ))}
          </div>
        </section>
      )}
      {company.projects.length > 0 && (
        <section className="bg-charcoal py-16 text-white">
          <div className="container-x">
            <SectionHeading eyebrow="Selected work" title="Projects" />
            <div className={cn(cardGrid, "mt-8")}>
              {company.projects.map((p) => (
                <Card key={p.id} dark href={`/projects/${p.slug}`} title={p.name} text={[p.location, p.summary].filter(Boolean).join(" · ")} media={p.image} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
