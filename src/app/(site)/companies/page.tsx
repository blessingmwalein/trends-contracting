import { ListingHero } from "@/components/site/listing-hero";
import { Card, cardGrid } from "@/components/site/ui";
import { pageMeta } from "@/lib/metadata";
import { getCompanies } from "@/server/queries";

export const metadata = pageMeta({ title: "Our companies", description: "The companies of Trends Africa.", path: "/companies" });

export default async function CompaniesPage() {
  const companies = await getCompanies();
  return (
    <>
      <ListingHero slug="companies" eyebrow="Trends Africa" title="Our companies" />
      <div className="container-x py-16">
        <div className={cardGrid}>
          {companies.map((c) => (
            <Card key={c.id} href={`/companies/${c.slug}`} title={c.name} text={c.summary} media={c.image} />
          ))}
        </div>
      </div>
    </>
  );
}
