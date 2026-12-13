import type { Media, Setting } from '@/payload-types'
import { htmlLang, locales, type Locale } from './locales'

export const siteUrl = () =>
  (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')

const absolute = (url: string) =>
  /^https?:\/\//.test(url) ? url : `${siteUrl()}${url.startsWith('/') ? '' : '/'}${url}`

/** Renders schema.org data for search engines. `<` is escaped so content can never close the script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

const orgId = () => `${siteUrl()}/#organization`

/** Organization and WebSite, from Company & site settings. Shown on every page. */
export function siteGraph(s: Setting, locale: Locale) {
  const logo = s.logo && typeof s.logo === 'object' ? (s.logo as Media) : null
  const sameAs = (s.social ?? []).map((x) => x.url).filter((u) => /^https?:\/\//.test(u))
  const organization: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': orgId(),
    name: s.legalName,
    alternateName: [s.legalNameZh, s.siteName].filter(Boolean),
    url: siteUrl(),
    ...(logo?.url ? { logo: absolute(logo.url) } : {}),
    ...(s.defaultDescription ? { description: s.defaultDescription } : {}),
    ...(s.email ? { email: s.email } : {}),
    ...(s.phones?.[0]?.number ? { telephone: s.phones[0].number } : {}),
    ...(s.address ? { address: s.address.split('\n').filter(Boolean).join(locale === 'zh' ? '' : ', ') } : {}),
    ...(s.companyNumber ? { identifier: s.companyNumber } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  }
  const website = {
    '@type': 'WebSite',
    '@id': `${siteUrl()}/#website`,
    url: siteUrl(),
    name: s.siteName || 'MLD',
    inLanguage: locales.map((l) => htmlLang[l]),
    publisher: { '@id': orgId() },
  }
  return { '@context': 'https://schema.org', '@graph': [organization, website] }
}

/** Breadcrumb trail for detail pages. Paths include the locale prefix. */
export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  }
}

export function newsArticle({
  title,
  description,
  path,
  published,
  modified,
  image,
  locale,
}: {
  title: string
  description?: string | null
  path: string
  published: string
  modified: string
  image?: unknown
  locale: Locale
}) {
  const img = image && typeof image === 'object' && 'url' in image ? (image as Media) : null
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: title,
    ...(description ? { description } : {}),
    datePublished: published,
    dateModified: modified,
    inLanguage: htmlLang[locale],
    mainEntityOfPage: absolute(path),
    ...(img?.url ? { image: [absolute(img.url)] } : {}),
    author: { '@id': orgId() },
    publisher: { '@id': orgId() },
  }
}
