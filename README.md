# MLD website

Bilingual (English / Simplified Chinese) website and content management system for
**MLD Star Chain Cloud Technology (UK) Co., Ltd** (MLD星链云科技（英国）有限公司).

- Public site: `/en/...` and `/zh/...` (visitors are sent to their browser's language; the choice is remembered)
- Admin ("MLD Studio"): `/studio` (not linked from the public site, not indexed by search engines)

Built with [Next.js](https://nextjs.org) and [Payload CMS](https://payloadcms.com) 3, PostgreSQL, and a
hand-built design system (no UI kit). Light, dark and automatic appearance.

## Launch checklist

The admin dashboard opens with a **Launch checklist**. It shows, in English or Chinese, what is still missing:
legal disclosures, the enquiry email recipient, team profiles, real projects, and (for administrators) whether the
site address, image storage and email sending are connected. Each item links to the place where it is fixed, and
the list folds away once everything is done.

## What the admin can edit

Everything visible on the site. Switch **Locale** (top right of the admin) between *English* and
*简体中文* to edit each language. The admin interface itself can also be shown in Chinese
(Account → Language).

| Area | What it controls |
| --- | --- |
| **Pages** | Every page is built from sections: hero, tile grid, image and text, key figures, quote, text, gallery, call to action, and automatic lists (sectors, projects, team, news, contact). Reorder, add or remove sections freely. The page with slug `home` is the home page. |
| **What we do** | The six sectors. Each has its own page at `/what-we-do/<slug>`. |
| **Projects** | Project case studies with country, status, sector, key facts and gallery. A draft example shows the fields. |
| **Our Team** | Name, position, portrait, short and full biography, group (leadership / team / advisers), order, show/hide. The two founders are pre-filled but **hidden** until confirmed. |
| **News** | Articles with date, cover image and body. |
| **Media library** | All images. Alt text and captions in both languages. Click an image to set its focal point. |
| **Enquiries** | Messages from the contact form. |
| **Company & site settings** | Logos (light/dark), contact details, social links, legal disclosures (company number, registered office). |
| **Main menu / Footer** | Navigation links. |
| **Users** | Administrators manage users; editors manage content only. The last administrator cannot be deleted or downgraded. |

**Images per language:** every image field is translatable. Leave the Chinese version empty to reuse the
English image; upload a different one if the Chinese site needs it (for example, an image with Chinese text).

**Drafts and preview:** pages, sectors, projects and news can be saved as drafts, previewed (Live Preview /
Preview buttons) and published when ready. Up to 30 previous versions are kept and can be restored.

## Local development

Requirements: Node.js 22+, pnpm 10, PostgreSQL 16.

```bash
cp .env.example .env          # fill in DATABASE_URL, PAYLOAD_SECRET
pnpm install
pnpm seed                     # loads the company-profile content (empty database only)
pnpm dev                      # http://localhost:3000  ·  admin: http://localhost:3000/studio
```

If no admin user exists, `/studio` asks you to create one; the first account is always an administrator.
To create one during seeding instead, set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`. Admin passwords must be at least 12 characters.

To update the wording of an existing site to the copy in `src/seed` without wiping it, run
`pnpm seed -- --refresh-copy` (on the live site: GitHub → Actions → *Seed production content* → *Refresh website copy*).
This rewrites the pages, sectors and menus, and keeps news, projects, team members, enquiries, users, images and
the contact and legal details in Settings. Changes made to those pages in the admin are replaced.

Other commands: `pnpm test` (unit tests), `pnpm generate:types` (after changing collections),
`pnpm migrate:create <name>` (after changing collections, before deploying).

## Deployment

### Option A: Cloudflare Workers + Neon Postgres + Cloudflare R2 (Workers Paid, $5 a month)

The step-by-step guide, including moving the domain from Netlify, is in
[docs/cloudflare-setup.md](docs/cloudflare-setup.md). In short: create a Hyperdrive configuration for
the Neon database, an R2 bucket `mld-next-cache` for the page cache and a public custom domain for the
photo bucket, then import this repository in Workers & Pages with build command
`pnpm build:cloudflare` and deploy command `pnpm deploy:cloudflare`. Settings that are not secret are in
`wrangler.jsonc`; secrets are added in the Cloudflare dashboard.

### Option A2: Netlify + Neon Postgres + Cloudflare R2

The Free plan works but shows a "Powered by Netlify" badge on the site.

The full step-by-step guide is in [docs/netlify-setup.md](docs/netlify-setup.md). In short:

1. Create a Neon Postgres database and a Cloudflare R2 bucket (with an API token and a CORS rule
   that allows uploads from the site's address).
2. Import this repository in Netlify. `netlify.toml` sets the build; production builds apply database
   migrations first (`scripts/build-deploy.mjs`).
3. Set the environment variables in Netlify: `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`,
   the `S3_*` values for R2, and the `SMTP_*` / `EMAIL_FROM*` values.
4. Load the starting content once: add the same database, secret, address and `S3_*` values as GitHub
   repository secrets and run GitHub → Actions → *Seed production content*.
5. Add the domain in Netlify, set `NEXT_PUBLIC_SERVER_URL` to it, and redeploy.

Uploads go straight from the browser to R2, because Netlify functions accept request bodies of about
4.5 MB at most. Netlify's Free plan allows commercial use but has a hard monthly credit limit; if it is used
up, the site shows "Site not available" until the next month (see the guide).

### Option B/C: Alibaba Cloud ECS or a UK virtual server (Docker)

```bash
cp .env.example .env    # fill in values, including POSTGRES_PASSWORD
docker compose up -d --build
docker compose exec app pnpm seed   # once
```

Put a reverse proxy with HTTPS (Caddy or Nginx + Let's Encrypt) in front of port 3000. For Alibaba Cloud,
OSS can be used for media via the `S3_*` variables. Back up the `pgdata` and `media` volumes daily.

## Reaching visitors in mainland China

The site avoids services that are blocked in mainland China: fonts are self-hosted, there is no Google
Analytics, reCAPTCHA or embedded Google Maps, and the admin does not load Gravatar. Reachability then depends
mainly on the hosting provider (see the hosting options above).

## Before launch

- Replace the logo with the original vector/transparent artwork (Settings → Logo).
- Enter the company number and registered office (Settings → Legal). UK law requires them on the website.
- Confirm the telephone numbers and use a business email address on the new domain.
- Confirm the photographs from the company profile are licensed for web use (recorded in each image's
  *Credit / licence* field), or replace them with real project photography.
- Have the privacy notice, cookie notice and terms reviewed by the company.
- Have a native speaker review the final Chinese copy.
