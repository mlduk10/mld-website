import Link from 'next/link'
import { isExternal, resolveHref, type CMSLink as LinkData } from '@/lib/links'
import type { Locale } from '@/lib/locales'
import { ArrowRight, Chevron } from './Icons'

type Props = {
  link: LinkData | null | undefined
  locale: Locale
  className?: string
  /** Force a visual style regardless of the CMS value. */
  appearance?: 'link' | 'button' | 'outline' | 'plain'
  children?: React.ReactNode
  /** Filled buttons carry a round arrow chip after the label (hero and closing call to action). */
  chip?: boolean
}

export function CMSLink({ link, locale, className, appearance, children, chip }: Props) {
  const href = resolveHref(link, locale)
  if (!href) return null
  const style = appearance ?? link?.appearance ?? 'link'
  const content = children ?? link?.label
  const cls = [style === 'plain' ? '' : style === 'link' ? 'link-arrow' : `btn btn-${style}`, className]
    .concat(chip && style === 'button' ? ['btn--chip'] : [])
    .filter(Boolean)
    .join(' ')
  const inner = (
    <>
      <span>{content}</span>
      {style === 'link' && <Chevron className="link-arrow__icon" />}
      {chip && style === 'button' && (
        <span className="btn__chip" aria-hidden="true">
          <ArrowRight />
        </span>
      )}
    </>
  )
  if (isExternal(href) || href.startsWith('mailto:') || href.startsWith('tel:')) {
    return (
      <a href={href} className={cls} {...(isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {inner}
      </a>
    )
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  )
}

export function LinkRow({
  links,
  locale,
  variant,
}: {
  links?: LinkData[] | null
  locale: Locale
  /** "dock": the links sit together in a frosted capsule (cover heroes). "feature": arrow-chip buttons. */
  variant?: 'dock' | 'feature'
}) {
  if (!links?.length) return null
  return (
    <div className={`link-row${variant ? ` link-row--${variant}` : ''}`}>
      {links.map((l, i) => (
        <CMSLink key={i} link={l} locale={locale} chip={Boolean(variant)} />
      ))}
    </div>
  )
}
