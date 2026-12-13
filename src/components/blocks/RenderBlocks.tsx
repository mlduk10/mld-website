import type { Locale } from '@/lib/locales'
import { Contact } from './Contact'
import { CTA } from './CTA'
import { Gallery } from './Gallery'
import { Hero } from './Hero'
import { NewsList } from './NewsList'
import { ProjectsList } from './ProjectsList'
import { Quote } from './Quote'
import { RichTextBlock } from './RichTextBlock'
import { SectorsList } from './SectorsList'
import { Split } from './Split'
import { Stats } from './Stats'
import { TeamList } from './TeamList'
import { Tiles } from './Tiles'
import type { LayoutBlock } from './types'

export function RenderBlocks({
  blocks,
  locale,
}: {
  blocks: LayoutBlock[] | null | undefined
  locale: Locale
}) {
  if (!blocks?.length) return null
  // The first team list on a page shows a short note when nobody is published yet.
  const firstTeam = blocks.findIndex((b) => b.blockType === 'team')
  return (
    <>
      {blocks.map((block, i) => {
        const key = block.id ?? `${block.blockType}-${i}`
        switch (block.blockType) {
          case 'hero':
            return <Hero key={key} block={block} locale={locale} first={i === 0} />
          case 'tiles':
            return <Tiles key={key} block={block} locale={locale} />
          case 'split':
            return <Split key={key} block={block} locale={locale} />
          case 'stats':
            return <Stats key={key} block={block} />
          case 'quote':
            return <Quote key={key} block={block} />
          case 'richText':
            return <RichTextBlock key={key} block={block} />
          case 'gallery':
            return <Gallery key={key} block={block} locale={locale} />
          case 'cta':
            return <CTA key={key} block={block} locale={locale} />
          case 'sectors':
            return <SectorsList key={key} block={block} locale={locale} />
          case 'projects':
            return <ProjectsList key={key} block={block} locale={locale} />
          case 'team':
            return (
              <TeamList key={key} block={block} locale={locale} showEmptyNote={i === firstTeam} />
            )
          case 'newsList':
            return <NewsList key={key} block={block} locale={locale} />
          case 'contact':
            return <Contact key={key} block={block} locale={locale} />
          default:
            return null
        }
      })}
    </>
  )
}
