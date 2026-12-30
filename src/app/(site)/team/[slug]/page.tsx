import { notFound } from "next/navigation";
import { BackLink, Photo, PillLink, SectionHeading } from "@/components/site/ui";
import { pageMeta } from "@/lib/metadata";
import { getTeam } from "@/server/queries";

const find = async (slug: string) => (await getTeam()).find((m) => m.slug === slug);

export async function generateMetadata({ params }: PageProps<"/team/[slug]">) {
  const member = await find((await params).slug);
  if (!member) return {};
  return pageMeta({ title: member.name, description: `${member.name}, ${member.position}`, path: `/team/${member.slug}`, image: member.image });
}

export default async function MemberPage({ params }: PageProps<"/team/[slug]">) {
  const member = await find((await params).slug);
  if (!member) notFound();
  return (
    <div className="container-x py-12">
      <BackLink href="/team">All team members</BackLink>
      <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,24rem)_1fr] md:gap-16">
        <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-mist">
          <Photo media={member.image} sizes="(min-width: 768px) 24rem, 100vw" priority />
        </div>
        <div>
          <SectionHeading as="h1" eyebrow={member.department} title={member.name} />
          <p className="mt-4 text-xl font-bold text-accent-strong">{member.position}</p>
          {member.bio && <div className="rich-text mt-6 max-w-2xl text-muted" dangerouslySetInnerHTML={{ __html: member.bio }} />}
          {member.qualifications.length > 0 && (
            <>
              <h2 className="mt-8 text-lg font-bold">Qualifications</h2>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-muted">
                {member.qualifications.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </>
          )}
          <PillLink href="/contact" className="mt-8">Talk to our team</PillLink>
        </div>
      </div>
    </div>
  );
}
