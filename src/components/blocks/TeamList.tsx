import { getDictionary } from '@/lib/dictionary'
import type { Locale } from '@/lib/locales'
import { getTeam } from '@/lib/payload'
import { isMedia, Media } from '../Media'
import { RichText } from '../RichText'
import { TeamBio } from './TeamBio'
import type { BlockOf } from './types'
import { Section, SectionHead } from './Section'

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
            return (
              <li key={m.id} className="person" data-reveal>
                <div className="person__photo">
                  {isMedia(m.photo) ? (
                    <Media
                      resource={m.photo}
                      sizes="(min-width: 1068px) 25vw, (min-width: 734px) 33vw, 50vw"
                      size="card"
                    />
                  ) : (
                    <span className="person__initials" aria-hidden="true">
                      {m.name
                        .split(/\s+/)
                        .map((w) => w[0])
                        .join('')
                        .slice(0, 2)}
                    </span>
                  )}
                </div>
                <h3 className="person__name">{m.name}</h3>
                {m.position && <p className="person__role">{m.position}</p>}
                {m.shortBio && <p className="person__bio">{m.shortBio}</p>}
                {hasBio && (
                  <TeamBio
                    label={t.biography}
                    closeLabel={t.close}
                    name={m.name}
                    role={m.position ?? ''}
                  >
                    <RichText data={m.bio} />
                  </TeamBio>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </Section>
  )
}
