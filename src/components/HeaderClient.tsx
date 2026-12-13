'use client'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Close, MenuIcon } from './Icons'
import { LanguageSwitch } from './LanguageSwitch'
import { ThemeToggle } from './Theme'

type Logo = { url: string; width: number; height: number; svg?: boolean } | null
type Props = {
  locale: 'en' | 'zh'
  items: { label: string; href: string }[]
  siteName: string
  logo: Logo
  logoDark: Logo
  t: {
    mainNav: string
    menu: string
    closeMenu: string
    home: string
    switchTo: string
    switchToLabel: string
    theme: string
    themeLight: string
    themeDark: string
    themeSystem: string
  }
}

export function HeaderClient({ locale, items, siteName, logo, logoDark, t }: Props) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const [lastPath, setLastPath] = useState(pathname)
  // Close the mobile menu after navigating.
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const isActive = (href: string) =>
    href === `/${locale}`
      ? pathname === href
      : pathname === href || pathname?.startsWith(`${href}/`)

  return (
    <header className={`site-header${open ? ' is-open' : ''}`}>
      <nav className="site-nav" aria-label={t.mainNav}>
        <Link href={`/${locale}`} className="site-logo" aria-label={`${siteName} – ${t.home}`}>
          {logo ? (
            <>
              {/* Shown at 30px high: request a small optimised copy, not the original upload. */}
              <Image
                src={logo.url}
                alt=""
                width={logo.width}
                height={logo.height}
                sizes="96px"
                priority
                unoptimized={logo.svg}
                className="logo-light"
              />
              <Image
                src={(logoDark ?? logo).url}
                alt=""
                width={(logoDark ?? logo).width}
                height={(logoDark ?? logo).height}
                sizes="96px"
                unoptimized={(logoDark ?? logo).svg}
                className="logo-dark"
              />
            </>
          ) : (
            <span className="site-logo__text">{siteName}</span>
          )}
        </Link>

        <ul className="site-nav__links">
          {items.map((item) => (
            <li key={item.href}>
              <Link href={item.href} aria-current={isActive(item.href) ? 'page' : undefined}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="site-nav__tools">
          <LanguageSwitch locale={locale} label={t.switchTo} ariaLabel={t.switchToLabel} />
          <ThemeToggle labels={t} />
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.closeMenu : t.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <Close /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      <div id="mobile-menu" className="mobile-menu" hidden={!open}>
        <ul>
          {items.map((item, i) => (
            <li key={item.href} style={{ animationDelay: `${i * 30}ms` }}>
              <Link href={item.href} aria-current={isActive(item.href) ? 'page' : undefined}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
