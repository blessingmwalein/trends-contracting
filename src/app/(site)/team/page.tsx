import { ListingHero } from "@/components/site/listing-hero";
import { Card, SectionHeading } from "@/components/site/ui";
import { pageMeta } from "@/lib/metadata";
import { getTeam } from "@/server/queries";

export const metadata = pageMeta({ title: "Our team", description: "The people behind Trends.", path: "/team" });

export default async function TeamPage() {
  const team = await getTeam();
  const departments = [...new Set(team.map((m) => m.department))];
  return (
    <>
      <ListingHero slug="team" eyebrow="Our people" title="Our team" />
      <div className="container-x space-y-16 py-14">
        {departments.map((department) => (
          <section key={department}>
            <SectionHeading eyebrow="Department" title={department} />
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
              {team
                .filter((m) => m.department === department)
                .map((m) => (
                  <Card key={m.id} href={`/team/${m.slug}`} title={m.name} text={m.position} media={m.image} portrait sizes="(min-width: 1280px) 22vw, 45vw" />
                ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
