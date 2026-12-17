// Cloudflare Workers build command (see docs/cloudflare-setup.md).
// Builds of the production branch apply database migrations first, so the database schema always
// matches the code being deployed. Builds of other branches only build.
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const run = (cmd, env = {}) => execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...env } })

// The site address and the photo address are also needed while building (for links, the sitemap
// and next/image), so they are taken from the "vars" in wrangler.jsonc unless set for the build.
const wranglerVars = () => {
  const text = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8')
    .split('\n')
    .filter((line) => !line.trim().startsWith('//'))
    .join('\n')
    .replace(/,(\s*[}\]])/g, '$1')
  return JSON.parse(text).vars ?? {}
}
const vars = wranglerVars()
const buildEnv = { BUILD_TARGET: 'cloudflare' }
for (const key of ['NEXT_PUBLIC_SERVER_URL', 'MEDIA_PUBLIC_URL']) {
  if (!process.env[key] && vars[key]) buildEnv[key] = vars[key]
}

if (!process.env.DATABASE_URL) {
  console.error(
    'DATABASE_URL is not set. Add it in Cloudflare: Workers & Pages → mld-website → Settings → Build → Variables and secrets.',
  )
  process.exit(1)
}
// Workers Builds sets WORKERS_CI_BRANCH; the production branch is main.
const branch = process.env.WORKERS_CI_BRANCH
if (!branch || branch === 'main') run('pnpm migrate')
run('pnpm exec opennextjs-cloudflare build', buildEnv)
