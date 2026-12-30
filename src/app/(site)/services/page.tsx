import { FilterGrid } from "@/components/site/filter-grid";
import { PageHero } from "@/components/site/ui";
import { pageMeta } from "@/lib/metadata";
import { getCompanies, getServices } from "@/server/queries";

export async function generateMetadata() {
  const services = await getServices();
  return pageMeta({ title: "Our services", description: services.map((s) => s.title).join(", "), path: "/services", image: services[0]?.image });
}

export default async function ServicesPage() {
  const [services, companies] = await Promise.all([getServices(), getCompanies()]);
  const companyName = new Map(companies.map((c) => [c.id, c.name]));
  return (
    <>
      <PageHero eyebrow="Our capabilities" title="Our services" media={services[0]?.image} />
      <div className="container-x py-14">
        <FilterGrid
          search
          items={services.map((s) => ({ id: s.id, href: `/services/${s.slug}`, title: s.title, text: s.summary, category: companyName.get(s.companyId ?? "") ?? "", media: s.image }))}
        />
      </div>
    </>
  );
}
