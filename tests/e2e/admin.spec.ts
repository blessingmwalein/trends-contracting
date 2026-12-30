/**
 * Runs against a seeded local database with an administrator from .env.
 * Creates records prefixed "E2E" and removes them afterwards.
 */
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { db } from "../../src/server/db";

const run = Date.now().toString(36);
const password = "e2e-only-password-123";
const admin = { email: process.env.ADMIN_EMAIL!, password: process.env.ADMIN_PASSWORD! };
const serviceName = `E2E Service ${run}`;
const imageName = `e2e-${run}.jpg`;

async function signIn(page: Page, user: { email: string; password: string }) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: /Welcome/ })).toBeVisible();
}

/** Opens a page and waits until it is interactive; typing before React hydrates would be lost. */
async function open(page: Page, url: string) {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
}

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  await db.rateLimit.deleteMany();
});

test.afterAll(async () => {
  await db.contactEnquiry.deleteMany({ where: { subject: { startsWith: "E2E" } } });
  await db.service.deleteMany({ where: { title: { startsWith: "E2E" } } });
  await db.user.deleteMany({ where: { email: { startsWith: "e2e-" } } });
  await db.mediaAsset.deleteMany({ where: { filename: { startsWith: "e2e-" } } });
  await db.$disconnect();
});

test("the dashboard is closed to visitors", async ({ page }) => {
  for (const url of ["/admin", "/admin/services", "/admin/enquiries", "/admin/users", "/admin/audit"]) {
    await page.goto(url);
    await expect(page).toHaveURL(/\/admin\/login/);
  }
});

test("a wrong password is refused", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(admin.email);
  await page.getByLabel("Password").fill("definitely-not-it");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("did not match an active account")).toBeVisible();
});

test("content is created, published, edited and deleted, and the public site follows", async ({ page }) => {
  await signIn(page, admin);
  await open(page, "/admin/services/new");
  await page.getByLabel("Title *").fill(serviceName);
  await page.getByLabel("Short description *").fill("Created by an automated test.");
  await page.getByRole("textbox", { name: "Full description" }).fill("Rich text body from the editor.");

  await page.getByRole("button", { name: "Save as draft" }).click();
  await expect(page).toHaveURL(/\/admin\/services\/(?!new)[a-z0-9]+$/);
  const slug = `e2e-service-${run}`;
  expect((await page.request.get(`/services/${slug}`)).status()).toBe(404);

  await page.getByRole("button", { name: "Save and publish" }).click();
  await expect(page.getByRole("button", { name: "Unpublish" })).toBeVisible();
  await page.goto(`/services/${slug}`);
  await expect(page.getByRole("heading", { name: serviceName })).toBeVisible();
  await expect(page.getByText("Rich text body from the editor.")).toBeVisible();

  await open(page, "/admin/services");
  await page.getByRole("link", { name: serviceName }).click();
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Short description *").fill("Edited description.");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await page.goto(`/services/${slug}`);
  await expect(page.getByText("Edited description.").first()).toBeVisible();

  await open(page, "/admin/services");
  const row = page.getByRole("row", { name: new RegExp(serviceName) });
  await row.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(row).toHaveCount(0);
  await page.goto(`/services/${slug}`);
  await expect(page.getByRole("heading", { name: "This page could not be found" })).toBeVisible();
});

test("a large photo uploads, is resized, and can be reused then protected from deletion", async ({ page }) => {
  test.setTimeout(300_000); // a multi-megabyte upload plus image processing is slow on a busy machine
  await signIn(page, admin);
  await open(page, "/admin/media");
  const { readFile } = await import("node:fs/promises");
  const buffer = await readFile(path.join(process.cwd(), "PICTURES", "trends (8).jpg"));
  expect(buffer.length).toBeGreaterThan(4.5 * 1024 * 1024);
  await page.locator('input[type="file"]').setInputFiles({ name: imageName, mimeType: "image/jpeg", buffer });
  await expect(page.getByText("1 file uploaded")).toBeVisible({ timeout: 60_000 });

  const media = await db.mediaAsset.findFirstOrThrow({ where: { filename: imageName } });
  expect(media.widths).toEqual([480, 960, 1600, 2400]);
  const served = await page.request.get(`/uploads/${media.key}/960.webp`);
  expect(served.status()).toBe(200);

  await open(page, "/admin/services/new");
  await page.getByLabel("Title *").fill(`E2E Picture ${run}`);
  await page.getByLabel("Short description *").fill("Uses the uploaded photo.");
  await page.getByRole("group", { name: "Featured image" }).getByRole("button", { name: "Choose file" }).click();
  await page.getByRole("dialog").getByLabel("Search media").fill(`e2e-${run}`);
  await page.getByRole("dialog").getByRole("button", { name: `e2e-${run}` }).click();
  await page.getByRole("button", { name: "Save and publish" }).click();
  await expect(page.getByRole("button", { name: "Unpublish" })).toBeVisible();

  await open(page, `/admin/media?q=e2e-${run}`);
  await page.getByRole("button", { name: new RegExp(`e2e-${run}`) }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText(/still used by Service/)).toBeVisible();
});

