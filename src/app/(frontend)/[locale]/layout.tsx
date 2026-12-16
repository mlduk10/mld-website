import '@fontsource-variable/inter'
import '../globals.css'
import { notFound } from 'next/navigation'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { MediaSkeleton } from '@/components/MediaSkeleton'
import { MotionBudget } from '@/components/MotionBudget'
import { RevealObserver } from '@/components/Reveal'
import { themeScript } from '@/components/Theme'
import { getDictionary } from '@/lib/dictionary'
import { htmlLang, isLocale, locales } from '@/lib/locales'
import { getSettings, isDraft } from '@/lib/payload'
import { JsonLd, siteGraph } from '@/lib/structuredData'
import type { Viewport } from 'next'

export const generateStaticParams = () => locales.map((locale) => ({ locale }))

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale)
  const [draft, settings] = await Promise.all([isDraft(), getSettings(locale)])

  return (
    <html lang={htmlLang[locale]} data-locale={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          {t.skipToContent}
        </a>
        {draft && (
          <div className="preview-bar">
            {t.previewBanner} {/* Route handler, not a page: a full navigation is intended. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/next/exit-preview">{t.exitPreview}</a>
          </div>
        )}
        <Header locale={locale} />
        <main id="main">{children}</main>
        <Footer locale={locale} />
        <RevealObserver />
        <MediaSkeleton />
        <MotionBudget />
        <JsonLd data={siteGraph(settings, locale)} />
      </body>
    </html>
  )
}
