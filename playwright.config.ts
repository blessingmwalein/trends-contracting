import { defineConfig } from "@playwright/test";
import "dotenv/config";

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

// The tests create and delete records, so they must not run against the live database by accident.
if (!/@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL ?? "") && !process.env.E2E_ALLOW_REMOTE) {
  throw new Error("End-to-end tests change data. Point DATABASE_URL at a test database, or set E2E_ALLOW_REMOTE=1.");
}

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: "list",
  use: { baseURL: site, trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: { command: `pnpm start -p ${new URL(site).port || 3000}`, url: site, reuseExistingServer: true },
});
