/**
 * The public address of the site, without a trailing slash.
 *
 * Set NEXT_PUBLIC_SERVER_URL to the live domain (e.g. https://www.example.co.uk). On Vercel,
 * until that is set, the project's production *.vercel.app address is used so that links in
 * the sitemap, share previews and password-reset emails still point somewhere real.
 */
export const serverUrl = (): string => {
  const explicit = process.env.NEXT_PUBLIC_SERVER_URL?.trim()
  if (explicit) return explicit.replace(/\/+$/, '')
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
  if (vercel) return `https://${vercel.replace(/\/+$/, '')}`
  return 'http://localhost:3000'
}
