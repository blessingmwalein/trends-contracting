/**
 * Builds the site and puts everything the server needs into deploy/.
 * Usage: node scripts/package-cpanel.mjs https://trendscontracting.co.zw
 */
import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const url = process.argv[2]?.replace(/\/$/, "");
if (!url?.startsWith("http")) {
  console.error("Give the site's address, e.g. node scripts/package-cpanel.mjs https://trendscontracting.co.zw");
  process.exit(1);
}

// The address is fixed into the build. Webpack output has no links that would break when copied from Windows.
// Remove the old production build but not .next/dev, which a running dev server is using.
if (existsSync(".next")) for (const entry of readdirSync(".next")) if (entry !== "dev") rmSync(`.next/${entry}`, { recursive: true, force: true });
const env = { ...process.env, NEXT_PUBLIC_SITE_URL: url, NODE_ENV: "production" };
// On Windows a lower-case drive letter in the path makes webpack load React twice and the build fails.
const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
execSync("npx prisma generate && npx next build --webpack", { stdio: "inherit", env, cwd });

rmSync("deploy", { recursive: true, force: true });
mkdirSync("deploy/src/lib", { recursive: true });
// Build caches and dev-server files are not needed on the server.
const skip = ["cache", "dev", "diagnostics", "trace", "trace-build", "types"];
for (const entry of readdirSync(".next")) if (!skip.includes(entry)) cpSync(`.next/${entry}`, `deploy/.next/${entry}`, { recursive: true });
cpSync("public", "deploy/public", { recursive: true });
for (const file of ["server.cjs", "next.config.mjs", "src/lib/image-loader.ts"]) cpSync(file, `deploy/${file}`);

// Only what runs on the server, at exactly the versions used for this build. No build tools.
const source = JSON.parse(readFileSync("package.json", "utf8"));
const installed = (name) => JSON.parse(readFileSync(`node_modules/${name}/package.json`, "utf8")).version;
writeFileSync(
  "deploy/package.json",
  JSON.stringify(
    {
      name: source.name,
      version: source.version,
      private: true,
      engines: { node: "^20.19 || ^22.12 || >=24" },
      scripts: { start: "node server.cjs" },
      dependencies: Object.fromEntries(Object.keys(source.dependencies).filter((n) => existsSync(`node_modules/${n}`)).map((n) => [n, installed(n)])),
    },
    null,
    2,
  ),
);
console.log("\nReady: upload the contents of deploy/ to the application folder on cPanel.");
