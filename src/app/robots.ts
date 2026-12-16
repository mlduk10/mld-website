import { onTemporaryAddress, serverUrl } from '@/lib/serverUrl'
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const base = serverUrl()
  // Deploy previews, branch deploys and the temporary *.netlify.app address must never be
  // indexed; only the real domain is. DEPLOY_CONTEXT is fixed at build time (next.config.ts).
  const context = process.env.DEPLOY_CONTEXT
  if ((context && context !== 'production') || onTemporaryAddress()) {
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/studio', '/api', '/next'] }],
    sitemap: `${base}/sitemap.xml`,
  }
}
