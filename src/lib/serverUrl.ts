/**
 * The public address of the site, without a trailing slash.
 *
 * Set NEXT_PUBLIC_SERVER_URL to the live domain (e.g. https://www.example.co.uk). On Netlify,
 * until that is set, the project's main address (URL, e.g. https://mld.netlify.app) is used so
 * that links in the sitemap, share previews and password-reset emails still point somewhere real.
 */
export const serverUrl = (): string => {
  const explicit = process.env.NEXT_PUBLIC_SERVER_URL?.trim()
  if (explicit) return explicit.replace(/\/+$/, '')
  const netlify = process.env.URL?.trim()
  if (process.env.NETLIFY === 'true' || process.env.SITE_ID) {
    if (netlify) return netlify.replace(/\/+$/, '')
  }
  return 'http://localhost:3000'
}

/** True while the site is reached on its temporary *.netlify.app address rather than its domain. */
export const onTemporaryAddress = (): boolean => {
  try {
    return /\.netlify\.app$/i.test(new URL(serverUrl()).hostname)
  } catch {
    return false
  }
}
