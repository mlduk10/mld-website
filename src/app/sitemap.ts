import type { MetadataRoute } from 'next'
import { getPayloadClient } from '@/lib/payload'
import { pathFor } from '@/lib/links'
import { htmlLang } from '@/lib/locales'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')
  const payload = await getPayloadClient()
  const entries: MetadataRoute.Sitemap = []
  for (const collection of ['pages', 'sectors', 'projects', 'news'] as const) {
    const res = await payload.find({
      collection,
      depth: 0,
      limit: 1000,
      pagination: false,
      where: { _status: { equals: 'published' } },
      select: { slug: true, updatedAt: true },
    })
    for (const doc of res.docs as { slug?: string; updatedAt: string }[]) {
      const en = `${base}${pathFor(collection, doc.slug, 'en')}`
      const zh = `${base}${pathFor(collection, doc.slug, 'zh')}`
      const alternates = { languages: { [htmlLang.en]: en, [htmlLang.zh]: zh, 'x-default': en } }
      entries.push({ url: en, lastModified: doc.updatedAt, alternates })
      entries.push({ url: zh, lastModified: doc.updatedAt, alternates })
    }
  }
  return entries
}
