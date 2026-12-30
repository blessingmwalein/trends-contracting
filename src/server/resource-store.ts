/** Database access for the generic content types. */
import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import type { Resource, RelationSource } from "@/lib/resources";
import { db } from "./db";

type Row = Record<string, unknown> & { id: string };

/** The eighteen content delegates share these calls; Prisma cannot express that as one type. */
type Delegate = {
  findMany(args?: unknown): Promise<Row[]>;
  findFirst(args?: unknown): Promise<Row | null>;
  create(args: unknown): Promise<Row>;
  update(args: unknown): Promise<Row>;
  count(args?: unknown): Promise<number>;
};

export const delegate = (resource: Resource, client: Prisma.TransactionClient = db) => client[resource.model] as unknown as Delegate;

const has = (resource: Resource, type: string) => resource.fields.some((f) => f.type === type);
const imageRelation = (resource: Resource) => (resource.fields.some((f) => f.name === "logoId") && !resource.fields.some((f) => f.name === "imageId") ? "logo" : "image");

export function include(resource: Resource) {
  const result: Record<string, unknown> = {};
  if (has(resource, "image")) result[imageRelation(resource)] = true;
  if (has(resource, "gallery")) result.gallery = { orderBy: { sortOrder: "asc" } };
  if (has(resource, "multirelation")) result.services = { where: { deletedAt: null }, select: { id: true } };
  return Object.keys(result).length ? result : undefined;
}

export function orderBy(resource: Resource) {
  if (resource.sortable) return [...(resource.key === "navigation" ? [{ location: "asc" }] : []), { sortOrder: "asc" }, { createdAt: "asc" }];
  return resource.model === "newsArticle" ? { publishedAt: "desc" } : { updatedAt: "desc" };
}

export async function relationOptions(source: RelationSource): Promise<[string, string][]> {
  const where = { deletedAt: null };
  if (source === "service") return (await db.service.findMany({ where, orderBy: { sortOrder: "asc" } })).map((r) => [r.id, r.title]);
  const rows = await (db[source] as unknown as Delegate).findMany({ where, orderBy: { sortOrder: "asc" } });
  return rows.map((r) => [r.id, r.name as string]);
}
