import { getPayloadClient } from './payload'

type Collection = 'pages' | 'sectors' | 'projects' | 'news'

/**
 * The slugs of every published document in a collection, so each page is rendered once while the
 * site is built and the first visitor gets a ready-made page instead of waiting for the server to
 * wake up and read the database. Anything published later is still rendered on its first visit.
 * If the database cannot be reached while building (a preview build without one, for example),
 * nothing is pre-rendered and every page is rendered on its first visit, as before.
 */
export async function publishedSlugs(collection: Collection): Promise<string[]> {
  if (!process.env.DATABASE_URL) return []
  try {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection,
      depth: 0,
      limit: 1000,
      pagination: false,
      where: { _status: { equals: 'published' } },
      select: { slug: true },
    })
    return (res.docs as { slug?: string | null }[]).map((d) => d.slug).filter((s): s is string => Boolean(s))
  } catch {
    return []
  }
}
