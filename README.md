# Trends Contracting website, CMS and enquiry CRM

The public website, plus an admin dashboard at `/admin` for editing content and photos and following up enquiries.

Next.js 16 (App Router), TypeScript, Tailwind, Prisma with PostgreSQL on Neon, Better Auth. Files are stored on the server's disk.

## Run it locally

You need Node.js 22 or 24 and pnpm. No Docker.

```bash
pnpm install
cp .env.example .env      # then fill in the values
pnpm dev                  # http://localhost:3000
```

Your local site uses whatever database `.env` points at. **If that is the live Neon database, changes made locally change the live website's content.** For safe experiments, create a branch in Neon and point `.env` at it.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public address of the site, no trailing slash. Fixed into the build |
| `DATABASE_URL` | Neon pooled connection |
| `DIRECT_URL` | The same address without `-pooler`, used for migrations |
| `BETTER_AUTH_SECRET` | Signs sessions. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `UPLOAD_DIR` | Folder for files uploaded in the admin. Defaults to `storage/uploads` |
| `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` | Only read by `pnpm admin:create` |

## Where pictures live

- `public/site/`: the website's starting pictures. They ship with the site.
- `UPLOAD_DIR`: everything uploaded in the admin. **Back this folder up**; it exists only on the server.

Pictures uploaded on your computer are saved on your computer. If your computer and the live site share a database, the live site will not have those files. Upload on the live admin.

## Database

The schema is in `prisma/schema.prisma`.

| Command | Use |
| --- | --- |
| `pnpm db:migrate` | After editing the schema. Use a Neon branch. Follow with `pnpm prisma generate` |
| `pnpm db:deploy` | Apply existing migrations |
| `pnpm db:seed` | Load starting content into an empty database |
| `pnpm admin:create` | Create a Super Admin, or restore one |

The live database has already been set up. Running the seed again brings back seeded pages, services, projects and team members that were deleted in the admin. Seeding needs `PICTURES/`, `content/site-images/` and `Farm House/`.

## Deploy to cPanel

Your hosting plan needs **Setup Node.js App** with Node 20.19, 22.12 or newer, and must allow outgoing connections to Neon (port 5432).

### 1. Build the package on your computer

```bash
node scripts/package-cpanel.mjs https://trendscontracting.co.zw
```

This creates `deploy/`. The address is fixed into the build, so use the real one. Stop `pnpm dev` first if the build runs out of memory.

### 2. Create the application in cPanel

1. **Setup Node.js App** → Create Application. Mode: Production. Application root: for example `trends`. Startup file: `server.cjs`.
2. Zip the **contents** of `deploy/`, upload the zip to the application root with File Manager and extract it. Include hidden folders (`.next`).
3. Add the environment variables: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, `UPLOAD_DIR`.
4. Set `UPLOAD_DIR` to a folder **outside** the application root, such as `/home/<account>/trends-uploads`, so updates cannot remove it.
5. Click **Run NPM Install**, then **Restart**.

Use a new `BETTER_AUTH_SECRET` for the live site.

### 3. Updating the site

Build a new package, delete the old `.next` folder on the server, upload and extract, run NPM Install if `package.json` changed, then restart. For schema changes, run `pnpm db:deploy` first.

### 4. Switching the domain

- Back up the old WordPress site and its email settings first.
- If WordPress is on the same cPanel account, the Node app takes over the domain. **Email accounts and MX records must stay as they are.**
- If the hosting changes, change only the website DNS records and keep the MX records.

## Checks

```bash
pnpm typecheck && pnpm lint && pnpm test
pnpm test:e2e      # after `pnpm build`, against a test database only
```

The end-to-end tests create and delete records, so they refuse to run unless `DATABASE_URL` is local. To use a Neon test branch, set `E2E_ALLOW_REMOTE=1`. Never set it for the live database. The upload test also needs `PICTURES/`.

## Things to know

- **Enquiries are not emailed.** They appear in the admin, so someone needs to check it.
- There is no "forgot password" email. A Super Admin sets a new password under **Users**.
- Pages are cached and refresh when content is saved in the admin. Changes made straight in the database appear within an hour.
- Images up to 30 MB and PDFs up to 20 MB can be uploaded. Images are resized and location data is removed. If large uploads fail on the server, ask the host to raise the request size limit.
- Content still to be confirmed by the company is in [docs/CONTENT_TO_CONFIRM.md](docs/CONTENT_TO_CONFIRM.md).
# trends-contracting
