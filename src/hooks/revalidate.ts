import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/**
 * Clears the Next.js cache for the public site whenever content changes, so edits
 * made in the admin appear on the live site within seconds.
 */
const revalidateAll = async () => {
  try {
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/', 'layout')
  } catch {
    // Not running inside Next.js (e.g. seed script); nothing to revalidate.
  }
}

type Status = { _status?: string | null } | null | undefined

/**
 * Draft saves (including autosave while typing) do not change the public site, so the cache is
 * kept. It is cleared when a document is published, unpublished, or has no drafts at all.
 */
const changesPublicSite = (doc: Status, previousDoc: Status, autosave: boolean) => {
  if (doc?._status !== 'draft') return true
  if (autosave) return false
  return previousDoc?._status === 'published'
}

export const revalidateAfterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  const q = req.query as Record<string, unknown> | undefined
  const autosave = q?.autosave === 'true' || q?.autosave === true
  if (!req.context?.skipRevalidate && changesPublicSite(doc, previousDoc, autosave)) await revalidateAll()
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  if (!req.context?.skipRevalidate) await revalidateAll()
  return doc
}

export const revalidateGlobal: GlobalAfterChangeHook = async ({ doc, req }) => {
  if (!req.context?.skipRevalidate) await revalidateAll()
  return doc
}
