import { describe, expect, it } from 'vitest'
import { formatSlug } from '../src/fields/slug'
import { pathFor, resolveHref } from '../src/lib/links'

describe('formatSlug', () => {
  it('lower-cases and hyphenates', () => {
    expect(formatSlug('Electric Vehicles & Smart Mobility')).toBe(
      'electric-vehicles-smart-mobility',
    )
  })
  it('strips accents and edge hyphens', () => {
    expect(formatSlug('  Côte d’Ivoire  ')).toBe('cote-d-ivoire')
  })
})

describe('pathFor', () => {
  it('maps the home page to the locale root', () => {
    expect(pathFor('pages', 'home', 'zh')).toBe('/zh')
  })
  it('maps collections to their sections', () => {
    expect(pathFor('sectors', 'cloud', 'en')).toBe('/en/what-we-do/cloud')
    expect(pathFor('projects', 'grid', 'zh')).toBe('/zh/projects/grid')
    expect(pathFor('news', 'launch', 'en')).toBe('/en/news/launch')
  })
})

describe('resolveHref', () => {
  it('resolves internal references', () => {
    expect(
      resolveHref(
        { type: 'internal', reference: { relationTo: 'pages', value: { slug: 'about' } } },
        'zh',
      ),
    ).toBe('/zh/about')
  })
  it('prefixes site-relative custom URLs with the current locale', () => {
    expect(resolveHref({ type: 'custom', url: '/contact' }, 'zh')).toBe('/zh/contact')
    expect(resolveHref({ type: 'custom', url: '/en/contact' }, 'zh')).toBe('/en/contact')
  })
  it('leaves external, mail and phone links alone', () => {
    expect(resolveHref({ type: 'custom', url: 'https://example.com' }, 'en')).toBe(
      'https://example.com',
    )
    expect(resolveHref({ type: 'custom', url: 'mailto:a@b.com' }, 'en')).toBe('mailto:a@b.com')
  })
  it('returns null for unpopulated references', () => {
    expect(
      resolveHref({ type: 'internal', reference: { relationTo: 'pages', value: 3 } }, 'en'),
    ).toBeNull()
  })
})

describe('mediaSrc', () => {
  it('makes own-domain media URLs relative', async () => {
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://www.example.co.uk'
    const { mediaSrc } = await import('../src/lib/links')
    expect(mediaSrc('https://www.example.co.uk/api/media/file/a.jpg')).toBe('/api/media/file/a.jpg')
    expect(mediaSrc('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg')
  })
})

describe('serverUrl', () => {
  const keys = ['NEXT_PUBLIC_SERVER_URL', 'URL', 'SITE_ID', 'NETLIFY'] as const
  const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]))
  const reset = () => keys.forEach((k) => delete process.env[k])
  const restore = () =>
    keys.forEach((k) =>
      saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]),
    )

  it('prefers the configured address and drops trailing slashes', async () => {
    const { serverUrl } = await import('../src/lib/serverUrl')
    reset()
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://www.example.co.uk/'
    process.env.SITE_ID = 'abc'
    process.env.URL = 'https://mld.netlify.app'
    expect(serverUrl()).toBe('https://www.example.co.uk')
    restore()
  })
  it('falls back to the Netlify address, then localhost', async () => {
    const { serverUrl } = await import('../src/lib/serverUrl')
    reset()
    process.env.SITE_ID = 'abc'
    process.env.URL = 'https://mld.netlify.app/'
    expect(serverUrl()).toBe('https://mld.netlify.app')
    reset()
    process.env.URL = 'https://ignored.example'
    expect(serverUrl()).toBe('http://localhost:3000')
    restore()
  })
  it('recognises the temporary netlify.app address', async () => {
    const { onTemporaryAddress } = await import('../src/lib/serverUrl')
    reset()
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://mld.netlify.app'
    expect(onTemporaryAddress()).toBe(true)
    process.env.NEXT_PUBLIC_SERVER_URL = 'https://www.example.co.uk'
    expect(onTemporaryAddress()).toBe(false)
    restore()
  })
})
