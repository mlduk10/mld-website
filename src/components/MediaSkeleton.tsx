'use client'
import { useEffect } from 'react'

/** Picture frames that show a soft placeholder while their photo is still on its way. */
const FRAMES = [
  '.card__media',
  '.tile__media',
  '.person__photo',
  '.gallery__media',
  '.split__media',
  '.contact__image',
  '.detail-hero__frame',
]
const IMAGES = FRAMES.map((f) => `${f} > img`).join(', ')

/**
 * Skeleton handoff: a photo that has not arrived yet waits behind a quiet shimmer in its frame,
 * then fades in over it once it has loaded, instead of appearing line by line. Photos already
 * on screen when the page opens are left alone, so nothing the visitor can see is hidden.
 */
export function MediaSkeleton() {
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const reveal = (img: HTMLImageElement) => {
      if (!('pending' in img.dataset)) return
      delete img.dataset.pending
      if (!still) img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' })
    }
    const onDone = (e: Event) => {
      if (e.target instanceof HTMLImageElement) reveal(e.target)
    }
    // Images that appear later (more photos further down, or a new page) wait for their photo.
    const watch = (img: HTMLImageElement, onlyOffScreen: boolean) => {
      if (img.complete || 'pending' in img.dataset) return
      if (onlyOffScreen && img.getBoundingClientRect().top < window.innerHeight) return
      img.dataset.pending = ''
    }

    document.addEventListener('load', onDone, true)
    document.addEventListener('error', onDone, true)
    document.querySelectorAll<HTMLImageElement>(IMAGES).forEach((img) => watch(img, true))

    const mo = new MutationObserver((records) => {
      for (const r of records)
        r.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return
          const imgs = n.matches(IMAGES) ? [n] : [...n.querySelectorAll(IMAGES)]
          imgs.forEach((img) => watch(img as HTMLImageElement, false))
        })
    })
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      document.removeEventListener('load', onDone, true)
      document.removeEventListener('error', onDone, true)
      mo.disconnect()
    }
  }, [])
  return null
}
