import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

// Extra hosts that uploaded images may be served from. Only needed if images are served from a
// public bucket or CDN domain; by default they are served from the site's own /api/media/file/.
const mediaHosts = (process.env.MEDIA_HOSTNAMES || '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean)

const nextConfig: NextConfig = {
  // Self-contained server bundle for Docker / virtual-server hosting.
  output: process.env.NEXT_OUTPUT_STANDALONE === 'true' ? 'standalone' : undefined,
  poweredByHeader: false,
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
    remotePatterns: mediaHosts.map((hostname) => ({ protocol: 'https' as const, hostname })),
    formats: ['image/avif', 'image/webp'],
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
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
