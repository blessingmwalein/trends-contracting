import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/site/gallery";
import { DetailIntro, PillLink } from "@/components/site/ui";
import { pageMeta } from "@/lib/metadata";
import { formatDate, humanise } from "@/lib/utils";
import { getProject } from "@/server/queries";

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">) {
  const project = await getProject((await params).slug);
  if (!project) return {};
  return pageMeta({ title: project.seoTitle ?? project.name, description: project.seoDescription ?? project.summary, path: `/projects/${project.slug}`, image: project.image });
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = await getProject((await params).slug);
  if (!project) notFound();
  // A date of 1 January means only the year is known.
  const date = project.completionDate ? new Date(project.completionDate) : null;
  const completed = date && (date.getUTCMonth() === 0 && date.getUTCDate() === 1 ? String(date.getUTCFullYear()) : formatDate(date));
  const facts = [
    ["Client", project.client],
    ["Location", project.location],
    ["Status", project.stage === "UNSPECIFIED" ? null : humanise(project.stage)],
    ["Completed", completed],
    ["Delivered by", project.company?.name],
  ].filter((f): f is [string, string] => !!f[1]);

  return (
    <>
      <DetailIntro back={{ href: "/projects", label: "All projects" }} eyebrow={project.category?.name ?? "Project"} title={project.name} media={project.image}>
        <p className="mt-6 max-w-xl text-lg text-muted">{project.summary}</p>
        <dl className="mt-6 max-w-xl border-t border-line">
          {facts.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6 border-b border-line py-3 text-sm">
              <dt className="text-muted">{label}</dt>
              <dd className="text-right font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        {project.services.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {project.services.map((s) => (
              <li key={s.id}>
                <Link href={`/services/${s.slug}`} className="inline-block rounded-full border border-line px-4 py-2 text-xs font-bold hover:border-ink">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <PillLink href="/contact" className="mt-8">Discuss a similar project</PillLink>
      </DetailIntro>
      {project.body && (
        <div className="container-x pb-10">
          <div className="rich-text max-w-3xl text-muted" dangerouslySetInnerHTML={{ __html: project.body }} />
        </div>
      )}
      <Gallery heading="Gallery" images={project.gallery.map((g) => ({ ...g.media, id: g.id }))} />
    </>
  );
}
