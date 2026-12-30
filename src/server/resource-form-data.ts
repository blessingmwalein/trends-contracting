import "server-only";
import type { Resource } from "@/lib/resources";
import { relationOptions } from "./resource-store";

/** Choices for every relation field of a resource, keyed by field name. */
export async function formOptions(resource: Resource) {
  const entries = await Promise.all(resource.fields.filter((f) => f.source).map(async (f) => [f.name, await relationOptions(f.source!)] as const));
  return Object.fromEntries(entries);
}

/** Converts a stored record (or nothing) into the plain values the form edits. */
export function formValues(resource: Resource, record?: Record<string, unknown>) {
  return Object.fromEntries(
    resource.fields.map((field) => {
      const value = record?.[field.name];
      switch (field.type) {
        case "boolean":
          return [field.name, !!value];
        case "gallery":
          return [field.name, ((value ?? []) as { mediaId: string }[]).map((g) => g.mediaId)];
        case "multirelation":
          return [field.name, ((value ?? []) as { id: string }[]).map((x) => x.id)];
        case "specs":
          return [field.name, value ?? []];
        case "lines":
          return [field.name, ((value ?? []) as string[]).join("\n")];
        case "date": {
          const date = value ? new Date(value as Date) : field.required ? new Date() : null;
          return [field.name, date ? date.toISOString().slice(0, 10) : ""];
        }
        default:
          if (field.name === "stage") return [field.name, value ?? "UNSPECIFIED"];
          return [field.name, value ?? ""];
      }
    }),
  );
}
