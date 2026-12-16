# Setting up the MLD website on Netlify, Neon and Cloudflare R2

This guide replaces the earlier Vercel steps. It takes about an hour. You need:

- the GitHub account that holds the `mld-website` repository,
- an email address for the three new accounts (Neon, Cloudflare, Netlify),
- a bank card for Cloudflare R2 (the free allowance is enough for this site, but Cloudflare asks for an R2
  subscription before the first bucket can be created),
- the SMTP details of the mailbox that will send website email (for example Microsoft 365 or Google Workspace).

What each service does:

| Service | Job | Plan |
| --- | --- | --- |
| Netlify | Builds and runs the website and the admin (`/studio`) | Free |
| Neon | The PostgreSQL database (all text content, users, enquiries) | Free |
| Cloudflare R2 | Stores uploaded images | Free allowance (10 GB) |
| GitHub Actions | Loads the starting content once | Free |

Keep a private note (for example in a password manager) of every value you copy below. Several are secrets
and are shown only once.

---

## Before you start: the Netlify Free plan's limits

Netlify allows commercial use on the Free plan. It gives **300 credits a month** with a hard limit. At the time
of writing, Netlify charges:

| What | Credits |
| --- | --- |
| Each production deploy (every change merged into `main`) | 15 |
| 1 GB of data sent to visitors | 20 |
| 10,000 visits to pages or files | 2 |
| 1 GB-hour of server time | 10 |

Deploy previews of pull requests, failed deploys and form submissions cost nothing. Editing content in the
admin does **not** start a deploy and costs no deploy credits.

If the credits run out, Netlify pauses the site and visitors see "Site not available" until the next month,
unless you upgrade to Pro (US$20 a month, 3,000 credits). Check usage in Netlify's team **Usage and billing** page. In practice: merge code changes in batches rather than one at a time.

Netlify's Free plan runs the site's server code in **US East (Ohio)**; choosing London needs the Pro plan. The
database is therefore created in Ohio too, so the two are close together. Visitors still get pages from
Netlify's worldwide network.

> **Data protection note.** Contact-form enquiries and admin accounts are stored in the Neon database in the
> United States, and the site's server code runs there. Neon, Netlify and Cloudflare are US companies, so the
> data is processed in the US wherever it is stored. Make sure the privacy notice names these providers and
> describes the international transfer. Have the company check this wording.

---

## Step 1. Create the database (Neon)

1. Go to <https://neon.com> and sign up.
2. Create a project:
   - **Project name:** `mld-website`
   - **Postgres version:** the default
   - **Cloud provider:** AWS
   - **Region:** **AWS US East 2 (Ohio)**
3. On the project dashboard, select **Connect**.
4. Make sure **Connection pooling** is switched **on** (the host name then contains `-pooler`).
5. Copy the connection string. It looks like
   `postgresql://neondb_owner:…@ep-…-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require`.
   This is your **`DATABASE_URL`**. It contains the database password: treat it as a secret.

Neon's Free plan includes 100 compute hours a month for this project. The database switches itself off after
5 minutes without visitors and starts again on the next request (the first page after a quiet spell can take
a second longer).

---

## Step 2. Create the image storage (Cloudflare R2)

### 2a. Create the bucket

1. Go to <https://dash.cloudflare.com/sign-up> and sign up (or sign in).
2. In the left menu, open **Storage & databases → R2 → Overview**.
3. If asked, complete the checkout to add an **R2 subscription** (there is no charge within the free
   allowance).
4. Select **Create bucket**.
   - **Bucket name:** `mld-media`
   - **Location:** Automatic
   - **Default storage class:** Standard
5. Select **Create bucket**. Leave public access **off**; the website serves the images itself.

### 2b. Allow uploads from the admin

Images are uploaded from the editor's browser straight to the bucket, so the bucket must accept them from the
website's address.

