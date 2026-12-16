'use client'
import { useEffect } from 'react'

/** Adds a gentle fade-up to elements marked [data-reveal] as they scroll into view. */
export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Content already on screen stays put: only content further down fades in as it scrolls into view.
    // This avoids hiding and re-showing what the visitor is already looking at.
    // This also applies after client-side navigation, so new pages appear instantly.
    const showOnScreen = () =>
      document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-visible')
      })
    showOnScreen()
    root.classList.add('js-reveal')
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        }
      },
      // Starts as the content reaches the bottom of the screen, not once it is well inside it.
      { rootMargin: '0px 0px 4% 0px', threshold: 0 },
    )
    const observe = () => {
      showOnScreen()
      document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => io.observe(el))
    }
    observe()
    const mo = new MutationObserver(observe)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])
  return null
}
