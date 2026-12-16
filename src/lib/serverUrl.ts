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

/**
 * Addresses the admin may be used from. Payload refuses saves made from any other address (CSRF
 * protection), so the project's own *.netlify.app address stays usable for editing after the
 * domain is connected, and while the domain is still waiting for DNS.
 */
export const adminOrigins = (): string[] => {
  const origins = new Set<string>([serverUrl()])
  const add = (value?: string) => {
    try {
      if (value?.trim()) origins.add(new URL(value.trim()).origin)
    } catch {
      // ignore malformed values
    }
  }
  // Netlify's main address for the project (the custom domain once connected).
  add(process.env.URL)
  // The permanent https://<site-name>.netlify.app address, recorded at build time in next.config.ts.
  add(process.env.NETLIFY_SITE_ADDRESS)
  if (process.env.SITE_NAME) add(`https://${process.env.SITE_NAME}.netlify.app`)
  // The www and bare forms of the domain, whichever one is not the main address.
  try {
    const u = new URL(serverUrl())
    if (u.protocol === 'https:' && !/\.netlify\.app$/i.test(u.hostname)) {
      const other = u.hostname.startsWith('www.') ? u.hostname.slice(4) : `www.${u.hostname}`
      origins.add(`https://${other}`)
    }
  } catch {
    // ignore
  }
  return [...origins]
}
