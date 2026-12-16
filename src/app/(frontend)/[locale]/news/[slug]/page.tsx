import { notFound } from 'next/navigation'
import { DetailHero } from '@/components/DetailHero'
import { formatDate } from '@/components/blocks/NewsList'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { RichText } from '@/components/RichText'
import { getDictionary } from '@/lib/dictionary'
import { publishedSlugs } from '@/lib/staticParams'
import { isLocale } from '@/lib/locales'
import { buildMetadata } from '@/lib/metadata'
import { getBySlug, isDraft } from '@/lib/payload'
import { breadcrumbs, JsonLd, newsArticle } from '@/lib/structuredData'

type Params = Promise<{ locale: string; slug: string }>
export const revalidate = 3600
// Published pages are rendered while the site is built, then served from the cache until content
// changes in the admin. Anything published later is rendered on its first visit.
export const generateStaticParams = async () =>
  (await publishedSlugs('news')).map((slug) => ({ slug }))

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const doc = await getBySlug('news', slug, locale)
  if (!doc) return {}
  return buildMetadata({
    locale,
    path: `/news/${doc.slug}`,
    title: doc.seo?.title || doc.title,
    description: doc.seo?.description || doc.excerpt,
    image: doc.seo?.image || doc.cover,
    type: 'article',
    publishedTime: doc.publishedDate,
    modifiedTime: doc.updatedAt,
  })
}

export default async function NewsPage({ params }: { params: Params }) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const doc = await getBySlug('news', slug, locale)
  if (!doc) notFound()
  const t = getDictionary(locale)
  return (
    <article>
      {(await isDraft()) && <LivePreviewListener />}
      <DetailHero
        back={{ href: `/${locale}/news`, label: t.backToNews }}
        eyebrow={formatDate(doc.publishedDate, locale)}
        title={doc.title}
        lead={doc.excerpt}
        image={doc.cover}
      />
      <section className="section tone-default">
        <div className="container container-narrow">
          <RichText data={doc.body} className="prose--large" />
        </div>
      </section>
      <JsonLd
        data={[
          newsArticle({
            title: doc.title,
            description: doc.excerpt,
            path: `/${locale}/news/${doc.slug}`,
            published: doc.publishedDate,
            modified: doc.updatedAt,
            image: doc.cover,
            locale,
          }),
          breadcrumbs([
            { name: t.home, path: `/${locale}` },
            { name: t.news, path: `/${locale}/news` },
            { name: doc.title, path: `/${locale}/news/${doc.slug}` },
          ]),
        ]}
      />
    </article>
  )
}
