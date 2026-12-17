import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

const config = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: ['.next/**', '.netlify/**', '.open-next/**', '.wrangler/**', 'node_modules/**', 'media/**', 'src/payload-types.ts', 'src/migrations/**', 'src/app/(payload)/**'],
  },
]

export default config
