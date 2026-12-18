# Hosting the MLD website on Cloudflare Workers

This guide moves the live site from Netlify to Cloudflare Workers. The database (Neon) and the
photo bucket (Cloudflare R2, `mld-media`) stay as they are. Netlify keeps serving the site until
step 7, so visitors see no downtime, and you can switch back at any point (see "Going back to
Netlify" at the end).

**Cost.** The Workers Paid plan is US $5 a month per Cloudflare account. It includes everything
used here: 10 million requests a month, Hyperdrive (database connections), Durable Objects (page
cache bookkeeping), 10 GB of R2 storage and 5,000 new image sizes a month from Cloudflare Images.
There is no "Powered by" badge.

**What changes for editors.** Nothing in the Studio, except that new uploads are no longer cut
into fixed sizes when saved (Workers cannot run the image library that does that). Pages still
get small, fast images, because Cloudflare resizes each photo for each screen on the fly.

---

## 1. Subscribe to the Workers Paid plan

1. Sign in at [dash.cloudflare.com](https://dash.cloudflare.com) and open the account that holds
   `mldstar.co.uk`.
2. Go to **Workers & Pages → Plans** (or **Compute → Workers → Plans**), choose **Workers Paid**
   and confirm the $5 a month subscription.

## 2. Connect the database through Hyperdrive

Hyperdrive keeps warm connections to Neon near the database, so each page that needs the
database does not have to open a new connection from scratch.

1. In Neon, open the project, click **Connect**, turn **Connection pooling off**, and copy the
   connection string (it starts `postgresql://` and its host does **not** contain `-pooler`).
2. In Cloudflare go to **Storage & Databases → Hyperdrive → Create configuration**.
3. Name: `mld-neon`. Paste the connection string. The other connection fields fill in from it.
4. Under **Caching**, turn caching **off**, so the Studio always shows what was just saved.
5. Create it, then copy the configuration **ID** (a 32-character code) and send it to Claude. It is
   not secret. Claude puts it in `wrangler.jsonc` (done: `2ac8d9d8…`).

## 3. Create the page-cache bucket

1. Go to **R2 Object Storage → Create bucket**.
2. Name: `mld-next-cache`. Leave the location on Automatic and the storage class on Standard.
   Create it. It stays private, and nothing else needs setting.

## 4. Give the photo bucket a public address

The site links photos straight from the bucket, so Cloudflare serves them from its cache.

1. Open **R2 Object Storage → mld-media → Settings**.
2. Under **Custom Domains**, click **Add**, enter `media.mldstar.co.uk` and confirm. Cloudflare
   adds the DNS record itself. Wait until the status reads **Active** (usually a minute or two).
3. Check: open `https://media.mldstar.co.uk/mld-mark.png` in a browser. It should show the MLD
   mark. (Every photo on the site is public anyway, so this exposes nothing new.)
4. Leave the bucket's CORS policy as it is. Uploads from the Studio still use it.

## 5. Merge the pull request, then sign in to the Studio once on Netlify

Cloudflare Workers can only check passwords stored with the 100,000-round PBKDF2 hash, while
Payload stored your password with 600,000 rounds. The pull request switches Payload to
100,000 rounds, and Payload re-stores a password in the new form the next time it is used to
sign in on a host that can check the old form, which Netlify can.

1. Merge the pull request. Netlify deploys it as usual (about 3 minutes).
2. Sign in to `https://mldstar.co.uk/studio` once. Every other Studio user should do the same
   before step 7. Anyone who misses this can use **Forgot password** afterwards (if email is set
   up) or ask an admin to set a new password for them.

## 6. Create the Worker from GitHub

1. Go to **Workers & Pages → Create → Import a repository**. Connect GitHub if asked, and allow
   access to the `mld-website` repository.
2. Pick the `mld-website` repository and set:
   - **Project name:** `mld-website` (must match `name` in `wrangler.jsonc`)
   - **Production branch:** `main`
   - **Build command:** `pnpm build:cloudflare`
   - **Deploy command:** `pnpm deploy:cloudflare`
   - **Builds for non-production branches:** off
3. Under **Build variables** add the following. Use the same values as in Netlify's
   **Project configuration → Environment variables**, and mark the first two as **Secret**:

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | the Neon connection string (the same one Netlify uses) |
   | `PAYLOAD_SECRET` | the same long random string Netlify uses |
   | `NODE_VERSION` | `22` |

   The build applies database migrations, as Netlify's does, so it needs the database address.
4. Click **Deploy**. The first build takes about 5 minutes.
5. When it has finished, open the Worker's **Settings → Variables and Secrets** and add these as
   type **Secret**, again with the values from Netlify:
   - `PAYLOAD_SECRET`
   - `S3_ACCESS_KEY_ID`
   - `S3_SECRET_ACCESS_KEY`
   - For email (enquiry notifications and password resets): `SMTP_HOST`, `SMTP_PORT`,
     `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and optionally `EMAIL_FROM` and `EMAIL_FROM_NAME`.
     Add all of them as type **Secret**, including the ones that are not really secret: a
     Variable of type **Text** added here is removed by the next deploy unless `keep_vars` is
     on in `wrangler.jsonc` (it is). Use either port `465` with `SMTP_SECURE` = `true`, or port
     `587` with `SMTP_SECURE` = `false` (the connection is then secured with STARTTLS). Port 25
     cannot be used from a Worker. Without `EMAIL_FROM`, email is sent from `SMTP_USER` if it is an email
     address, otherwise from `no-reply@` the site's domain. With Resend, set `EMAIL_FROM` to an
     address on the verified domain, e.g. `info@mldstar.co.uk`.

   The settings that are not secret (site address, bucket name, R2 endpoint, photo address) are
   already in `wrangler.jsonc`. Do not add them in the dashboard; each deploy would replace them.
6. Check the site on its temporary address, shown on the Worker's overview page, for example
   `https://mld-website.<your-subdomain>.workers.dev/en`. The home page, a project page and the
   Chinese pages (`/zh`) should load with their photos. (The Studio only works on the real
   domain, so leave it until step 8.)

## 7. Move the domain from Netlify to the Worker

This is the switch-over. It takes effect within a few minutes.

1. Go to the `mldstar.co.uk` zone → **DNS → Records**. Delete the records that point at Netlify:
   - the two `A` records for `mldstar.co.uk` (`75.2.60.5` and `99.83.231.61`)
   - the `CNAME` record for `www` (`mld-website.netlify.app`)

   Leave every other record (email, `media`, verification records) untouched.
2. Open **Workers & Pages → mld-website → Settings → Domains & Routes → Add → Custom domain**.
   Add `mldstar.co.uk`, then add `www.mldstar.co.uk` the same way. Cloudflare creates the DNS
   records and certificates itself. `www` addresses redirect to `mldstar.co.uk`.

## 8. Check the live site

1. Open `https://mldstar.co.uk/en` and `https://mldstar.co.uk/zh`. To confirm the Worker is
   serving them, the Netlify badge should be gone.
2. Sign in at `https://mldstar.co.uk/studio`, upload a photo to the Media library and save a small
   change to a page. Reload the page on the site; the change should show within a few seconds.
3. If email is set up, send a test message through the contact form.
4. Tell Claude it is working. Claude then turns off the `workers.dev` address (so search engines
   only see the real domain) and tidies the Netlify-only settings out of the code.

After a week or so without problems, you can delete the Netlify project (Netlify: **Project
configuration → General → Delete project**).

---

## Going back to Netlify

If anything goes wrong after step 7:

1. Worker → **Settings → Domains & Routes**: remove `mldstar.co.uk` and `www.mldstar.co.uk`.
2. DNS: add back `A` `mldstar.co.uk` → `75.2.60.5`, `A` `mldstar.co.uk` → `99.83.231.61` and
   `CNAME` `www` → `mld-website.netlify.app`, all **DNS only** (grey cloud).

Netlify keeps building every merge to `main`, so it stays current while both exist.

## How it works (for developers)

- `wrangler.jsonc`: the Worker's settings and bindings (Hyperdrive, the page-cache bucket, the
  Durable Objects, Cloudflare Images) and the settings that are not secret.
- `open-next.config.ts`: the page cache (R2 for pages, Durable Objects for the refresh queue and
  for invalidating pages when content is saved).
- `scripts/build-cloudflare.mjs`: runs migrations on `main`, then builds with the OpenNext
  Cloudflare adapter. It takes the site address and photo address from `wrangler.jsonc`.
- `src/lib/workerPg.ts`: Workers do not allow a database connection to outlive the request that
  opened it, so each database operation gets its own connection, through Hyperdrive.
- `src/lib/noSharp.ts` and `next.config.ts`: the Worker build replaces the `sharp` image library
  with an empty stand-in, so Payload stores uploads without fixed sizes.
- `auth.passwordHashIterations: 100000` in `src/payload.config.ts`: the most a Worker allows.
- Try it locally: `pnpm preview:cloudflare` (needs a `.dev.vars` file with the secrets and
  `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` set to a local database).
