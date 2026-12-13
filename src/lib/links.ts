import type { Locale } from './locales'
import { isLocale } from './locales'
import { serverUrl } from './serverUrl'

type RefValue = { slug?: string | null } | string | number | null | undefined

export type CMSLink = {
  label?: string | null
  type?: 'internal' | 'custom' | null
  reference?: { relationTo: string; value: RefValue } | null
  url?: string | null
  appearance?: 'link' | 'button' | 'outline' | null
}

export const pathFor = (collection: string, slug: string | null | undefined, locale: Locale): string => {
  const s = slug ?? ''
  switch (collection) {
    case 'sectors':
      return `/${locale}/what-we-do/${s}`
    case 'projects':
      return `/${locale}/projects/${s}`
    case 'news':
      return `/${locale}/news/${s}`
    default:
      return s === 'home' || !s ? `/${locale}` : `/${locale}/${s}`
  }
}

export const resolveHref = (link: CMSLink | null | undefined, locale: Locale): string | null => {
  if (!link) return null
  if (link.type === 'custom') {
    const url = link.url?.trim()
    if (!url) return null
    // Make site-relative links locale-aware: "/contact" -> "/zh/contact"
    if (url.startsWith('/') && !url.startsWith('//')) {
      const first = url.split('/')[1]
      if (!isLocale(first)) return `/${locale}${url === '/' ? '' : url}`
    }
    return url
  }
  const ref = link.reference
  if (!ref || typeof ref.value !== 'object' || ref.value === null) return null
  return pathFor(ref.relationTo, ref.value.slug, locale)
}

export const isExternal = (href: string) => /^(https?:)?\/\//.test(href)

/** Make media URLs on our own domain relative, so Next.js image optimisation treats them as local. */
export const mediaSrc = (url: string): string => {
  const origin = serverUrl()
  return origin && url.startsWith(`${origin}/`) ? url.slice(origin.length) : url
}
