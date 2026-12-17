import { LinkRow } from '../CMSLink'
import type { Locale } from '@/lib/locales'
import type { BlockOf } from './types'
import { Section } from './Section'

export function CTA({ block, locale }: { block: BlockOf<'cta'>; locale: Locale }) {
  return (
    <Section tone={block.tone} anchor={block.anchor}>
      <div className="cta container" data-reveal>
        <h2 className="section-title">{block.heading}</h2>
        {block.intro && <p className="section-intro">{block.intro}</p>}
        <LinkRow links={block.links} locale={locale} variant="feature" />
      </div>
    </Section>
  )
}
