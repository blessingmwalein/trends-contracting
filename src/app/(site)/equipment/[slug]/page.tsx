import { notFound } from "next/navigation";
import { Gallery } from "@/components/site/gallery";
import { DetailIntro, PillLink } from "@/components/site/ui";
import { pageMeta } from "@/lib/metadata";
import { getEquipment } from "@/server/queries";

export async function generateMetadata({ params }: PageProps<"/equipment/[slug]">) {
  const item = await getEquipment((await params).slug);
  if (!item) return {};
  return pageMeta({ title: item.seoTitle ?? item.name, description: item.seoDescription ?? item.summary, path: `/equipment/${item.slug}`, image: item.image });
}

export default async function EquipmentItemPage({ params }: PageProps<"/equipment/[slug]">) {
  const item = await getEquipment((await params).slug);
  if (!item) notFound();
  const specs = (Array.isArray(item.specs) ? item.specs : []) as { label: string; value: string }[];
  return (
    <>
      <DetailIntro back={{ href: "/equipment", label: "All equipment" }} eyebrow={item.category?.name ?? "Plant & equipment"} title={item.name} media={item.image}>
        <p className="mt-6 max-w-xl text-muted">{item.summary}</p>
        {item.body && <div className="rich-text mt-4 max-w-xl text-muted" dangerouslySetInnerHTML={{ __html: item.body }} />}
        {specs.length > 0 && (
          <dl className="mt-6 max-w-xl border-t border-line">
            {specs.map((s) => (
              <div key={s.label} className="flex justify-between gap-6 border-b border-line py-3 text-sm">
                <dt className="text-muted">{s.label}</dt>
                <dd className="text-right font-bold">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {item.availability && <p className="mt-4 font-bold">Availability: {item.availability}</p>}
        <PillLink href={`/contact?equipment=${item.slug}`} className="mt-8">
          Enquire about this machine
        </PillLink>
      </DetailIntro>
      <Gallery heading="Gallery" images={item.gallery.map((g) => ({ ...g.media, id: g.id }))} />
    </>
  );
}
