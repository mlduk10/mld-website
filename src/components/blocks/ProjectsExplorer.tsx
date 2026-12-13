'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'

export type ProjectCard = {
  id: string
  href: string
  title: string
  country: string
  year: string
  status: string
  summary: string
  sector: { id: string; title: string } | null
  image: { url: string; alt: string; pos?: string } | null
}

type T = {
  allSectors: string
  allCountries: string
  allStatuses: string
  noProjects: string
  projectsComingSoon: string
  clearFilters: string
  statusLabel: string
  status: Record<string, string>
  sector: string
  country: string
  viewProject: string
}

export function ProjectsExplorer({
  projects,
  showFilters,
  t,
}: {
  projects: ProjectCard[]
  showFilters: boolean
  t: T
}) {
  const [sector, setSector] = useState('')
  const [country, setCountry] = useState('')
  const [status, setStatus] = useState('')

  const sectors = useMemo(() => {
    const m = new Map<string, string>()
    projects.forEach((p) => p.sector && m.set(p.sector.id, p.sector.title))
    return [...m.entries()]
  }, [projects])
  const countries = useMemo(
    () => [...new Set(projects.map((p) => p.country).filter(Boolean))].sort(),
    [projects],
  )
  const statuses = useMemo(() => [...new Set(projects.map((p) => p.status))], [projects])

  const visible = projects.filter(
    (p) =>
      (!sector || p.sector?.id === sector) &&
      (!country || p.country === country) &&
      (!status || p.status === status),
  )

  return (
    <>
      {showFilters && (
        <div className="filters" role="group" aria-label={t.sector}>
          <label className="select">
            <span className="visually-hidden">{t.sector}</span>
            <select value={sector} onChange={(e) => setSector(e.target.value)}>
              <option value="">{t.allSectors}</option>
              {sectors.map(([id, title]) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          <label className="select">
            <span className="visually-hidden">{t.country}</span>
            <select value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="">{t.allCountries}</option>
              {countries.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="select">
            <span className="visually-hidden">{t.statusLabel}</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">{t.allStatuses}</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {t.status[s] ?? s}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {projects.length === 0 ? (
        <p className="empty-note">{t.projectsComingSoon}</p>
      ) : visible.length === 0 ? (
        <div className="empty-note">
          <p>{t.noProjects}</p>
          <button
            type="button"
            className="link-arrow link-arrow--button"
            onClick={() => {
              setSector('')
              setCountry('')
              setStatus('')
            }}
          >
            <span>{t.clearFilters}</span>
          </button>
        </div>
      ) : (
        <ul className="cards" aria-live="polite">
          {visible.map((p) => (
            <li key={p.id}>
              <Link href={p.href} className="card">
                <div className="card__media">
                  {p.image && (
                    <Image
                      src={p.image.url}
                      alt={p.image.alt}
                      fill
                      sizes="(min-width: 1068px) 33vw, (min-width: 734px) 50vw, 100vw"
                      style={{ objectFit: 'cover', objectPosition: p.image.pos }}
                    />
                  )}
                </div>
                <div className="card__body">
                  <p className="card__meta">
                    <span className={`status status--${p.status}`}>
                      {t.status[p.status] ?? p.status}
                    </span>
                    {[p.country, p.year].filter(Boolean).join(' · ')}
                  </p>
                  <h3 className="card__title">{p.title}</h3>
                  {p.summary && <p className="card__text">{p.summary}</p>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
