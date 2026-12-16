// Netlify build command (see netlify.toml).
// Production builds apply database migrations first, so the database schema always matches
// the code being deployed. Deploy previews and branch deploys only build.
import { execSync } from 'node:child_process'

const run = (cmd) => execSync(cmd, { stdio: 'inherit' })

if (process.env.CONTEXT === 'production') {
  if (!process.env.DATABASE_URL) {
    console.error(
      'DATABASE_URL is not set. Add it in Netlify: Project configuration → Environment variables.',
    )
    process.exit(1)
  }
  run('pnpm migrate')
}
run('pnpm build')
