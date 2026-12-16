import { NextResponse, type NextRequest } from 'next/server'

const LOCALES = ['en', 'zh']
const LOCALE_COOKIE = 'mld-locale'

// The site opens in English. A visitor who has chosen Chinese with the language switch is
// remembered by the cookie and taken to the Chinese pages on later visits.
const preferredLocale = (req: NextRequest): string => {
  const cookie = req.cookies.get(LOCALE_COOKIE)?.value
  return cookie && LOCALES.includes(cookie) ? cookie : 'en'
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const first = pathname.split('/')[1]

  if (LOCALES.includes(first)) {
    const res = NextResponse.next()
    // Remember the visitor's language choice for a year.
    if (req.cookies.get(LOCALE_COOKIE)?.value !== first) {
      res.cookies.set(LOCALE_COOKIE, first, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
    }
    return res
  }

  const url = req.nextUrl.clone()
  url.pathname = `/${preferredLocale(req)}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  // Everything except the admin, API, Next internals, preview routes and files with an extension.
  matcher: ['/((?!studio|api|next|_next|favicon|robots.txt|sitemap.xml|.*\\..*).*)'],
}
