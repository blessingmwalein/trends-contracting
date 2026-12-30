/**
 * All public reads. Cached under one tag that every admin save expires.
 * Dates come back from the cache as strings, so pass them through formatDate / new Date().
 */
import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "./db";

export const CONTENT_TAG = "content";

const cached = <A extends unknown[], R>(name: string, fn: (...args: A) => Promise<R>) =>
  unstable_cache(fn, [name], { tags: [CONTENT_TAG], revalidate: 3600 });

const live = { status: "PUBLISHED" as const, deletedAt: null };
const order = [{ sortOrder: "asc" as const }, { createdAt: "asc" as const }];
const gallery = { orderBy: { sortOrder: "asc" as const }, include: { media: true } };

export const getSettings = cached("settings", async () =>
  Object.fromEntries((await db.siteSetting.findMany()).map((s) => [s.key, s.value])) as Record<string, string>,
);

export const getMedia = cached("media", async (id: string) => (id ? db.mediaAsset.findUnique({ where: { id } }) : null));

export const getNavigation = cached("navigation", () => db.navigationItem.findMany({ where: live, orderBy: order }));
export const getPage = cached("page", (slug: string) => db.page.findFirst({ where: { slug, ...live }, include: { image: true } }));
export const getHeroSlides = cached("hero", () => db.heroSlide.findMany({ where: live, orderBy: order, include: { image: true } }));
export const getBanner = cached("banner", (slug: string) => db.callToAction.findFirst({ where: { slug, ...live }, include: { image: true } }));
export const getStats = cached("stats", () => db.stat.findMany({ where: live, orderBy: order }));
export const getValues = cached("values", () => db.coreValue.findMany({ where: live, orderBy: order }));
export const getTestimonials = cached("testimonials", () => db.testimonial.findMany({ where: live, orderBy: order }));
export const getClients = cached("clients", () => db.client.findMany({ where: live, orderBy: order, include: { logo: true } }));
export const getFaqs = cached("faqs", () => db.faq.findMany({ where: live, orderBy: order }));

export const getCompanies = cached("companies", () => db.company.findMany({ where: live, orderBy: order, include: { image: true, logo: true } }));
export const getCompany = cached("company", (slug: string) =>
  db.company.findFirst({
    where: { slug, ...live },
    include: {
      image: true,
      logo: true,
      services: { where: live, orderBy: order, include: { image: true } },
      projects: { where: live, orderBy: order, include: { image: true, category: true } },
    },
  }),
);

export const getServices = cached("services", () => db.service.findMany({ where: live, orderBy: order, include: { image: true } }));
export const getService = cached("service", (slug: string) =>
  db.service.findFirst({
    where: { slug, ...live },
    include: { image: true, gallery, company: true, projects: { where: live, orderBy: order, include: { image: true, category: true } } },
  }),
);

export const getEquipmentList = cached("equipment", () =>
  db.equipment.findMany({ where: live, orderBy: order, include: { image: true, category: true } }),
);
export const getEquipment = cached("equipment-item", (slug: string) =>
  db.equipment.findFirst({ where: { slug, ...live }, include: { image: true, gallery, category: true } }),
);

export const getProjects = cached("projects", () => db.project.findMany({ where: live, orderBy: order, include: { image: true, category: true } }));
export const getProject = cached("project", (slug: string) =>
  db.project.findFirst({
    where: { slug, ...live },
    include: { image: true, gallery, category: true, company: true, services: { where: live, orderBy: order } },
  }),
);

export const getArticles = cached("articles", () =>
  db.newsArticle.findMany({
    where: { ...live, publishedAt: { lte: new Date() } },
    orderBy: { publishedAt: "desc" },
    include: { image: true, category: true },
  }),
);
export const getArticle = cached("article", (slug: string) =>
  db.newsArticle.findFirst({ where: { slug, ...live, publishedAt: { lte: new Date() } }, include: { image: true, gallery, category: true } }),
);

export const getTeam = cached("team", () => db.teamMember.findMany({ where: live, orderBy: order, include: { image: true } }));
export const getSiteGallery = cached("site-gallery", () => db.galleryImage.findMany({ where: { siteGallery: true }, ...gallery }));
