'use client'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Close, MenuIcon } from './Icons'
import { LanguageSwitch } from './LanguageSwitch'
import { ThemeToggle } from './Theme'

type Logo = { url: string; width: number; height: number; svg?: boolean } | null
type Props = {
  locale: 'en' | 'zh'
  items: { label: string; href: string }[]
  /** Company name beside the logo: a main line and an optional smaller second line. */
  brandName: [string, string?]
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

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function HeaderClient({ locale, items, brandName, logo, logoDark, t }: Props) {
  const [open, setOpen] = useState(false)
  // The menu stays on screen while it animates closed, then is hidden.
  const [shown, setShown] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [pressed, setPressed] = useState(false)
  const pathname = usePathname()
  const [lastPath, setLastPath] = useState(pathname)
  // Close the mobile menu straight away after navigating.
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
    setShown(false)
  }
  // Closing: the menu shrinks back into the button, then is hidden.
  const closeMenu = useCallback(() => {
    setOpen(false)
    const menu = menuRef.current
    if (!menu || still()) return setShown(false)
    const out = menu.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.96)' }],
      { duration: 200, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' },
    )
    out.onfinish = () => setShown(false)
  }, [])
  const toggle = () => {
    setPressed(true)
    if (open) return closeMenu()
    setShown(true)
    setOpen(true)
  }
  // Stays on until the closing animation has finished (see globals.css: the bar's blur is off).
  useEffect(() => {
    document.documentElement.classList.toggle('menu-shown', shown)
  }, [shown])
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeMenu()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closeMenu])

  // Opening: the menu grows out of the button that opened it.
  useEffect(() => {
    const menu = menuRef.current
    const button = buttonRef.current
    if (!menu || !button || !open) return
    menu.getAnimations().forEach((a) => a.cancel())
    if (still()) return
    const b = button.getBoundingClientRect()
    const m = menu.getBoundingClientRect()
    menu.style.transformOrigin = `${b.left + b.width / 2 - m.left}px ${b.top + b.height / 2 - m.top}px`
    menu.animate([{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }], {
      duration: 320,
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    })
  }, [open])

  // A separate dark-mode logo is only fetched when it differs from the main one.
  const darkLogo = logoDark && logo && logoDark.url !== logo.url ? logoDark : null

  const isActive = (href: string) =>
    href === `/${locale}`
      ? pathname === href
      : pathname === href || pathname?.startsWith(`${href}/`)

  return (
    <header className={`site-header${open ? ' is-open' : ''}`}>
      <nav className="site-nav" aria-label={t.mainNav}>
        <Link href={`/${locale}`} className="site-logo" aria-label={`${brandName.join(' ')} – ${t.home}`}>
          <span className="site-logo__mark">
            {logo ? (
              <>
                {/* Shown about 44px wide: request a small optimised copy, not the original upload. */}
                <Image
                  src={logo.url}
                  alt=""
                  width={logo.width}
                  height={logo.height}
                  sizes="48px"
                  preload
                  unoptimized={logo.svg}
                  className={darkLogo ? 'logo-light' : undefined}
                />
                {darkLogo && (
                  <Image
                    src={darkLogo.url}
                    alt=""
                    width={darkLogo.width}
                    height={darkLogo.height}
                    sizes="48px"
                    loading="eager"
                    unoptimized={darkLogo.svg}
                    className="logo-dark"
                  />
                )}
              </>
            ) : (
              <Image src="/brand/mld-mark.png" alt="" width={640} height={437} sizes="48px" preload />
            )}
          </span>
          <span className="site-logo__name" aria-hidden="true">
            <span className="site-logo__name-main">{brandName[0]}</span>
            {brandName[1] && <span className="site-logo__name-sub">{brandName[1]}</span>}
          </span>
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
          {/* On the narrowest phones this button moves into the menu so the bar never overflows. */}
          <ThemeToggle labels={t} className="theme-btn--bar" />
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.closeMenu : t.menu}
            ref={buttonRef}
            onClick={toggle}
          >
            <span key={String(open)} className={pressed ? 'icon-swap' : undefined} aria-hidden="true">
              {open ? <Close /> : <MenuIcon />}
            </span>
          </button>
        </div>
      </nav>

      <div id="mobile-menu" className="mobile-menu" hidden={!shown} ref={menuRef} inert={!open || undefined}>
        <ul>
          {items.map((item, i) => (
            <li key={item.href} style={{ animationDelay: `${i * 30}ms` }}>
              <Link href={item.href} aria-current={isActive(item.href) ? 'page' : undefined}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mobile-menu__theme">
          <span>{t.theme}</span>
          <ThemeToggle labels={t} />
        </div>
      </div>
    </header>
  )
}
