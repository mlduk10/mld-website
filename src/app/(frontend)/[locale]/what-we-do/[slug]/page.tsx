import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DetailHero } from '@/components/DetailHero'
import { GalleryStrip } from '@/components/blocks/Gallery'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { RichText } from '@/components/RichText'
import { Chevron } from '@/components/Icons'
import { getDictionary } from '@/lib/dictionary'
import { pathFor } from '@/lib/links'
import { publishedSlugs } from '@/lib/staticParams'
import { isLocale } from '@/lib/locales'
import { buildMetadata } from '@/lib/metadata'
import { getBySlug, getProjects, getSectors, isDraft } from '@/lib/payload'
import { breadcrumbs, JsonLd } from '@/lib/structuredData'

type Params = Promise<{ locale: string; slug: string }>
export const revalidate = 3600
// Published pages are rendered while the site is built, then served from the cache until content
// changes in the admin. Anything published later is rendered on its first visit.
export const generateStaticParams = async () =>
  (await publishedSlugs('sectors')).map((slug) => ({ slug }))

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const doc = await getBySlug('sectors', slug, locale)
  if (!doc) return {}
  return buildMetadata({
    locale,
    path: `/what-we-do/${doc.slug}`,
    title: doc.seo?.title || doc.title,
    description: doc.seo?.description || doc.summary,
    image: doc.seo?.image || doc.heroImage,
  })
}

export default async function SectorPage({ params }: { params: Params }) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const doc = await getBySlug('sectors', slug, locale)
  if (!doc) notFound()
  const t = getDictionary(locale)
  const [projects, sectors] = await Promise.all([getProjects(locale), getSectors(locale)])
  const related = projects.filter(
    (p) => (typeof p.sector === 'object' ? p.sector?.id : p.sector) === doc.id,
  )
  const idx = sectors.findIndex((s) => s.id === doc.id)
  const next = sectors.length > 1 ? sectors[(idx + 1) % sectors.length] : null

  return (
    <article>
      {(await isDraft()) && <LivePreviewListener />}
      <DetailHero
        back={{ href: `/${locale}/what-we-do`, label: t.backToSectors }}
        title={doc.title}
        eyebrow={doc.tagline}
        lead={doc.summary}
        image={doc.heroImage}
      />
      <section className="section tone-default">
        <div className="container container-narrow">
          <RichText data={doc.body} className="prose--large" />
        </div>
      </section>
      {!!doc.highlights?.length && (
        <section className="section tone-muted">
          <div className="container">
            <ul className="highlights">
              {doc.highlights.map((h, i) => (
                <li key={h.id ?? i} data-reveal>
                  <h2>{h.title}</h2>
                  {h.text && <p>{h.text}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {!!doc.gallery?.length && (
        <section className="section tone-default">
          <GalleryStrip images={doc.gallery as unknown[]} label={t.gallery} />
        </section>
      )}
      {related.length > 0 && (
        <section className="section tone-default">
          <div className="container">
            <h2 className="section-title section-title--start">{t.relatedProjects}</h2>
            <ul className="index-list">
              {related.map((p, i) => (
                <li key={p.id}>
                  <Link href={pathFor('projects', p.slug, locale)}>
                    <span className="index-list__num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="index-list__title">{p.title}</span>
                    <span className="index-list__text">
                      {[p.country, p.year].filter(Boolean).join(' · ')}
                    </span>
                    <Chevron className="index-list__icon" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {next && next.id !== doc.id && (
        <Link href={pathFor('sectors', next.slug, locale)} className="next-link">
          <span className="container">
            <span className="eyebrow">{t.nextSector}</span>
            <span className="next-link__title">
              {next.title} <Chevron />
            </span>
          </span>
        </Link>
      )}
      <JsonLd
        data={breadcrumbs([
          { name: t.home, path: `/${locale}` },
          { name: t.backToSectors, path: `/${locale}/what-we-do` },
          { name: doc.title, path: pathFor('sectors', doc.slug, locale) },
        ])}
      />
    </article>
  )
}
