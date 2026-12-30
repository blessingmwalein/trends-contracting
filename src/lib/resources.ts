/**
 * Describes every editable content type. The admin list, form, validation and save logic are
 * all generated from this file. Plain data only, so it can be passed to client components.
 */

export type FieldType =
  | "text" | "textarea" | "richtext" | "slug" | "number" | "boolean" | "date" | "href"
  | "select" | "relation" | "multirelation" | "image" | "gallery" | "specs" | "lines";

export type RelationSource = "company" | "service" | "equipmentCategory" | "projectCategory" | "newsCategory";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  options?: [string, string][];
  source?: RelationSource;
  max?: number;
};

export type Column = { name: string; label: string; kind?: "image" | "date" | "status" | "boolean" | "enum" };

export type Resource = {
  key: string;
  singular: string;
  plural: string;
  group: "Website" | "Catalogue" | "Newsroom" | "Company" | "Structure";
  /** Prisma delegate name. */
  model:
    | "page" | "heroSlide" | "callToAction" | "stat" | "coreValue" | "company" | "service" | "equipment"
    | "equipmentCategory" | "project" | "projectCategory" | "newsArticle" | "newsCategory" | "teamMember"
    | "testimonial" | "client" | "faq" | "navigationItem";
  permission: "content.manage" | "settings.manage";
  titleField: string;
  fields: Field[];
  columns: Column[];
  /** Has draft / published / archived. */
  publishable: boolean;
  /** Can be moved up and down. */
  sortable: boolean;
  publicPath?: string;
  /** Records with these slugs are used by the site layout: they cannot be deleted or re-slugged. */
  fixedSlugs?: string[];
};

const slug: Field = { name: "slug", label: "Web address", type: "slug", help: "Leave blank to create one from the title." };
const image: Field = { name: "imageId", label: "Featured image", type: "image" };
const gallery: Field = { name: "gallery", label: "Gallery", type: "gallery" };
const summary: Field = { name: "summary", label: "Short description", type: "textarea", required: true, max: 400 };
const body: Field = { name: "body", label: "Full description", type: "richtext" };
const featured: Field = { name: "featured", label: "Show on the homepage", type: "boolean" };
const seo: Field[] = [
  { name: "seoTitle", label: "Search engine title", type: "text", max: 70 },
  { name: "seoDescription", label: "Search engine description", type: "textarea", max: 200 },
];
const nameColumns = (title = "name"): Column[] => [
  { name: "image", label: "", kind: "image" },
  { name: title, label: title === "title" ? "Title" : "Name" },
];
const status: Column = { name: "status", label: "Status", kind: "status" };
const updated: Column = { name: "updatedAt", label: "Updated", kind: "date" };
const category = (key: string, singular: string, plural: string, model: Resource["model"], group: Resource["group"]): Resource => ({
  key, singular, plural, group, model, permission: "content.manage", titleField: "name", publishable: false, sortable: true,
  fields: [{ name: "name", label: "Name", type: "text", required: true, max: 60 }, slug],
  columns: [{ name: "name", label: "Name" }, updated],
});

