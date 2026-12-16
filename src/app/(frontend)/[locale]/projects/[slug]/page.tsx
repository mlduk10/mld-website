import { notFound } from 'next/navigation'
import { DetailHero } from '@/components/DetailHero'
import { GalleryStrip } from '@/components/blocks/Gallery'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { RichText } from '@/components/RichText'
import { getDictionary } from '@/lib/dictionary'
import { pathFor } from '@/lib/links'
import { publishedSlugs } from '@/lib/staticParams'
import { isLocale } from '@/lib/locales'
import { buildMetadata } from '@/lib/metadata'
import { getBySlug, isDraft } from '@/lib/payload'
import { breadcrumbs, JsonLd } from '@/lib/structuredData'
import Link from 'next/link'

type Params = Promise<{ locale: string; slug: string }>
export const revalidate = 3600
// Published pages are rendered while the site is built, then served from the cache until content
// changes in the admin. Anything published later is rendered on its first visit.
export const generateStaticParams = async () =>
  (await publishedSlugs('projects')).map((slug) => ({ slug }))

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const doc = await getBySlug('projects', slug, locale)
  if (!doc) return {}
  return buildMetadata({
    locale,
    path: `/projects/${doc.slug}`,
    title: doc.seo?.title || doc.title,
    description: doc.seo?.description || doc.summary,
    image: doc.seo?.image || doc.heroImage,
  })
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const doc = await getBySlug('projects', slug, locale)
  if (!doc) notFound()
  const t = getDictionary(locale)
  const sector = doc.sector && typeof doc.sector === 'object' ? doc.sector : null

  const facts: { label: string; value: React.ReactNode }[] = [
    { label: 'status', value: t.status[doc.status] ?? doc.status },
    ...(doc.country ? [{ label: t.country, value: doc.country }] : []),
    ...(doc.location ? [{ label: t.location, value: doc.location }] : []),
    ...(doc.year ? [{ label: t.year, value: doc.year }] : []),
    ...(sector
      ? [
          {
            label: t.sector,
            value: <Link href={pathFor('sectors', sector.slug, locale)}>{sector.title}</Link>,
          },
        ]
      : []),
    ...(doc.client ? [{ label: t.client, value: doc.client }] : []),
    ...(doc.facts ?? []).map((f) => ({ label: f.label, value: f.value })),
  ]

  return (
    <article>
      {(await isDraft()) && <LivePreviewListener />}
      <DetailHero
        back={{ href: `/${locale}/projects`, label: t.backToProjects }}
        title={doc.title}
        lead={doc.summary}
        image={doc.heroImage}
      />
      <section className="section tone-default">
        <div className="container project-layout">
          <dl className="facts">
            {facts.map((f, i) =>
              f.label === 'status' ? (
                <div key={i}>
                  <dt className="visually-hidden">{t.statusLabel}</dt>
                  <dd>
                    <span className={`status status--${doc.status}`}>{f.value}</span>
                  </dd>
                </div>
              ) : (
                <div key={i}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ),
            )}
          </dl>
          <RichText data={doc.body} className="prose--large" />
        </div>
      </section>
      {!!doc.gallery?.length && (
        <section className="section tone-muted">
          <div className="container">
            <h2 className="section-title section-title--start">{t.gallery}</h2>
          </div>
          <GalleryStrip images={doc.gallery as unknown[]} label={t.gallery} />
        </section>
      )}
      <JsonLd
        data={breadcrumbs([
          { name: t.home, path: `/${locale}` },
          { name: t.projects, path: `/${locale}/projects` },
          { name: doc.title, path: pathFor('projects', doc.slug, locale) },
        ])}
      />
    </article>
  )
}
