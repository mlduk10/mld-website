import { LinkRow } from '../CMSLink'
import { isMedia, Media } from '../Media'
import type { Locale } from '@/lib/locales'
import type { BlockOf } from './types'

export function Hero({ block, locale, first }: { block: BlockOf<'hero'>; locale: Locale; first: boolean }) {
  const layout = block.layout || 'cover'
  const hasImage = isMedia(block.image)
  const Heading = first ? 'h1' : 'h2'

  if (layout === 'cover' && hasImage) {
    return (
      <section id={block.anchor || undefined} className="hero hero--cover">
        <div className="hero__media">
          <Media resource={block.image} priority={first} sizes="100vw" size="xlarge" />
        </div>
        <div className="hero__content container">
          {block.eyebrow && <p className="eyebrow eyebrow--on-image">{block.eyebrow}</p>}
          <Heading className="hero__title">{block.heading}</Heading>
          {block.subheading && <p className="hero__sub">{block.subheading}</p>}
        </div>
        {block.links?.length ? (
          <div className="hero__dock container">
            <LinkRow links={block.links} locale={locale} variant="dock" />
          </div>
        ) : null}
      </section>
    )
  }

  return (
    <section
      id={block.anchor || undefined}
      className={`hero hero--${layout === 'cover' ? 'text' : layout} tone-${block.tone || 'default'}`}
    >
      <div className="hero__content container" data-reveal>
        {block.eyebrow && <p className="eyebrow">{block.eyebrow}</p>}
        <Heading className="hero__title">{block.heading}</Heading>
        {block.subheading && <p className="hero__sub">{block.subheading}</p>}
        <LinkRow links={block.links} locale={locale} />
      </div>
      {layout === 'stacked' && hasImage && (
        <div className="hero__figure container-wide" data-reveal>
          <Media resource={block.image} priority={first} sizes="(min-width: 1440px) 1400px, 100vw" fill={false} size="xlarge" />
        </div>
      )}
    </section>
  )
}
