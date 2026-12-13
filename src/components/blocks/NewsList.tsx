import Link from 'next/link'
import { getDictionary } from '@/lib/dictionary'
import { pathFor } from '@/lib/links'
import type { Locale } from '@/lib/locales'
import { getNews } from '@/lib/payload'
import { isMedia, Media } from '../Media'
import type { BlockOf } from './types'
import { Section, SectionHead } from './Section'

export const formatDate = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(iso),
  )

export async function NewsList({ block, locale }: { block: BlockOf<'newsList'>; locale: Locale }) {
  const news = await getNews(locale, block.limit ?? 6)
  const t = getDictionary(locale)
  return (
    <Section tone={block.tone} anchor={block.anchor}>
      <div className="container">
        <SectionHead eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
        {news.length === 0 ? (
          <p className="empty-note">{t.noNews}</p>
        ) : (
          <ul className="cards">
            {news.map((n) => (
              <li key={n.id} data-reveal>
                <Link href={pathFor('news', n.slug, locale)} className="card">
                  {isMedia(n.cover) && (
                    <div className="card__media">
                      <Media resource={n.cover} sizes="(min-width: 1068px) 33vw, 100vw" size="card" />
                    </div>
                  )}
                  <div className="card__body">
                    <p className="card__meta">
                      <time dateTime={n.publishedDate}>{formatDate(n.publishedDate, locale)}</time>
                    </p>
                    <h3 className="card__title">{n.title}</h3>
                    {n.excerpt && <p className="card__text">{n.excerpt}</p>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  )
}
