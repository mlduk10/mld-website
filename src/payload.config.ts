import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { en } from '@payloadcms/translations/languages/en'
import { zh } from '@payloadcms/translations/languages/zh'
import path from 'path'
import { buildConfig, type Plugin } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Enquiries } from './collections/Enquiries'
import { Media } from './collections/Media'
import { News } from './collections/News'
import { Pages } from './collections/Pages'
import { Projects } from './collections/Projects'
import { Sectors } from './collections/Sectors'
import { TeamMembers } from './collections/TeamMembers'
import { Users } from './collections/Users'
import { Footer } from './globals/Footer'
import { Header } from './globals/Header'
import { Settings } from './globals/Settings'
import { adminOrigins } from './lib/serverUrl'
import { workerSmtpAdapter } from './lib/workerEmail'
import { workerPg } from './lib/workerPg'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const plugins: Plugin[] = []

const mediaPublicUrl = (process.env.MEDIA_PUBLIC_URL || '').trim().replace(/\/+$/, '')

// True inside the deployed Cloudflare Worker (and `pnpm preview`); false in `next build`, the
// Payload CLI (migrations, seeding), local development and any Node.js hosting.
const isWorkerd = typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers'

// On Cloudflare the database is reached through Hyperdrive (binding HYPERDRIVE in
// wrangler.jsonc), which keeps warm connections to Neon close to it. Everywhere else, or if
// the binding is missing, DATABASE_URL is used directly.
let databaseUrl = process.env.DATABASE_URL || ''
if (isWorkerd) {
  const { getCloudflareContext } = await import('@opennextjs/cloudflare')
  const { env } = await getCloudflareContext({ async: true })
  const hyperdrive = (env as { HYPERDRIVE?: { connectionString: string } }).HYPERDRIVE
  if (hyperdrive?.connectionString) databaseUrl = hyperdrive.connectionString
  // The Worker's settings and secrets, in case this file is loaded before they are copied into
  // process.env.
  for (const [key, value] of Object.entries(env as Record<string, unknown>)) {
    if (typeof value === 'string' && !process.env[key]) process.env[key] = value
  }
  const missing = [
    'PAYLOAD_SECRET',
    'S3_BUCKET',
    'S3_ACCESS_KEY_ID',
    'S3_SECRET_ACCESS_KEY',
  ].filter((key) => !process.env[key])
  if (missing.length) {
    console.error(
      `Missing Worker settings: ${missing.join(', ')}. Add them in Cloudflare: Workers & Pages → mld-website → Settings → Variables and Secrets.`,
    )
  }
}

// Media storage: any S3-compatible bucket (Cloudflare R2, AWS S3, Alibaba Cloud OSS).
// Falls back to the local disk when it is not configured (local development only). The plugin is
// always registered, switched on or off, so the admin's import map is the same in every setup.
{
  plugins.push(
    s3Storage({
      enabled: Boolean(process.env.S3_BUCKET),
      // Keep the storage fields (such as the object key) in the database schema whether or not
      // the bucket is configured, so migrations are the same everywhere.
      alwaysInsertFields: true,
      collections: {
        // With MEDIA_PUBLIC_URL set (e.g. https://media.mldstar.co.uk, the bucket's public custom
        // domain), photos are linked straight from the bucket: Cloudflare serves them from its
        // cache and resizes them for next/image. Otherwise they are served through /api/media/file/.
        media: mediaPublicUrl
          ? {
              disablePayloadAccessControl: true,
              generateFileURL: ({ filename, prefix }) =>
                `${mediaPublicUrl}/${prefix ? `${prefix}/` : ''}${encodeURIComponent(filename)}`,
            }
          : true,
      },
      bucket: process.env.S3_BUCKET || '',
      config: {
        region: process.env.S3_REGION || 'auto',
        endpoint: process.env.S3_ENDPOINT || undefined,
        forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
        // Only add checksums when the S3 API requires them. By default the AWS SDK puts the CRC32
        // of an empty body (x-amz-checksum-crc32=AAAAAA==) into the presigned upload URLs used for
        // browser uploads, so Cloudflare R2 rejects every real file as not matching.
        requestChecksumCalculation: 'WHEN_REQUIRED',
        responseChecksumValidation: 'WHEN_REQUIRED',
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
      // Upload straight from the browser to the bucket. Netlify functions and Workers limit the
      // size of request bodies, which many photos exceed. The bucket needs a CORS rule for this
      // (see docs/netlify-setup.md).
      clientUploads: process.env.S3_CLIENT_UPLOADS !== 'false',
    }),
  )
}

// Email (enquiry notifications, password resets). The sender defaults to the SMTP account itself,
// which mail servers accept; EMAIL_FROM can name another address the account may send from.
const smtpPort = Number(process.env.SMTP_PORT || 587)
const smtpSecure = (process.env.SMTP_SECURE || '').trim().toLowerCase()
const smtpSettings = {
  host: (process.env.SMTP_HOST || '').trim(),
  port: smtpPort,
  // Port 465 is encrypted from the start, so it counts as secure when SMTP_SECURE is not set.
  secure: smtpSecure ? smtpSecure === 'true' : smtpPort === 465,
  user: (process.env.SMTP_USER || '').trim(),
  pass: process.env.SMTP_PASS || '',
}
// Without EMAIL_FROM: the SMTP account when it is an email address (Microsoft 365, Google
// Workspace), otherwise no-reply@ the site's domain (Resend's user name is just "resend").
const siteDomain = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SERVER_URL || '').hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
})()
const emailFrom = {
  defaultFromAddress:
    (process.env.EMAIL_FROM || '').trim() ||
    (smtpSettings.user.includes('@') ? smtpSettings.user : '') ||
    `no-reply@${siteDomain || 'example.com'}`,
  defaultFromName: process.env.EMAIL_FROM_NAME || 'MLD Website',
}
const email = !smtpSettings.host
  ? undefined
  : isWorkerd
    ? // Nodemailer cannot open secure connections inside a Worker (see src/lib/smtp.ts).
      workerSmtpAdapter({ ...smtpSettings, ...emailFrom })
    : nodemailerAdapter({
        ...emailFrom,
        transportOptions: {
          host: smtpSettings.host,
          port: smtpSettings.port,
          secure: smtpSettings.secure,
          auth: { user: smtpSettings.user, pass: smtpSettings.pass },
        },
      })

