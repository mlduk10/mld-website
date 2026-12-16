'use client'
import { useEffect } from 'react'

/** Elements with a looping animation: the light around buttons and the placeholder shimmer. */
const LOOPING = [
  '.btn-button',
  '.btn-outline',
  '.card__media',
  '.tile__media',
  '.person__photo',
  '.gallery__media',
  '.split__media',
  '.contact__image',
  '.detail-hero__frame',
].join(', ')

/**
 * Keeps looping decorations from competing with scrolling. They are paused while the page is
 * scrolling and whenever they are off screen, and carry on where they stopped afterwards, so
 * the browser spends each frame on moving the page rather than repainting effects.
 */
export function MotionBudget() {
  useEffect(() => {
    const root = document.documentElement
    let timer: number | undefined
    const onScroll = () => {
      if (timer === undefined) root.classList.add('is-scrolling')
      else window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        root.classList.remove('is-scrolling')
        timer = undefined
      }, 160)
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.classList.toggle('is-offscreen', !e.isIntersecting)
    })
    const seen = new WeakSet<Element>()
    const observe = () =>
      document.querySelectorAll(LOOPING).forEach((el) => {
        if (seen.has(el)) return
        seen.add(el)
        io.observe(el)
      })
    observe()
    const mo = new MutationObserver(observe)
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(timer)
      root.classList.remove('is-scrolling')
      io.disconnect()
      mo.disconnect()
    }
  }, [])
  return null
}
