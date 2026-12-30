import { afterAll, describe, expect, it } from "vitest";
import { enquirySchema } from "@/lib/enquiry";
import imageLoader from "@/lib/image-loader";
import { can, DEFAULT_ROLES } from "@/lib/permissions";
import { findResource, RESOURCES } from "@/lib/resources";
import { slugify } from "@/lib/utils";
import { isSafeHref, schemaFor } from "@/lib/validation";
import { db } from "@/server/db";
import { storeUpload } from "@/server/media-processing";
import { takeToken } from "@/server/rate-limit";
import { cleanHtml } from "@/server/sanitize";

const role = (key: string) => DEFAULT_ROLES.find((r) => r.key === key)!.permissions;

describe("default roles", () => {
  it("keeps content and enquiry duties apart", () => {
    expect(can(role("content-admin"), "content.manage")).toBe(true);
    expect(can(role("content-admin"), "enquiries.view")).toBe(false);
    expect(can(role("content-admin"), "users.manage")).toBe(false);
    expect(can(role("enquiry-manager"), "enquiries.manage")).toBe(true);
    expect(can(role("enquiry-manager"), "content.manage")).toBe(false);
  });
});

describe("validation", () => {
  it("rejects script and protocol-relative links", () => {
    for (const bad of ["javascript:alert(1)", "data:text/html,x", "//evil.example"]) expect(isSafeHref(bad)).toBe(false);
    for (const good of ["/contact", "https://example.com", "mailto:a@b.co", "#top"]) expect(isSafeHref(good)).toBe(true);
  });

  it("requires the fields a record cannot do without", () => {
    const result = schemaFor(findResource("services")!.fields).safeParse({ title: "", summary: "" });
    expect(result.success).toBe(false);
  });

  it("turns empty optional links into null and drops half-filled specifications", () => {
    const parsed = schemaFor(findResource("equipment")!.fields).parse({ name: "Grader", summary: "x", specs: [{ label: "a", value: "" }] }) as Record<string, unknown>;
    expect(parsed.categoryId).toBeNull();
    expect(parsed.specs).toEqual([]);
  });

  it("gives every content type a title column that exists", () => {
    for (const r of RESOURCES) expect(r.fields.map((f) => f.name)).toContain(r.titleField);
  });

  it("checks enquiry input", () => {
    const good = { name: "Ann", email: "Ann@Example.com", type: "QUOTE", subject: "Grader", message: "Need a grader next week." };
    expect(enquirySchema.parse(good).email).toBe("ann@example.com");
    expect(enquirySchema.safeParse({ ...good, email: "nope" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...good, type: "OTHER" }).success).toBe(false);
  });
});

describe("content safety", () => {
  it("strips scripts, handlers and unsafe links from rich text", () => {
    const out = cleanHtml('<p onclick="x()">Hi<script>alert(1)</script> <a href="javascript:alert(1)">l</a></p>');
    expect(out).not.toMatch(/script|onclick|javascript/);
    expect(out).toContain("Hi");
  });

  it("rejects files that only claim to be images or PDFs", async () => {
    await expect(storeUpload(Buffer.from("<svg onload=alert(1)>"), "image/png")).rejects.toThrow(/JPEG, PNG/);
    await expect(storeUpload(Buffer.from("MZ not a pdf"), "application/pdf")).rejects.toThrow(/valid PDF/);
  });
});

describe("helpers", () => {
  it("builds clean web addresses", () => {
    expect(slugify("Construction – Chinhoyi Mall & Café")).toBe("construction-chinhoyi-mall-and-cafe");
  });
  it("picks the smallest stored image that is large enough", () => {
    expect(imageLoader({ src: "http://m/k/{w}.webp?w=480,960,1600", width: 700 })).toBe("http://m/k/960.webp");
    expect(imageLoader({ src: "http://m/k/{w}.webp?w=480,960", width: 3000 })).toBe("http://m/k/960.webp");
  });
});

describe("rate limit", () => {
  const key = `test:${Date.now()}`;
  afterAll(async () => {
    await db.rateLimit.deleteMany({ where: { key } });
    await db.$disconnect();
  });

  it("allows the quota, refuses the next, then resets after the window", async () => {
    const now = Date.now();
    for (let i = 0; i < 3; i++) expect(await takeToken(key, 3, 1000, now)).toBe(true);
    expect(await takeToken(key, 3, 1000, now + 10)).toBe(false);
    expect(await takeToken(key, 3, 1000, now + 2000)).toBe(true);
  }, 60_000); // several round trips to a hosted database
});
