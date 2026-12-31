import { FilterGrid } from "@/components/site/filter-grid";
import { PageHero } from "@/components/site/ui";
import { pageMeta } from "@/lib/metadata";
import { getProjects } from "@/server/queries";

export async function generateMetadata() {
  const projects = await getProjects();
  return pageMeta({ title: "Projects", description: `Projects by Trends Africa: ${projects.map((p) => p.name).join(", ")}.`, path: "/projects", image: projects[0]?.image });
}

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <>
      <PageHero eyebrow="Selected work" title="Projects" media={projects[0]?.image} />
      <div className="container-x py-14">
        <FilterGrid
          search
          items={projects.map((p) => ({ id: p.id, href: `/projects/${p.slug}`, title: p.name, text: [p.location, p.summary].filter(Boolean).join(" · "), category: p.category?.name ?? "", media: p.image }))}
        />
      </div>
    </>
  );
}
