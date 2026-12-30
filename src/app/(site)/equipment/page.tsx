import { FilterGrid } from "@/components/site/filter-grid";
import { PageHero } from "@/components/site/ui";
import { pageMeta } from "@/lib/metadata";
import { getEquipmentList } from "@/server/queries";

export async function generateMetadata() {
  const list = await getEquipmentList();
  return pageMeta({ title: "Plant & equipment", description: `Fleet directory: ${list.map((e) => e.name).join(", ")}.`, path: "/equipment", image: list[0]?.image });
}

export default async function EquipmentPage() {
  const list = await getEquipmentList();
  return (
    <>
      <PageHero eyebrow="Fleet directory" title="Plant & equipment" media={list[0]?.image} />
      <div className="container-x py-14">
        <FilterGrid
          search
          emptyText="Equipment listings are being updated. Contact us about availability."
          items={list.map((e) => ({ id: e.id, href: `/equipment/${e.slug}`, title: e.name, text: e.summary, category: e.category?.name ?? "", categoryOrder: e.category?.sortOrder, media: e.image }))}
        />
      </div>
    </>
  );
}