test("a website enquiry reaches the CRM and moves through its lifecycle", async ({ page }) => {
  const subject = `E2E enquiry ${run}`;
  await open(page, "/contact");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText("Enter your name")).toBeVisible();
  await page.getByLabel("Name", { exact: true }).fill("Test Person");
  await page.getByLabel("Email").fill("test.person@example.com");
  await page.getByLabel("Subject").fill(subject);
  await page.getByLabel("Message").fill("Please quote for a grader for two weeks.");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByRole("status")).toContainText(/ENQ-\d{4}/);

  await signIn(page, admin);
  await open(page, "/admin/enquiries");
  await page.getByRole("link", { name: subject }).click();
  // Client-side navigation: the list's status filter is still on screen until the new page arrives.
  await expect(page.getByRole("heading", { name: subject })).toBeVisible();
  await page.getByLabel("Status").selectOption("QUOTED");
  await page.getByLabel("Assigned to").selectOption({ label: "Site Administrator" });
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Status changed from New to Quoted")).toBeVisible();
  await expect(page.getByText("Assigned to Site Administrator")).toBeVisible();
  await page.getByLabel("Note or follow-up").fill("Sent the quote by email.");
  await page.getByRole("button", { name: "Record follow-up action" }).click();
  await expect(page.getByText("Follow-up: Sent the quote by email.")).toBeVisible();

  await open(page, "/admin/audit");
  await expect(page.getByText(/NEW → QUOTED/).first()).toBeVisible();
});

test("each role is kept to its own area", async ({ page, browser }) => {
  await signIn(page, admin);
  const users = [
    { role: "Content Admin", email: `e2e-content-${run}@example.com`, allowed: "/admin/services", refused: ["/admin/enquiries", "/admin/users", "/admin/roles", "/admin/audit"] },
    { role: "Enquiry Manager", email: `e2e-enquiry-${run}@example.com`, allowed: "/admin/enquiries", refused: ["/admin/services", "/admin/media", "/admin/settings", "/admin/users"] },
  ];
  for (const user of users) {
    await open(page, "/admin/users/new");
    await page.getByLabel("Full name").fill(`E2E ${user.role}`);
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("checkbox", { name: new RegExp(user.role) }).check();
    await page.getByRole("button", { name: "Save user" }).click();
    await expect(page).toHaveURL(/\/admin\/users$/);

    const context = await browser.newContext();
    const other = await context.newPage();
    await signIn(other, { email: user.email, password });
    await other.goto(user.allowed);
    await expect(other).toHaveURL(new RegExp(`${user.allowed}$`));
    for (const url of user.refused) {
      await other.goto(url);
      await expect(other).toHaveURL(/\/admin\/forbidden/);
    }

    // Deactivating an account ends its session at once.
    await page.getByRole("link", { name: `E2E ${user.role}` }).click();
    await page.waitForLoadState("networkidle");
    await page.getByLabel("Account is active").uncheck();
    await page.getByRole("button", { name: "Save user" }).click();
    // The toast from creating the account may still be showing, so wait for the save itself.
    await expect.poll(async () => db.session.count({ where: { user: { email: user.email } } })).toBe(0);
    expect((await db.user.findUniqueOrThrow({ where: { email: user.email } })).active).toBe(false);
    await other.goto(user.allowed);
    await expect(other).toHaveURL(/\/admin\/login/);
    await context.close();
  }
});

test("uploading needs a signed-in administrator, and only generated file names are served", async ({ request, baseURL }) => {
  const upload = await request.post("/api/upload?filename=x.jpg", { headers: { "Content-Type": "image/jpeg", Origin: baseURL! }, data: Buffer.from("x") });
  expect(upload.status()).toBe(403);
  for (const url of ["/uploads/..%2F..%2F.env", "/uploads/media/nothing/960.webp"]) {
    expect((await request.get(url)).status()).toBe(404);
  }
});

test("public sign-up is disabled", async ({ request }) => {
  const response = await request.post("/api/auth/sign-up/email", { data: { email: `e2e-x-${run}@example.com`, password, name: "x" } });
  expect(response.ok()).toBe(false);
});
