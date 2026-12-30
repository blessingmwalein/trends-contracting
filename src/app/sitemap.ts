import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { siteUrl } from "@/lib/utils";
import { getArticles, getCompanies, getEquipmentList, getProjects, getServices, getTeam } from "@/server/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const [companies, services, equipment, projects, articles, team] = await Promise.all([getCompanies(), getServices(), getEquipmentList(), getProjects(), getArticles(), getTeam()]);
  const fixed = ["", "/about", "/about/mission-vision-values", "/companies", "/services", "/equipment", "/projects", "/news", "/team", "/gallery", "/faqs", "/contact"];
  const entries = (prefix: string, rows: { slug: string; updatedAt: Date | string }[]) =>
    rows.map((r) => ({ url: `${siteUrl()}${prefix}/${r.slug}`, lastModified: new Date(r.updatedAt) }));
  return [
    ...fixed.map((path) => ({ url: `${siteUrl()}${path}` })),
    ...entries("/companies", companies),
    ...entries("/services", services),
    ...entries("/equipment", equipment),
    ...entries("/projects", projects),
    ...entries("/news", articles),
    ...entries("/team", team),
  ];
}
