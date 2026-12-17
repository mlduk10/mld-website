import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

// Extra hosts that uploaded images may be served from. Only needed if images are served from a
// public bucket or CDN domain; by default they are served from the site's own /api/media/file/.
const mediaPatterns: { protocol: 'http' | 'https'; hostname: string; port?: string }[] = (
  process.env.MEDIA_HOSTNAMES || ''
)
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean)
  .map((hostname) => ({ protocol: 'https' as const, hostname }))
// The bucket's public address, when photos are linked straight from it (see payload.config.ts).
try {
  if (process.env.MEDIA_PUBLIC_URL) {
    const u = new URL(process.env.MEDIA_PUBLIC_URL)
    mediaPatterns.push({
      protocol: u.protocol === 'http:' ? 'http' : 'https',
      hostname: u.hostname,
      ...(u.port ? { port: u.port } : {}),
    })
  }
} catch {
  // ignore a malformed value
}

const nextConfig: NextConfig = {
  // Self-contained server bundle for Docker / virtual-server hosting.
  output: process.env.NEXT_OUTPUT_STANDALONE === 'true' ? 'standalone' : undefined,
  poweredByHeader: false,
  // Packages with code specific to Cloudflare Workers, left for the Worker bundler
  // (https://opennext.js.org/cloudflare/howtos/workerd).
  serverExternalPackages: ['jose', 'pg-cloudflare'],
  // Netlify's deploy context (production, deploy-preview, branch-deploy) is only available while
  // building, so it is recorded here for robots.txt.
  env: {
    DEPLOY_CONTEXT: process.env.CONTEXT || '',
    // The project's permanent *.netlify.app address, so the admin keeps working there (see
    // adminOrigins in src/lib/serverUrl.ts).
    NETLIFY_SITE_ADDRESS: process.env.SITE_NAME ? `https://${process.env.SITE_NAME}.netlify.app` : '',
  },
  images: {
    localPatterns: [{ pathname: '/api/media/file/**' }, { pathname: '/brand/**' }],
    remotePatterns: mediaPatterns,
    formats: ['image/avif', 'image/webp'],
  },
  // Send visitors on the other form of the domain (www or not) to the main address, so search
  // engines see one site. Netlify does this itself; on Cloudflare it is done here.
  async redirects() {
    let main: URL
    try {
      main = new URL(process.env.NEXT_PUBLIC_SERVER_URL || '')
    } catch {
      return []
    }
    if (main.protocol !== 'https:') return []
    const other = main.hostname.startsWith('www.') ? main.hostname.slice(4) : `www.${main.hostname}`
    return [
      {
        source: '/:path*',
        has: [{ type: 'host' as const, value: other }],
        destination: `${main.origin}/:path*`,
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          // A baseline policy that cannot break the site's own scripts or styles: no plugins, no
          // <base> tag hijacking, forms only post back to this site, and no framing by other sites.
          {
            key: 'Content-Security-Policy',
            value: "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
          },
        ],
      },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
    // Cloudflare Workers cannot run sharp (a native module), so the Worker build swaps it for
    // an empty stand-in (see src/lib/noSharp.ts).
    resolveAlias: process.env.BUILD_TARGET === 'cloudflare' ? { sharp: './src/lib/noSharp.ts' } : {},
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
