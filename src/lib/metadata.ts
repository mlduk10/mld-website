import type { Metadata } from 'next'
import type { Media } from '@/payload-types'
import { htmlLang, ogLocale, type Locale } from './locales'
import { getSettings } from './payload'
import { siteUrl } from './structuredData'

export async function buildMetadata({
  locale,
  path,
  title,
  description,
  image,
  absoluteTitle = false,
  type = 'website',
  publishedTime,
  modifiedTime,
}: {
  locale: Locale
  /** Path without the locale prefix, e.g. "" or "/about" */
  path: string
  title?: string | null
  description?: string | null
  image?: Media | number | string | null
  /** Use the title exactly as given, without " | MLD" (the home page). */
  absoluteTitle?: boolean
  type?: 'website' | 'article'
  publishedTime?: string
  modifiedTime?: string
}): Promise<Metadata> {
  const s = await getSettings(locale)
  const siteName = s.siteName || 'MLD'
  const img =
    (image && typeof image === 'object' ? image : null) ||
    (s.defaultShareImage && typeof s.defaultShareImage === 'object'
      ? (s.defaultShareImage as Media)
      : null)
  const desc = description || s.defaultDescription || undefined
  const fullTitle = !title ? siteName : absoluteTitle ? title : `${title} | ${siteName}`
  const images = img?.url ? [{ url: img.sizes?.large?.url || img.url, alt: img.alt }] : undefined
  return {
    metadataBase: new URL(siteUrl()),
    title: { absolute: fullTitle },
    description: desc,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: {
        [htmlLang.en]: `/en${path}`,
        [htmlLang.zh]: `/zh${path}`,
        'x-default': `/en${path}`,
      },
    },
    openGraph: {
      type,
      siteName,
      title: fullTitle,
      description: desc,
      locale: ogLocale[locale],
      alternateLocale: [ogLocale[locale === 'en' ? 'zh' : 'en']],
      url: `/${locale}${path}`,
      images,
      ...(type === 'article' ? { publishedTime, modifiedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: desc,
      images: images?.map((i) => i.url),
    },
  }
}
