# Trends Contracting website, CMS and enquiry CRM

The public website, plus an admin dashboard at `/admin` for editing content and photos and following up enquiries.

Next.js 16 (App Router), TypeScript, Tailwind, Prisma with PostgreSQL, Better Auth, and S3-compatible file storage.

## Run it locally

You need Node.js 24, pnpm and Docker Desktop.

```bash
pnpm install
cp .env.example .env      # then fill in BETTER_AUTH_SECRET and ADMIN_*
pnpm db:up                # PostgreSQL on port 5433, MinIO on 9000 (console 9001)
pnpm db:deploy            # create the tables
pnpm db:seed              # load the company content and photos (about a minute)
pnpm admin:create         # create the first administrator
pnpm dev                  # http://localhost:3000
```

Sign in at `http://localhost:3000/admin` with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

The website's starting pictures live in `public/site/` and ship with the site. Pictures uploaded in the admin go to file storage (MinIO or R2), because a deployed site cannot write to `public/`.

Seeding reads photos from `PICTURES/` and `content/site-images/`. `PICTURES/` is not committed to git because of its size, so copy it in before seeding on another machine.

If pages fail with `ECONNREFUSED`, the database is not running: open Docker Desktop, then run `pnpm db:up`. Turning on "Start Docker Desktop when you sign in" (Docker settings) avoids this after a restart.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public address of the site, no trailing slash. Used for sign-in, canonical links and the sitemap |
| `DATABASE_URL` | PostgreSQL connection used by the site |
| `DIRECT_URL` | Unpooled connection used for migrations |
| `BETTER_AUTH_SECRET` | Signs sessions. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_FORCE_PATH_STYLE` | File storage |
| `NEXT_PUBLIC_MEDIA_URL` | Public base address that uploaded files are served from |
| `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` | Only read by `pnpm admin:create`. Password of 12 or more characters |

`NEXT_PUBLIC_*` values are fixed at build time, so redeploy after changing them.

## Database

The schema is in `prisma/schema.prisma`.

| Command | Use |
| --- | --- |
| `pnpm db:migrate` | After editing the schema (development). Follow with `pnpm prisma generate` |
| `pnpm db:deploy` | Apply existing migrations (any environment) |
| `pnpm db:seed` | Load starting content. Re-running does not overwrite edits |

Run it once, at setup. Running it again later **brings back** seeded pages, services, equipment, projects, articles and team members that were deleted in the admin. To remove something for good while still re-seeding, unpublish it instead of deleting it.

## Administrators

- `pnpm admin:create` creates a Super Admin, or restores the role and reactivates the account if the email exists. It does not change an existing password.
- Add other people under **Users**. Roles: **Super Admin** (everything), **Content Admin** (content, media, settings), **Enquiry Manager** (enquiries).
- There is no "forgot password" email. A Super Admin sets a new password on the user's page.
- Change the generated local password before reusing it anywhere.

## Deploy: Vercel, Neon and Cloudflare R2

Vercel's free Hobby plan does not allow commercial use, so budget for Pro.

### 1. Database (Neon)

Create a project. Copy the **pooled** connection string to `DATABASE_URL` and the **direct** one to `DIRECT_URL`.

### 2. File storage (Cloudflare R2)

1. Create a bucket.
2. Connect a public custom domain to it, such as `media.trendscontracting.co.zw`. That address is `NEXT_PUBLIC_MEDIA_URL`.
3. Create an API token with read and write access to the bucket.
4. Set `S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com`, `S3_REGION=auto`, `S3_FORCE_PATH_STYLE=true`.
5. Add this CORS policy, or uploads from the admin will fail:

```json
[
  {
    "AllowedOrigins": ["https://trendscontracting.co.zw"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["content-type"],
    "MaxAgeSeconds": 3600
  }
]
```

List every address the admin is used from (for example the `www` one too).

### 3. Load the database and storage

Run this once from a computer that has `PICTURES/`. Seeding rewrites the starting pictures in `public/site/`; deploy the copy in the repository with them. Put the production values in `.env` (keep a copy of your local one), then:

```bash
pnpm db:deploy
pnpm db:seed
pnpm admin:create
```

Restore your local `.env` afterwards.

### 4. Website (Vercel)

1. Import the repository. The defaults for Next.js and pnpm work.
2. Add all the variables above except `ADMIN_*`.
3. Deploy, then add the domain.

Sign-in only works on the address in `NEXT_PUBLIC_SITE_URL`, so expect it to be refused on preview deployments.

For later schema changes, run `pnpm db:deploy` against production before deploying the code that needs them.

### 5. Switching the domain

- Back up the old WordPress site and its email settings first.
- Change only the website DNS records. **Keep the MX records**, or company email will stop.
- Old page addresses redirect to the new ones (see `next.config.ts`).

## Checks

```bash
pnpm typecheck && pnpm lint && pnpm test
pnpm build
pnpm test:e2e                        # needs the local database, storage, seed and admin
node scripts/check-site.mjs shots    # with the site running: links, errors, layout, screenshots
```

Run the end-to-end tests against a local database only. They create and then remove `E2E` records, clear the sign-in rate limit, and leave entries in the audit log. Because they remove records directly, a cached page can still list one for up to an hour; delete `.next/cache` and restart to clear it.

## Things to know

- **Enquiries are not emailed.** They are stored and shown in the admin, so someone needs to check it.
- Public pages are cached and refresh when content is saved in the admin. Changes made straight in the database appear within an hour.
- Images up to 30 MB and PDFs up to 20 MB can be uploaded. Images are resized and stripped of location data.
- If MinIO misbehaves locally, refresh the image with `docker compose pull`.
- Content the company still needs to confirm is listed in [docs/CONTENT_TO_CONFIRM.md](docs/CONTENT_TO_CONFIRM.md).
# trends-contracting