export const RESOURCES: Resource[] = [
  {
    key: "hero-slides", singular: "Hero slide", plural: "Hero slides", group: "Website", model: "heroSlide", permission: "content.manage",
    titleField: "heading", publishable: true, sortable: true,
    fields: [
      { name: "heading", label: "Headline", type: "text", required: true, max: 80, help: "The orange full stop is added automatically." },
      { name: "label", label: "Tab label", type: "text", required: true, max: 20 },
      { name: "eyebrow", label: "Small text above the headline", type: "text", max: 60 },
      { name: "imageId", label: "Background image", type: "image", required: true },
      { name: "videoUrl", label: "Video address (optional)", type: "href", help: "An MP4 file, such as /site/video/trends-on-site.mp4 or a full https:// link. The background image shows while it loads." },
      { name: "ctaLabel", label: "Button text", type: "text", max: 30 },
      { name: "ctaHref", label: "Button link", type: "href" },
    ],
    columns: [{ name: "image", label: "", kind: "image" }, { name: "heading", label: "Headline" }, { name: "label", label: "Tab" }, status],
  },
  {
    key: "banners", singular: "Call to action", plural: "Calls to action", group: "Website", model: "callToAction", permission: "content.manage",
    titleField: "heading", publishable: true, sortable: false,
    fields: [
      { name: "slug", label: "Position on the homepage", type: "select", required: true, options: [["home-fleet", "Below services"], ["home-project", "Below projects"]] },
      { name: "heading", label: "Headline", type: "text", required: true, max: 80 },
      { name: "eyebrow", label: "Small text above the headline", type: "text", max: 60 },
      { name: "buttonLabel", label: "Button text", type: "text", required: true, max: 30 },
      { name: "buttonHref", label: "Button link", type: "href", required: true },
      { name: "imageId", label: "Background image", type: "image" },
    ],
    columns: [{ name: "image", label: "", kind: "image" }, { name: "heading", label: "Headline" }, status, updated],
  },
  {
    key: "pages", singular: "Page section", plural: "Page text", group: "Website", model: "page", permission: "content.manage",
    titleField: "title", publishable: true, sortable: false,
    fixedSlugs: ["home-story", "about", "mission-vision-values", "vision", "mission", "contact", "news", "team", "gallery", "faqs", "companies"],
    fields: [
      { name: "title", label: "Heading", type: "text", required: true, max: 100 },
      slug,
      { name: "eyebrow", label: "Small text or tagline", type: "text", max: 80 },
      { name: "lead", label: "Introduction line", type: "textarea", max: 300 },
      body,
      { name: "imageId", label: "Image", type: "image" },
      ...seo,
    ],
    columns: [{ name: "title", label: "Heading" }, { name: "slug", label: "Section" }, status, updated],
  },
  {
    key: "stats", singular: "Statistic", plural: "Statistics", group: "Website", model: "stat", permission: "content.manage",
    titleField: "label", publishable: true, sortable: true,
    fields: [
      { name: "value", label: "Figure", type: "text", required: true, max: 12 },
      { name: "label", label: "Label", type: "text", required: true, max: 40 },
    ],
    columns: [{ name: "value", label: "Figure" }, { name: "label", label: "Label" }, status],
  },
  {
    key: "values", singular: "Value or step", plural: "Values & working plan", group: "Website", model: "coreValue", permission: "content.manage",
    titleField: "title", publishable: true, sortable: true,
    fields: [
      { name: "kind", label: "Type", type: "select", required: true, options: [["VALUE", "Core value"], ["PROCESS", "Working plan step"]] },
      { name: "title", label: "Title", type: "text", required: true, max: 60 },
      { name: "description", label: "Description", type: "textarea", required: true, max: 300 },
    ],
    columns: [{ name: "title", label: "Title" }, { name: "kind", label: "Type", kind: "enum" }, status],
  },
  {
    key: "services", singular: "Service", plural: "Services", group: "Catalogue", model: "service", permission: "content.manage",
    titleField: "title", publishable: true, sortable: true, publicPath: "/services",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 80 },
      slug, summary, body,
      { name: "quoteHint", label: "Information needed for a quote", type: "textarea", max: 300 },
      { name: "companyId", label: "Group company", type: "relation", source: "company" },
      image, gallery, featured, ...seo,
    ],
    columns: [...nameColumns("title"), { name: "featured", label: "Homepage", kind: "boolean" }, status, updated],
  },
  {
    key: "equipment", singular: "Equipment", plural: "Equipment", group: "Catalogue", model: "equipment", permission: "content.manage",
    titleField: "name", publishable: true, sortable: true, publicPath: "/equipment",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 80 },
      slug,
      { name: "categoryId", label: "Category", type: "relation", source: "equipmentCategory" },
      summary, body,
      { name: "specs", label: "Specifications", type: "specs", help: "Only add figures that have been verified." },
      { name: "availability", label: "Availability", type: "text", max: 80, help: "Shown only if filled in." },
      image, gallery, featured, ...seo,
    ],
    columns: [...nameColumns(), { name: "featured", label: "Homepage", kind: "boolean" }, status, updated],
  },
  category("equipment-categories", "Equipment category", "Equipment categories", "equipmentCategory", "Catalogue"),
  {
    key: "projects", singular: "Project", plural: "Projects", group: "Catalogue", model: "project", permission: "content.manage",
    titleField: "name", publishable: true, sortable: true, publicPath: "/projects",
    fields: [
      { name: "name", label: "Project name", type: "text", required: true, max: 100 },
      slug,
      { name: "categoryId", label: "Category", type: "relation", source: "projectCategory" },
      { name: "companyId", label: "Group company", type: "relation", source: "company" },
      { name: "client", label: "Client", type: "text", max: 100 },
      { name: "location", label: "Location", type: "text", max: 120 },
      { name: "stage", label: "Project status", type: "select", required: true, options: [["UNSPECIFIED", "Not stated"], ["PLANNED", "Planned"], ["ONGOING", "Ongoing"], ["COMPLETED", "Completed"]] },
      { name: "completionDate", label: "Completion date", type: "date", help: "Use 1 January if only the year is known." },
      summary, body,
      { name: "services", label: "Related services", type: "multirelation", source: "service" },
      image, gallery, featured, ...seo,
    ],
    columns: [...nameColumns(), { name: "featured", label: "Homepage", kind: "boolean" }, status, updated],
  },
  category("project-categories", "Project category", "Project categories", "projectCategory", "Catalogue"),
  {
    key: "news", singular: "Article", plural: "News articles", group: "Newsroom", model: "newsArticle", permission: "content.manage",
    titleField: "title", publishable: true, sortable: false, publicPath: "/news",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 160 },
      slug,
      { name: "categoryId", label: "Category", type: "relation", source: "newsCategory" },
      { name: "publishedAt", label: "Publication date", type: "date", required: true, help: "A future date keeps the article hidden until then." },
      { name: "excerpt", label: "Summary", type: "textarea", required: true, max: 300 },
      { name: "body", label: "Article", type: "richtext", required: true },
      image, gallery, ...seo,
    ],
    columns: [...nameColumns("title"), { name: "publishedAt", label: "Date", kind: "date" }, status],
  },
  category("news-categories", "News category", "News categories", "newsCategory", "Newsroom"),
  {
    key: "companies", singular: "Company", plural: "Group companies", group: "Company", model: "company", permission: "content.manage",
    titleField: "name", publishable: true, sortable: true, publicPath: "/companies",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 80 },
      slug,
      { name: "legalName", label: "Registered name", type: "text", max: 120 },
      { name: "tagline", label: "Tagline", type: "text", max: 100 },
      summary, body, image,
      { name: "logoId", label: "Logo", type: "image" },
      ...seo,
    ],
    columns: [...nameColumns(), status, updated],
  },
  {
    key: "team", singular: "Team member", plural: "Team", group: "Company", model: "teamMember", permission: "content.manage",
    titleField: "name", publishable: true, sortable: true, publicPath: "/team",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true, max: 80 },
      slug,
      { name: "position", label: "Position", type: "text", required: true, max: 80 },
      { name: "department", label: "Department", type: "text", required: true, max: 80, help: "“Executive Leadership” also appears under Management on the About page." },
      { name: "bio", label: "Biography", type: "richtext" },
      { name: "qualifications", label: "Qualifications (one per line)", type: "lines" },
      { name: "imageId", label: "Portrait", type: "image" },
    ],
    columns: [...nameColumns(), { name: "position", label: "Position" }, status],
  },
  {
    key: "testimonials", singular: "Testimonial", plural: "Testimonials", group: "Company", model: "testimonial", permission: "content.manage",
    titleField: "author", publishable: true, sortable: true,
    fields: [
      { name: "author", label: "Client", type: "text", required: true, max: 100 },
      { name: "context", label: "Type of work", type: "text", max: 80 },
      { name: "quote", label: "What they said", type: "textarea", required: true, max: 1200 },
    ],
    columns: [{ name: "author", label: "Client" }, { name: "context", label: "Work" }, status],
  },
  {
    key: "clients", singular: "Client logo", plural: "Client logos", group: "Company", model: "client", permission: "content.manage",
    titleField: "name", publishable: true, sortable: true,
    fields: [
      { name: "name", label: "Client name", type: "text", required: true, max: 80 },
      { name: "logoId", label: "Logo", type: "image" },
    ],
    columns: [{ name: "logo", label: "", kind: "image" }, { name: "name", label: "Name" }, status],
  },
  {
    key: "faqs", singular: "FAQ", plural: "FAQs", group: "Company", model: "faq", permission: "content.manage",
    titleField: "question", publishable: true, sortable: true,
    fields: [
      { name: "question", label: "Question", type: "text", required: true, max: 200 },
      { name: "answer", label: "Answer", type: "textarea", required: true, max: 2000 },
      featured,
    ],
    columns: [{ name: "question", label: "Question" }, { name: "featured", label: "Homepage", kind: "boolean" }, status],
  },
  {
    key: "navigation", singular: "Menu link", plural: "Navigation", group: "Structure", model: "navigationItem", permission: "settings.manage",
    titleField: "label", publishable: true, sortable: true,
    fields: [
      { name: "location", label: "Menu", type: "select", required: true, options: [["HEADER", "Main menu"], ["SERVICE_BAR", "Service bar"], ["FOOTER", "Footer links"]] },
      { name: "label", label: "Text", type: "text", required: true, max: 40 },
      { name: "href", label: "Link", type: "href", required: true },
    ],
    columns: [{ name: "label", label: "Text" }, { name: "href", label: "Link" }, { name: "location", label: "Menu", kind: "enum" }, status],
  },
];

