import { serverUrl } from '@/lib/serverUrl'
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const base = serverUrl()
  // Vercel preview deployments must never be indexed.
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') {
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/studio', '/api', '/next'] }],
    sitemap: `${base}/sitemap.xml`,
  }
}
