import { notFound } from 'next/navigation'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { isLocale, type Locale } from '@/lib/locales'
import { buildMetadata } from '@/lib/metadata'
import { getPage, isDraft } from '@/lib/payload'
import { publishedSlugs } from '@/lib/staticParams'

type Params = Promise<{ locale: string; slug?: string[] }>

const slugFrom = (parts?: string[]) => (parts?.length ? parts.join('/') : 'home')

export const revalidate = 3600
// Published pages are rendered while the site is built, then served from the cache until content
// changes in the admin. Anything published later is rendered on its first visit.
export const generateStaticParams = async () =>
  (await publishedSlugs('pages')).map((slug) => ({ slug: slug === 'home' ? [] : slug.split('/') }))

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const page = await getPage(slugFrom(slug), locale)
  if (!page) return {}
  return buildMetadata({
    locale,
    path: page.slug === 'home' ? '' : `/${page.slug}`,
    title: page.seo?.title || (page.slug === 'home' ? null : page.title),
    absoluteTitle: page.slug === 'home',
    description: page.seo?.description,
    image: page.seo?.image,
  })
}

export default async function Page({ params }: { params: Params }) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const page = await getPage(slugFrom(slug), locale as Locale)
  if (!page) notFound()
  const draft = await isDraft()
  return (
    <>
      {draft && <LivePreviewListener />}
      <RenderBlocks blocks={page.layout} locale={locale as Locale} />
    </>
  )
}