1. Open the `mld-media` bucket and go to **Settings**.
2. Under **CORS Policy**, select **Add CORS policy** (or **Edit**) and paste the following. Replace
   `YOUR-NAME` with the Netlify project name you will choose in Step 3 (for example `mld-website`), and the
   other two lines with the real domain. You can add the domain later.

   ```json
   [
     {
       "AllowedOrigins": [
         "https://YOUR-NAME.netlify.app",
         "https://your-domain.co.uk",
         "https://www.your-domain.co.uk"
       ],
       "AllowedMethods": ["GET", "PUT"],
       "AllowedHeaders": ["Content-Type", "If-None-Match"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

3. Save.

### 2c. Create the access key

1. Go back to **Storage & databases → R2 → Overview**.
2. Next to **API Tokens**, select **Manage**.
3. Select **Create Account API token**.
   - **Token name:** `mld-website`
   - **Permissions:** **Object Read & Write**
   - **Specify bucket(s):** **Apply to specific buckets only** → `mld-media`
4. Select **Create API Token**. Copy these three values now (the secret is shown only once):

| Shown as | Use it as |
| --- | --- |
| Access Key ID | **`S3_ACCESS_KEY_ID`** |
| Secret Access Key | **`S3_SECRET_ACCESS_KEY`** (secret) |
| Endpoint for S3 clients, `https://<ACCOUNT_ID>.r2.cloudflarestorage.com` | **`S3_ENDPOINT`** |

---

## Step 3. Create the website (Netlify)

### 3a. Prepare the values

Generate the **`PAYLOAD_SECRET`** (it signs admin logins). On a Mac or Linux terminal run
`openssl rand -hex 32` and copy the 64-character result. (Alternatively use a password manager's generator,
64 characters, letters and numbers only.) Treat it as a secret and never change it after launch, or everyone
is signed out.

### 3b. Import the repository

1. Go to <https://app.netlify.com/signup> and sign up **with GitHub**.
2. Select **Add new project → Import an existing project → GitHub**, and authorise Netlify. When GitHub asks
   which repositories Netlify may use, choose **Only select repositories** → `mld-website`.
3. Pick the `mld-website` repository.
4. On the settings page:
   - **Project name:** choose it now (for example `mld-website`). The site address will be
     `https://mld-website.netlify.app`. If the name is taken, pick another and use it everywhere below.
   - **Branch to deploy:** `main`
   - Leave the build command and publish directory as Netlify fills them in (they come from `netlify.toml`).
5. Select **Add environment variables** and add every row below. For the ones marked *secret*, tick
   **Contains secret values**. Leave the scopes as **All scopes** and the value the same for all deploy contexts.

| Key | Value |
| --- | --- |
| `DATABASE_URL` | From Step 1 (secret) |
| `PAYLOAD_SECRET` | From Step 3a (secret) |
| `NEXT_PUBLIC_SERVER_URL` | `https://YOUR-NAME.netlify.app` (no slash at the end) |
| `S3_BUCKET` | `mld-media` |
| `S3_REGION` | `auto` |
| `S3_ENDPOINT` | From Step 2c |
| `S3_ACCESS_KEY_ID` | From Step 2c |
| `S3_SECRET_ACCESS_KEY` | From Step 2c (secret) |
| `SMTP_HOST` | Your mail provider's SMTP server, e.g. `smtp.office365.com` (Microsoft 365) or `smtp.gmail.com` (Google Workspace) |
| `SMTP_PORT` | `587` |
| `SMTP_SECURE` | `false` |
| `SMTP_USER` | The sending mailbox, e.g. `no-reply@your-domain.co.uk` |
| `SMTP_PASS` | That mailbox's password or app password (secret) |

Microsoft 365 turns off SMTP sign-in by default; an administrator must enable **Authenticated SMTP** for the
sending mailbox. Google Workspace needs an **app password** (2-step verification on).
| `EMAIL_FROM` | The same sending address |
| `EMAIL_FROM_NAME` | `MLD Website` |

6. Select **Deploy**. The first build takes a few minutes. It also creates the database tables. When it shows
   **Published**, open the address.

The home page will be mostly empty until Step 4.

