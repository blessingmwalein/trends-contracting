import { z } from "zod";
import type { Field } from "./resources";

/** Internal paths or full http(s) / mailto / tel links. Blocks javascript: and data: addresses. */
export const isSafeHref = (v: string) => /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(v);

function fieldSchema(field: Field): z.ZodType {
  const max = field.max ?? (field.type === "richtext" ? 100_000 : 300);
  const required = `${field.label} is required`;
  switch (field.type) {
    case "boolean":
      return z.boolean().default(false);
    case "number":
      return z.coerce.number().int().default(0);
    case "gallery":
      return z.array(z.string().max(40)).max(60).default([]);
    case "multirelation":
      return z.array(z.string().max(40)).max(60).default([]);
    case "specs":
      return z
        .array(z.object({ label: z.string().trim().max(60), value: z.string().trim().max(120) }))
        .max(30)
        .default([])
        .transform((rows) => rows.filter((r) => r.label && r.value));
    case "lines":
      return z
        .string()
        .max(3000)
        .default("")
        .transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean));
    case "date": {
      const date = z.union([z.literal(""), z.iso.date("Enter a valid date")]);
      return field.required
        ? date.refine((v) => v !== "", required).transform((v) => new Date(v))
        : date.default("").transform((v) => (v ? new Date(v) : null));
    }
    default: {
      let text = z.string().trim().max(max, `${field.label} must be ${max} characters or fewer`);
      if (field.required) text = text.min(1, required);
      if (field.type === "href") text = text.refine((v) => !v || isSafeHref(v), `${field.label} must start with /, https://, mailto: or tel:`);
      if (field.type === "select") {
        const allowed = (field.options ?? []).map(([v]) => v);
        return z.string().refine((v) => allowed.includes(v), `Choose a value for ${field.label}`);
      }
      // Optional links between records are stored as NULL when empty.
      if (field.type === "relation" || field.type === "image") return text.default("").transform((v) => v || null);
      return text.default("");
    }
  }
}

export const schemaFor = (fields: Field[]) => z.object(Object.fromEntries(fields.map((f) => [f.name, fieldSchema(f)])));
