# NexaStream — Deployment Guide

## Official production route (the only one live)

**Production is GitHub Pages serving the repository-root SPA** —
`index.html` at the top level of this repo, plus the legal/support
pages at the root (`privacy.html`, `terms.html`, `child-safety.html`,
`community-guidelines.html`, `delete-account.html`, `support.html`) —
on the custom domain in the root `CNAME` file: **nexastream.org**.

That is the whole production deployment. In particular:

- There is **no build step** for the official site: the root SPA is
  plain static HTML/JS served as committed.
- `apps/web` is an **archived, orphaned static client**
  (`index.html` + `app.js` only). It is not a Next.js app, does not
  build as one, and is not the official site. See `apps/web/README.md`.
- The full Next.js application at the repo root (`src/` +
  `next.config.ts`) is a **second product that is not deployed** as
  the official site.
- The Cloudflare Pages / Cloudflare Worker + D1 + R2 / Vercel routes
  described further down are **not production**. They are gated
  experiments: the workflows in `.github/workflows/deploy-*.yml`
  (Cloudflare, site, API, Vercel) **require explicit manual approval
  from the owner before any run**. Never trigger them, and never
  treat a push as authorization to publish, without that approval
  naming the exact workflow/run.

### Publishing the official site

1. Make the change on top of the currently live root files. Never
   publish a version that predates live fixes without rebasing onto
   the live version first, and preserve the GoatCounter analytics tag
   and existing fixes (e.g. the `/watch` opening behavior) in every
   publish.
2. Get the owner's explicit approval for the exact change being
   published.
3. Commit/push through the normal reviewed route for GitHub Pages,
   then verify the live site (below) — do not claim "deployed" from
   a push alone.

### Verify the live site

```bash
curl -I https://nexastream.org/                     # 200
curl -I https://nexastream.org/privacy.html         # 200
curl -I https://nexastream.org/terms.html           # 200
curl -I https://nexastream.org/child-safety.html    # 200
curl -I https://nexastream.org/delete-account.html  # 200
curl -I https://nexastream.org/support.html         # 200
```

### Hard rules for any backend deploy (when/if one is approved)

- **Never reuse the `JWT_SECRET` that leaked in this repo's history.**
  Generate a brand-new secret outside the repo at first deploy and
  inject it only via the provider's secret store / environment.
  See `SECURITY.md`.
- **Demo seed data never goes to production.** Seeds such as the
  Worker's `seed.sql` (demo videos) are for local/disposable
  environments only. Never run them against a production database,
  and never present demo data as real data.
- Credentials (GitHub, Cloudflare, etc.) are never committed and
  never pasted into chat; use the provider's secret store.

---

## Gated / non-production routes (approval required — not live)

Everything below documents the Cloudflare/Vercel experiment stack
(Next.js static export, Worker API, D1, R2) as it was built. It is
kept for reference. **None of it is the official production route,
and none of it may be deployed without the owner's explicit manual
approval for that exact run.** Earlier versions of this file wrongly
presented the Cloudflare route as production and claimed pushing to
`main` auto-deploys it; that is not the operating procedure.

### Workflows in this repo

| Workflow | What it would do if approved and run |
|---|---|
| `.github/workflows/deploy-site.yml` | Builds `apps/site` + `apps/web` statics and deploys a merged artifact to GitHub Pages — gated, manual approval required; note this would replace the root-SPA site, so it needs extra care |
| `.github/workflows/deploy-cloudflare.yml` | Builds the root Next.js static export (`out/`) and deploys to Cloudflare Pages — gated, manual approval required |
| `.github/workflows/deploy-api.yml` | Deploys the Worker API and runs D1 schema steps — gated, manual approval required; demo seed must never run against production |
| `.github/workflows/deploy-vercel.yml` | Legacy Vercel deployment of the Next.js app — gated, manual approval required |
| `.github/workflows/ci.yml` | Backend syntax checks + frontend build (CI only, no deploy) |
| `.github/workflows/security.yml` | Security scan (no deploy) |

### Worker API (experiment)

Manual deploy, only with approval:

```bash
cd workers/api
npm install
wrangler login                    # one-time
wrangler deploy                   # deploy Worker code
```

D1 schema (idempotent — `CREATE TABLE IF NOT EXISTS`):

```bash
wrangler d1 execute nexastream-db --remote --file=schema.sql
# DO NOT run seed.sql against production: it inserts demo data.
# Seed is for local/disposable databases only.
```

The v3.0 API added two tables: `watchlist` and `favorites` (created
by the schema above).

Verify (experiment endpoint, not production):

```bash
curl https://nexastream-api.railancosta.workers.dev/api/health
curl "https://nexastream-api.railancosta.workers.dev/api/categories"
```

### Next.js frontend to Cloudflare Pages (experiment)

Only with approval, and only with these repo secrets set
(`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`):

```bash
# Repo root (the Next.js app in src/, not apps/web)
npm ci
npx next build          # produces ./out (static export)
npx wrangler pages deploy ./out --project-name=nexastream
```

