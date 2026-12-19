# apps/web — ARCHIVED experimental static client (not the official site)

> ⚠️ **This folder is not a Next.js app and does not build as one.**
> It contains only a plain static client: `index.html` + `app.js`
> (+ `manifest.webmanifest` and a `public/` folder with leftover
> create-next-app assets). There is no `app/`, `pages/`, `src/`, or
> `next.config.*` here, so `next build` / `next dev` cannot work in
> this folder. The previous README was unmodified create-next-app
> boilerplate (including "edit `app/page.tsx`" and "Deploy on Vercel")
> and described a project that does not exist here.

## What production actually is

- **Official production** is the SPA at the **repository root**
  (`index.html` at the top level) plus the legal/support pages
  (`privacy.html`, `terms.html`, `child-safety.html`,
  `community-guidelines.html`, `delete-account.html`, `support.html`),
  served by **GitHub Pages** on the custom domain in the root `CNAME`
  (`nexastream.org`).
- The **full Next.js application** lives at the repository root in
  `src/` (with the root `next.config.ts` and root `package.json`).
  It is a second, separate product and is **not deployed** as the
  official site.
- This `apps/web` client is an **orphaned/archived experiment**. It is
  kept for reference only. Do not deploy it as nexastream.org, do not
  point users at it, and do not treat its behavior as production
  behavior. Note that its `index.html` references a `style.css` that
  does not exist in this folder, so it renders unstyled as-is.

## What the scripts do now

`package.json` no longer pretends this is Next.js:

- `npm run build` — dependency-free static check/copy using Node's
  `fs`: it fails with a clear message if `index.html` or `app.js` is
  missing, otherwise copies `index.html`, `app.js`,
  `manifest.webmanifest`, and the contents of `public/` into `out/`
  (the output folder the gated `deploy-site` workflow expects), and
  warns about the missing `style.css`. It does **not** bundle,
  transpile, or optimize anything.
- `npm run dev` / `npm run start` — fail immediately with a message
  explaining there is no dev/production server here. To inspect the
  archived client locally, serve this folder with any static file
  server (e.g. `python3 -m http.server`) and open `index.html`.

The unused Next.js/React/Tailwind/TypeScript/video.js dependencies
were removed from `package.json` because nothing in this folder
imports them. **`package-lock.json` in this folder is therefore
stale/obsolete**: it still pins the old Next.js dependency tree and
was intentionally not hand-edited. Before anyone runs `npm ci` here
again, regenerate or delete the lockfile in a reviewed change
(`npm install --package-lock-only` with the new `package.json`, or
remove the lockfile entirely since the build needs no dependencies).
Until then, `npm ci` in this folder will fail or install packages
nothing uses — that failure is expected, not a bug to "fix" by
restoring the Next.js scripts.
