import { getDictionary } from '@/lib/dictionary'
import type { Locale } from '@/lib/locales'
import { isMedia, Media } from '../Media'
import type { BlockOf } from './types'
import { Section } from './Section'

export function GalleryStrip({
  images,
  label,
}: {
  images: unknown[] | null | undefined
  label: string
}) {
  const items = (images ?? []).filter(isMedia)
  if (!items.length) return null

  // A single image is shown full width instead of as a one-item scrolling strip.
  if (items.length === 1) {
    const img = items[0]
    return (
      <figure className="gallery-single container" data-reveal>
        <div className="gallery__media gallery-single__media">
          <Media resource={img} sizes="(min-width: 1068px) 1000px, 100vw" size="xlarge" />
        </div>
        {img.caption && <figcaption>{img.caption}</figcaption>}
      </figure>
    )
  }

  return (
    <div className="gallery" tabIndex={0} role="region" aria-label={label}>
      <ul className="gallery__track">
        {items.map((img) => (
          <li key={img.id} className="gallery__item">
            <figure>
              <div className="gallery__media">
                <Media resource={img} sizes="(min-width: 834px) 60vw, 85vw" size="large" />
              </div>
              {img.caption && <figcaption>{img.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Gallery({ block, locale }: { block: BlockOf<'gallery'>; locale: Locale }) {
  return (
    <Section tone={block.tone} anchor={block.anchor}>
      {block.heading && (
        <div className="container">
          <h2 className="section-title section-title--start" data-reveal>
            {block.heading}
          </h2>
        </div>
      )}
      <GalleryStrip
        images={block.images as unknown[]}
        label={block.heading || getDictionary(locale).gallery}
      />
    </Section>
  )
}