The Next.js app calls the Worker at
`nexastream-api.railancosta.workers.dev` by default (see
`src/lib/api.ts`). To point a build at a different API, set
`NEXT_PUBLIC_API_URL` or use the `?api=` query override (stored in
`localStorage.ns_api`).

### API endpoints (experiment Worker, v3.0)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | Category list with counts + labels/icons |
| GET | `/api/videos?category=&type=&sort=` | Filtered video list (recent/popular) |
| GET | `/api/videos/:id?viewer=` | Video detail + view increment + viewer state (liked/watchlisted/favorited) |
| GET | `/api/videos/:id/related` | Related videos (same category + popular fill) |
| GET | `/api/feed?tab=trending` | Trending feed tab |
| POST/DELETE | `/api/watchlist/:id` | Toggle watchlist (auth) |
| GET | `/api/watchlist` | List watchlist (auth) |
| POST/DELETE | `/api/favorites/:id` | Toggle favorites (auth) |
| GET | `/api/favorites` | List favorites (auth) |
| GET | `/api/history` | Watch history grouped by video (auth) |
| GET | `/api/search?q=&category=&type=&sort=` | Search with filters (title/desc/category/creator) |

### Rollback

For the **official GitHub Pages site**, roll back by reverting the
offending commit through the normal reviewed route (with owner
approval) and re-verifying the live URLs above.

`scripts/rollback.sh` exists in the repo for the experiment stack;
review what it does before running it, and only with approval.
Redeploying a previous commit of the experiment stack follows the
gated steps above — it is not a production rollback path.

### R2 upload support (experiment Worker, v3.1)

The v3.1 Worker code adds video uploads backed by Cloudflare R2.
Browsers upload directly to R2 (presigned S3 URLs) or through the
Worker proxy; the Worker registers the object in D1 and serves it
back with HTTP Range support. All of this is gated/non-production.

Create the bucket (only with approval):

```bash
cd workers/api
wrangler r2 bucket create nexastream-videos
```

The bucket binding `BUCKET` is declared in `workers/api/wrangler.toml`:

```toml
[[r2_buckets]]
binding = "BUCKET"
bucket_name = "nexastream-videos"
```

Presigned uploads need an **S3 API token** (not the regular
Cloudflare API token): dashboard → **R2 → Manage R2 API Tokens →
Create API Token** (Object Read & Write, scope `nexastream-videos`).
Store credentials as Worker secrets (never commit them):

```bash
cd workers/api
wrangler secret put R2_ACCESS_KEY_ID
wrangler secret put R2_SECRET_ACCESS_KEY
```

Non-secret config in `workers/api/wrangler.toml`:

```toml
[vars]
R2_ACCOUNT_ID = "your-cloudflare-account-id"
R2_BUCKET_NAME = "nexastream-videos"
R2_S3_ENDPOINT = "https://<account-id>.r2.cloudflarestorage.com"
R2_S3_REGION = "auto"
# MAX_UPLOAD_SIZE = "4294967296"   # default 4 GiB
```

> **Proxy fallback**: if `R2_ACCESS_KEY_ID`/`R2_SECRET_ACCESS_KEY`
> are not set, the API falls back to **proxy mode** — the Worker
> receives the file bytes via `PUT /api/upload/proxy` and stores them
> through the `BUCKET` binding. This works for files up to the Worker
> request limit (~100 MB); use presigned uploads for large files.

R2 bucket CORS (required for browser uploads):

```bash
wrangler r2 bucket cors set nexastream-videos --rules '[{"AllowedOrigins":["https://nexastream.org","http://localhost:3000"],"AllowedMethods":["GET","HEAD","PUT","POST","DELETE"],"AllowedHeaders":["*"],"ExposeHeaders":["ETag","Content-Length","Content-Range"],"MaxAgeSeconds":3600}]'
```

D1 schema for uploads (adds `pending_uploads` table and the
`r2_key`, `file_size`, `mime_type`, `thumb_r2_key` columns to
`videos`; the Worker also runs an idempotent `ensureUploadSchema()`
migration on first upload):

```bash
wrangler d1 execute nexastream-db --remote --file=schema.sql
```

Deploy and smoke-test the experiment Worker (approval required;
use your own test account, never demo seed in production):

```bash
cd workers/api
npm install
wrangler deploy
curl https://nexastream-api.railancosta.workers.dev/api/health
```

Upload flow endpoints (experiment, v3.1):

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/upload/presign` | Auth. Returns R2 keys + presigned URL or proxy mode |
| PUT | `/api/upload/proxy` | Auth. Worker-relay upload of video/thumbnail bytes |
| POST | `/api/upload/multipart/init` | Auth. Start S3 multipart upload (large files) |
| POST | `/api/upload/multipart/part-url` | Auth. Presigned URL for one part |
| POST | `/api/upload/multipart/complete` | Auth. Complete S3 multipart upload |
| POST | `/api/upload/complete` | Auth. Register uploaded object in D1 |
| GET/HEAD | `/api/videos/stream/:r2Key` | Stream video with HTTP Range support |
| GET/HEAD | `/api/videos/thumb/:r2Key` | Stream thumbnail image |