If you forgot a variable: **Project configuration → Environment variables**, add it, then
**Deploys → Trigger deploy**. Changes to variables only take effect after a new deploy.

---

## Step 4. Load the starting content (GitHub Actions)

The starting pages, sectors, menus and the 16 photographs from the company profile are loaded by a GitHub
Action, which uses the same database and bucket.

1. On GitHub, open the repository → **Settings → Secrets and variables → Actions**.
2. If there is an old `BLOB_READ_WRITE_TOKEN` secret from the Vercel set-up, delete it.
3. Select **New repository secret** for each row (same values as in Netlify):

| Name | Value |
| --- | --- |
| `DATABASE_URL` | From Step 1 |
| `PAYLOAD_SECRET` | From Step 3a |
| `NEXT_PUBLIC_SERVER_URL` | `https://YOUR-NAME.netlify.app` |
| `S3_BUCKET` | `mld-media` |
| `S3_REGION` | `auto` |
| `S3_ENDPOINT` | From Step 2c |
| `S3_ACCESS_KEY_ID` | From Step 2c |
| `S3_SECRET_ACCESS_KEY` | From Step 2c |

4. Go to the **Actions** tab → **Seed production content** → **Run workflow**. Leave **What to do** on
   **Load starting content** and select **Run workflow**.
5. Wait for the green tick (about two minutes). If it fails at "Check the secrets are set", the error lists
   the secrets that are missing.

Running it again does nothing once pages exist, so it is safe. The **Refresh website copy** option rewrites the
pages, sectors and menus with the wording in the code; it replaces edits made to those pages in the admin.

---

## Step 5. Create the administrator account

Do this straight after Step 4: until an account exists, anyone who opens the admin could create the first one.

1. Open `https://YOUR-NAME.netlify.app/studio`.
2. Fill in the form. The first account is always an administrator.
3. On the dashboard, the **Launch checklist** lists what is still missing (company number, registered office,
   domain, email and so on).
4. Test an upload: **Media library → Create new**, choose a photo larger than 5 MB, save. If the upload fails,
   check the CORS policy in Step 2b: every address you use the admin from (the `*.netlify.app` address
   and the domain, with and without `www.`) must be listed exactly, with `https://` and no slash at the end.
5. Test email: sign out, select **Forgot password?**, and check the reset email arrives. Then send a test
   enquiry through the contact page.

---

## Step 6. Connect the domain

1. In Netlify: **Domain management → Add a domain**, enter `www.your-domain.co.uk`, and follow the DNS
   instructions Netlify shows at your domain registrar (usually a `CNAME` record for `www` pointing to
   `YOUR-NAME.netlify.app`, and a record for the bare domain that Netlify specifies). Netlify adds HTTPS
   automatically once DNS has updated (minutes to a few hours).
2. Change `NEXT_PUBLIC_SERVER_URL` in Netlify to `https://www.your-domain.co.uk`, and in GitHub
   (**Settings → Secrets and variables → Actions**) as well.
3. Make sure the domain is in the R2 CORS policy (Step 2b).
4. Netlify: **Deploys → Trigger deploy → Clear cache and deploy**.

Search engines are kept away from the `*.netlify.app` address and from deploy previews; only the real domain
is indexed.

---

## Good to know

- **Deploy previews** (built for each pull request) use the live database and bucket. Look, but don't edit
  content on a preview address: edits there change the live site.
- **Changing code:** merging a pull request into `main` deploys automatically and applies any database changes
  first. Each one costs 15 credits on the Free plan.
- **Backups:** Neon's Free plan keeps only a short restore history. Export the database regularly, for
  example with `pg_dump "<DATABASE_URL>" > mld-backup.sql` on a computer with PostgreSQL installed.
- **Images:** uploads up to 20 MB are accepted. The site creates smaller versions for phones and serves
  modern formats automatically.
- **If you outgrow the Free plan:** Netlify Pro (US$20 a month) adds credits and the London region. If the
  server region is moved to London, create a new Neon project in AWS Europe West 2 (London) and move the data
  across, so the database stays next to the server.
