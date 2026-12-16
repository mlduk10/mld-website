import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

/** Enables draft mode for signed-in CMS users, then opens the requested page. */
export async function GET(req: Request) {
  const url = new URL(req.url)
  const path = url.searchParams.get('path') || '/'
  // Only paths on this site: browsers treat `/\host` like `//host`, so backslashes are refused too.
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return new Response('Invalid path', { status: 400 })

  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) return new Response('Please sign in to the admin first.', { status: 403 })

  ;(await draftMode()).enable()
  redirect(path)
}
