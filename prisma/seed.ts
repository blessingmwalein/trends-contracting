/**
 * Fills an empty database with the verified company content.
 * Safe to re-run: existing records are left as they are, so admin edits are never overwritten.
 */
import "dotenv/config";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import * as c from "../content/site-content";
import imported from "../content/imported.json";
import extraContent from "../content/extras.json";
import { db } from "../src/server/db";
import { storeUpload } from "../src/server/media-processing";
import { DEFAULT_ROLES, PERMISSIONS } from "../src/lib/permissions";
import { slugify } from "../src/lib/utils";

const html = (paragraphs: readonly string[] = []) =>
  paragraphs.map((p) => `<p>${p.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>`).join("");

// Old-site lists shown after the main text, keyed by slug.
const extras = extraContent as Record<"team" | "company" | "service" | "project", Record<string, string>>;

const cache = new Map<string, Promise<string>>();

/** Seed pictures are written to public/site/ so they are served with the website itself. */
async function toPublic(key: string, body: Buffer) {
  const file = path.join(process.cwd(), "public", key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
}

/** Adds a source file once and returns its MediaAsset id. */
function media(source: string, alt: string): Promise<string> {
  let pending = cache.get(source);
  if (!pending) {
    pending = (async () => {
      const filename = source.slice(2);
      const existing = await db.mediaAsset.findFirst({ where: { filename } });
      if (existing) return existing.id;
      const folder = { p: "PICTURES", s: "content/site-images", f: "Farm House" }[source[0] as "p" | "s" | "f"];
      const data = await readFile(path.join(process.cwd(), folder, filename));
      const type = filename.endsWith(".pdf") ? "application/pdf" : "image/jpeg";
      const stored = await storeUpload(data, type, { name: slugify(filename.replace(/\.[^.]+$/, "").replace(/\//g, " ")), put: toPublic });
      const row = await db.mediaAsset.create({ data: { ...stored, filename, alt, title: alt } });
      process.stdout.write(".");
      return row.id;
    })();
    cache.set(source, pending);
  }
  return pending;
}

const photo = (key: c.PhotoKey) => media(c.photos[key][0], c.photos[key][1]);

async function gallery(keys: c.PhotoKey[] = []) {
  const ids = [];
  for (const [sortOrder, key] of keys.entries()) ids.push({ mediaId: await photo(key), sortOrder });
  return { create: ids };
}

async function seedAccess() {
  for (const [key, name] of Object.entries(PERMISSIONS)) await db.permission.upsert({ where: { key }, update: { name }, create: { key, name } });
  for (const role of DEFAULT_ROLES) {
    const existing = await db.role.findUnique({ where: { key: role.key } });
    if (existing) continue;
    const permissions = await db.permission.findMany({ where: { key: { in: role.permissions } } });
    await db.role.create({
      data: { key: role.key, name: role.name, description: role.description, permissions: { create: permissions.map((p) => ({ permissionId: p.id })) } },
    });
  }
}

async function seedContent() {
  const published = "PUBLISHED" as const;

  const settings = {
    ...c.settings,
    logoMediaId: await media("s:trends-contracting-logo-white.webp", "Trends Contracting Zimbabwe"),
    profileMediaId: await media("s:company-profile.pdf", "Trends Group company profile"),
  };
  for (const [key, value] of Object.entries(settings)) await db.siteSetting.upsert({ where: { key }, update: {}, create: { key, value } });

  for (const { photo: key, paragraphs, ...page } of c.pages as (Omit<(typeof c.pages)[number], "photo"> & { photo?: c.PhotoKey })[]) {
    if (await db.page.findUnique({ where: { slug: page.slug } })) continue;
    await db.page.create({ data: { ...page, body: html(paragraphs), imageId: key ? await photo(key) : null } });
  }

  if (!(await db.heroSlide.count()))
    for (const [sortOrder, { photo: key, ...slide }] of c.heroSlides.entries())
      await db.heroSlide.create({ data: { ...slide, sortOrder, status: published, imageId: await photo(key) } });

  for (const { photo: key, ...banner } of c.banners)
    await db.callToAction.upsert({ where: { slug: banner.slug }, update: {}, create: { ...banner, imageId: await photo(key) } });

  if (!(await db.stat.count())) await db.stat.createMany({ data: c.stats.map((s, sortOrder) => ({ ...s, sortOrder })) });
  if (!(await db.coreValue.count()))
    await db.coreValue.createMany({
      data: [
        ...c.values.map(([title, description], sortOrder) => ({ kind: "VALUE" as const, title, description, sortOrder })),
        ...c.processSteps.map(([title, description], sortOrder) => ({ kind: "PROCESS" as const, title, description, sortOrder })),
      ],
    });

  for (const [sortOrder, { photo: key, logo, paragraphs, ...company }] of c.companies.entries()) {
    if (await db.company.findUnique({ where: { slug: company.slug } })) continue;
    await db.company.create({
      data: { ...company, sortOrder, status: published, body: html(paragraphs) + (extras.company[company.slug] ?? ""), imageId: await photo(key), logoId: await media(logo, `${company.name} logo`) },
    });
  }
  const companyId = Object.fromEntries((await db.company.findMany()).map((x) => [x.slug, x.id]));

  for (const [sortOrder, s] of c.services.entries()) {
    if (await db.service.findUnique({ where: { slug: s.slug } })) continue;
    await db.service.create({
      data: {
        slug: s.slug, title: s.title, summary: s.summary, body: html(s.paragraphs) + (extras.service[s.slug] ?? ""), quoteHint: s.hint, featured: !!s.featured,
        sortOrder, status: published, companyId: companyId[s.company], imageId: await photo(s.photo), gallery: await gallery(s.gallery),
      },
    });
  }

  for (const [sortOrder, name] of c.equipmentCategories.entries())
    await db.equipmentCategory.upsert({ where: { slug: slugify(name) }, update: {}, create: { slug: slugify(name), name, sortOrder } });
  const equipmentCategory = Object.fromEntries((await db.equipmentCategory.findMany()).map((x) => [x.name, x.id]));

  for (const [sortOrder, e] of c.equipment.entries()) {
    if (await db.equipment.findUnique({ where: { slug: e.slug } })) continue;
    await db.equipment.create({
      data: {
        slug: e.slug, name: e.name, summary: e.summary, sortOrder, featured: e.publish, status: e.publish ? published : "DRAFT",
        categoryId: equipmentCategory[e.category], specs: e.model ? [{ label: "Model pictured", value: e.model }] : [],
        imageId: await photo(e.photo), gallery: await gallery(e.gallery),
      },
    });
  }

  for (const [sortOrder, name] of c.projectCategories.entries())
    await db.projectCategory.upsert({ where: { slug: slugify(name) }, update: {}, create: { slug: slugify(name), name, sortOrder } });
  const projectCategory = Object.fromEntries((await db.projectCategory.findMany()).map((x) => [x.name, x.id]));

  for (const [sortOrder, p] of c.projects.entries()) {
    if (await db.project.findUnique({ where: { slug: p.slug } })) continue;
    await db.project.create({
      data: {
        slug: p.slug, name: p.name, summary: p.summary, client: p.client, location: p.location, body: html(p.paragraphs) + (extras.project[p.slug] ?? ""),
        stage: p.completed ? "COMPLETED" : "UNSPECIFIED", completionDate: p.date ? new Date(p.date) : null,
        featured: !!p.featured, sortOrder, status: published, companyId: companyId[p.company], categoryId: projectCategory[p.category],
        imageId: await photo(p.photo), gallery: await gallery(p.gallery),
        services: { connect: p.services.map((slug) => ({ slug })) },
      },
    });
  }

  for (const name of c.newsCategories) await db.newsCategory.upsert({ where: { slug: slugify(name) }, update: {}, create: { slug: slugify(name), name } });
  const newsCategory = Object.fromEntries((await db.newsCategory.findMany()).map((x) => [x.name, x.id]));

  for (const a of c.articles) {
    if (await db.newsArticle.findUnique({ where: { slug: a.slug } })) continue;
    const post = imported.posts[a.slug];
    const files = [];
    for (const [i, file] of (a.files ?? []).entries()) files.push(await media(file, `${post.title} – photo ${i + 1}`));
    await db.newsArticle.create({
      data: {
        slug: a.slug, title: post.title, excerpt: post.paragraphs[0].slice(0, 220), body: html(post.paragraphs),
        categoryId: newsCategory[a.category], publishedAt: new Date(`${post.date}+02:00`), status: published,
        imageId: files[0] ?? (a.photo ? await photo(a.photo) : null),
        gallery: { create: files.slice(1).map((mediaId, sortOrder) => ({ mediaId, sortOrder })) },
      },
    });
  }

  const bios = imported.team as Record<string, string[]>;
  for (const [sortOrder, [slug, name, position, department, portrait, qualifications]] of c.team.entries()) {
    if (await db.teamMember.findUnique({ where: { slug } })) continue;
    await db.teamMember.create({
      data: { slug, name, position, department, qualifications, sortOrder, status: published, bio: html(bios[slug]) + (extras.team[slug] ?? ""), imageId: await media(`s:${portrait}`, name) },
    });
  }

  if (!(await db.testimonial.count()))
    await db.testimonial.createMany({ data: c.testimonials.map(([author, context, quote], sortOrder) => ({ author, context, quote, sortOrder, status: published })) });

  if (!(await db.client.count()))
    for (const [sortOrder, [name, file]] of c.clients.entries())
      await db.client.create({ data: { name, sortOrder, logoId: await media(`s:${file}.png`, `${name} logo`) } });

  if (!(await db.faq.count()))
    await db.faq.createMany({ data: c.faqs.map(({ publish, ...f }, sortOrder) => ({ ...f, sortOrder, featured: true, status: publish ? published : ("DRAFT" as const) })) });

  if (!(await db.navigationItem.count()))
    await db.navigationItem.createMany({
      data: Object.entries(c.navigation).flatMap(([location, items]) =>
        items.map(([label, href], sortOrder) => ({ location: location as "HEADER", label, href, sortOrder })),
      ),
    });

  if (!(await db.galleryImage.count({ where: { siteGallery: true } })))
    for (const [sortOrder, key] of c.galleryPhotos.entries())
      await db.galleryImage.create({ data: { mediaId: await photo(key), siteGallery: true, sortOrder } });
}

async function main() {
  await seedAccess();
  await seedContent();
  console.log("\nSeed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
