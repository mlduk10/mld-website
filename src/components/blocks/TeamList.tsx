import { getDictionary } from '@/lib/dictionary'
import type { Locale } from '@/lib/locales'
import { getTeam } from '@/lib/payload'
import { isMedia, Media } from '../Media'
import { RichText } from '../RichText'
import { TeamBio } from './TeamBio'
import type { BlockOf } from './types'
import { Section, SectionHead } from './Section'

// Introductions up to this many characters fit inside the trimmed card text at every card width,
// so they need no "Read more" link.
const INTRO_FITS_EN = 140
const INTRO_FITS_ZH = 60

export async function TeamList({
  block,
  locale,
  showEmptyNote = false,
}: {
  block: BlockOf<'team'>
  locale: Locale
  showEmptyNote?: boolean
}) {
  const members = await getTeam(locale, block.group || 'all')
  const t = getDictionary(locale)
  // A group with nobody in it is hidden. If nobody at all is published yet, the first
  // team list on the page shows a short note instead, so the page is never blank.
  if (members.length === 0) {
    const anyone =
      showEmptyNote && block.group && block.group !== 'all'
        ? (await getTeam(locale)).length > 0
        : false
    if (!showEmptyNote || anyone) return null
    return (
      <Section tone={block.tone} anchor={block.anchor}>
        <div className="container">
          <p className="empty-note">{t.teamComingSoon}</p>
        </div>
      </Section>
    )
  }
  return (
    <Section tone={block.tone} anchor={block.anchor}>
      <div className="container">
        <SectionHead eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
        <ul className="team">
          {members.map((m) => {
            const hasBio = Boolean(m.bio && typeof m.bio === 'object')
            // The card shows the introduction trimmed to a few lines so every card is the same
            // size. When there is more to read, the full text opens in the biography window.
            const intro = m.shortBio?.trim() ?? ''
            const introIsLong = intro.length > (locale === 'zh' ? INTRO_FITS_ZH : INTRO_FITS_EN)
            const hasMore = hasBio || introIsLong
            return (
              <li key={m.id} className="person" data-reveal>
                {/* No photo uploaded: no placeholder, the card starts with the name. */}
                {isMedia(m.photo) && (
                  <div className="person__photo">
                    <Media
                      resource={m.photo}
                      sizes="128px"
                      size="thumbnail"
                    />
                  </div>
                )}
                <h3 className="person__name">{m.name}</h3>
                {m.position && <p className="person__role">{m.position}</p>}
                {intro && <p className="person__bio">{intro}</p>}
                {hasMore && (
                  <div className="person__more">
                    <TeamBio
                      label={hasBio ? t.biography : t.readMore}
                      closeLabel={t.close}
                      name={m.name}
                      role={m.position ?? ''}
                    >
                      {hasBio ? (
                        <RichText data={m.bio} />
                      ) : (
                        <div className="prose">
                          <p>{intro}</p>
                        </div>
                      )}
                    </TeamBio>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </Section>
  )
}
