import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

/** Turns draft mode off and returns to the page the editor was on (on this site only). */
export async function GET(req: Request) {
  ;(await draftMode()).disable()
  let path = '/'
  try {
    const back = req.headers.get('referer')
    if (back) {
      const url = new URL(back)
      // Only a page on this site: a Referer such as https://other.site//evil.example would
      // otherwise send the visitor to //evil.example, which browsers treat as another site.
      if (url.host === new URL(req.url).host && !url.pathname.startsWith('//') && !url.pathname.includes('\\')) {
        path = url.pathname
      }
    }
  } catch {
    // A malformed Referer: go to the home page.
  }
  redirect(path)
}
