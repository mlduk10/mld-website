import { getDictionary } from '@/lib/dictionary'
import { mediaSrc, pathFor } from '@/lib/links'
import type { Locale } from '@/lib/locales'
import { getProjects } from '@/lib/payload'
import type { Media as MediaDoc, Sector } from '@/payload-types'
import { isMedia } from '../Media'
import { ProjectsExplorer, type ProjectCard } from './ProjectsExplorer'
import type { BlockOf } from './types'
import { Section, SectionHead } from './Section'

export async function ProjectsList({
  block,
  locale,
}: {
  block: BlockOf<'projects'>
  locale: Locale
}) {
  const projects = await getProjects(locale, {
    featuredOnly: !!block.featuredOnly,
    limit: block.limit ?? 12,
  })
  const t = getDictionary(locale)
  const cards: ProjectCard[] = projects.map((p) => {
    const img = isMedia(p.heroImage) ? (p.heroImage as MediaDoc) : null
    const sector = p.sector && typeof p.sector === 'object' ? (p.sector as Sector) : null
    return {
      id: String(p.id),
      href: pathFor('projects', p.slug, locale),
      title: p.title,
      country: p.country ?? '',
      year: p.year ?? '',
      status: p.status,
      summary: p.summary ?? '',
      sector: sector ? { id: String(sector.id), title: sector.title } : null,
      image: img?.url
        ? {
            url: mediaSrc(img.sizes?.card?.url || img.url),
            alt: img.alt,
            pos: img.focalX != null ? `${img.focalX}% ${img.focalY}%` : undefined,
          }
        : null,
    }
  })

  return (
    <Section tone={block.tone} anchor={block.anchor}>
      <div className="container">
        <SectionHead eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
        <ProjectsExplorer
          projects={cards}
          showFilters={block.showFilters !== false && cards.length > 3}
          t={{
            allSectors: t.allSectors,
            allCountries: t.allCountries,
            allStatuses: t.allStatuses,
            noProjects: t.noProjects,
            projectsComingSoon: t.projectsComingSoon,
            clearFilters: t.clearFilters,
            statusLabel: t.statusLabel,
            status: t.status,
            sector: t.sector,
            country: t.country,
            viewProject: t.viewProject,
          }}
        />
      </div>
    </Section>
  )
}
