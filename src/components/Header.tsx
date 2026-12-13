import { getHeader, getSettings } from '@/lib/payload'
import { mediaSrc, resolveHref } from '@/lib/links'
import { getDictionary } from '@/lib/dictionary'
import type { Locale } from '@/lib/locales'
import { isMedia } from './Media'
import { HeaderClient } from './HeaderClient'

export async function Header({ locale }: { locale: Locale }) {
  const [header, settings] = await Promise.all([getHeader(locale), getSettings(locale)])
  const t = getDictionary(locale)
  const items = (header.items ?? [])
    .map((item) => ({ label: item.label ?? '', href: resolveHref(item, locale) }))
    .filter((i): i is { label: string; href: string } => Boolean(i.href && i.label))
  const logo = isMedia(settings.logo) ? settings.logo : null
  const logoDark = isMedia(settings.logoDark) ? settings.logoDark : logo

  return (
    <HeaderClient
      locale={locale}
      items={items}
      siteName={settings.siteName || 'MLD'}
      logo={
        logo
          ? {
              url: mediaSrc(logo.url!),
              width: logo.width ?? 100,
              height: logo.height ?? 70,
              svg: logo.mimeType === 'image/svg+xml',
            }
          : null
      }
      logoDark={
        logoDark
          ? {
              url: mediaSrc(logoDark.url!),
              width: logoDark.width ?? 100,
              height: logoDark.height ?? 70,
              svg: logoDark.mimeType === 'image/svg+xml',
            }
          : null
      }
      t={{
        mainNav: t.mainNav,
        menu: t.menu,
        closeMenu: t.closeMenu,
        home: t.home,
        switchTo: t.switchTo,
        switchToLabel: t.switchToLabel,
        theme: t.theme,
        themeLight: t.themeLight,
        themeDark: t.themeDark,
        themeSystem: t.themeSystem,
      }}
    />
  )
}