export default buildConfig({
  // Left empty on purpose, so the admin calls its own address (e.g. image uploads ask the
  // server for an upload link). With the domain set here, the admin on mld-website.netlify.app
  // sent those calls to the domain, which the browser blocks. Payload then takes the address
  // from each request, accepting only the addresses listed in csrf below (used, for example,
  // in password-reset emails). Public links (sitemap, share images) still use serverUrl().
  serverURL: '',
  // Saves from the admin are accepted only from these addresses (Payload's CSRF protection).
  csrf: adminOrigins(),
  routes: { admin: '/studio' },
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: ' · MLD Studio',
      robots: 'noindex, nofollow',
      icons: [{ rel: 'icon', type: 'image/png', url: '/brand/mld-mark.png' }],
    },
    avatar: 'default',
    dateFormat: 'd MMM yyyy, HH:mm',
    components: {
      beforeDashboard: ['/components/admin/LaunchChecklist#LaunchChecklist'],
      // Permanent deletes need Confirm to be pressed and held (or selected twice).
      providers: ['/components/admin/HoldToConfirm#HoldToConfirm'],
      graphics: {
        Logo: '/components/admin/Graphics#AdminLogo',
        Icon: '/components/admin/Graphics#AdminIcon',
      },
    },
    importMap: { baseDir: path.resolve(dirname) },
    livePreview: {
      url: ({ data, collectionConfig, locale }) => {
        const loc = (typeof locale === 'string' ? locale : locale?.code) || 'en'
        const slug = data?.slug as string | undefined
        const prefix: Record<string, string> = {
          sectors: '/what-we-do',
          projects: '/projects',
          news: '/news',
        }
        const coll = collectionConfig?.slug ?? 'pages'
        const path =
          coll in prefix
            ? `/${loc}${prefix[coll]}/${slug}`
            : `/${loc}${slug && slug !== 'home' ? `/${slug}` : ''}`
        return `/next/preview?path=${encodeURIComponent(path)}`
      },
      collections: ['pages', 'sectors', 'projects', 'news'],
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 834, height: 1112 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  i18n: {
    supportedLanguages: { en, zh },
    fallbackLanguage: 'en',
  },
  localization: {
    locales: [
      { code: 'en', label: 'English' },
      { code: 'zh', label: '简体中文' },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  collections: [Pages, Sectors, Projects, TeamMembers, News, Media, Enquiries, Users],
  globals: [Settings, Header, Footer],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  // Cloudflare Workers cannot compute password hashes with more than 100,000 PBKDF2 iterations
  // (Payload's default is 600,000). Older hashes are upgraded automatically at the next sign-in
  // on a Node.js host; see docs/cloudflare-setup.md.
  auth: { passwordHashIterations: 100000 },
  db: postgresAdapter({
    pool: { connectionString: databaseUrl },
    // In a Worker, one database connection per operation instead of a shared pool
    // (see src/lib/workerPg.ts).
    pg: isWorkerd ? workerPg : undefined,
    // Schema changes are applied by migrations in production; push in development only.
    push: process.env.NODE_ENV !== 'production',
  }),
  email,
  // Not available in the Cloudflare Worker (see next.config.ts).
  sharp: sharp || undefined,
  plugins,
  graphQL: { disable: true },
  upload: { limits: { fileSize: 20_000_000 } },
})