export const findResource = (key: string) => RESOURCES.find((r) => r.key === key);

export const STATUSES = [["DRAFT", "Draft"], ["PUBLISHED", "Published"], ["ARCHIVED", "Archived"]] as const;

export const SETTING_FIELDS: { group: string; fields: Field[] }[] = [
  {
    group: "Brand",
    fields: [
      { name: "companyName", label: "Company name", type: "text", required: true, max: 80 },
      { name: "siteTitle", label: "Website title", type: "text", required: true, max: 80 },
      { name: "logoMediaId", label: "Logo (for light backgrounds)", type: "image" },
    ],
  },
  {
    group: "Contact details",
    fields: [
      { name: "addressLine1", label: "Address line 1", type: "text", required: true, max: 120 },
      { name: "addressLine2", label: "Address line 2", type: "text", max: 120 },
      { name: "secondaryOffice", label: "Second office", type: "text", max: 160 },
      { name: "phone", label: "Main phone", type: "text", required: true, max: 40 },
      { name: "otherPhones", label: "Other phones (comma separated)", type: "text", max: 200 },
      { name: "email", label: "Public email", type: "text", required: true, max: 120 },
      { name: "whatsapp", label: "WhatsApp number", type: "text", max: 40 },
      { name: "businessHours", label: "Business hours", type: "text", max: 120 },
      { name: "mapQuery", label: "Map search address", type: "text", max: 200 },
    ],
  },
  {
    group: "Social media",
    fields: ["facebook", "linkedin", "instagram", "x"].map((n) => ({ name: `${n}Url`, label: `${n === "x" ? "X" : n[0].toUpperCase() + n.slice(1)} page address`, type: "href" as const })),
  },
  {
    group: "Search engines and footer",
    fields: [
      { name: "seoDescription", label: "Default description", type: "textarea", required: true, max: 250 },
      { name: "footerNote", label: "Footer legal line", type: "textarea", max: 300 },
      { name: "profileMediaId", label: "Company profile (PDF)", type: "image", help: "Linked from the footer when set." },
    ],
  },
];
