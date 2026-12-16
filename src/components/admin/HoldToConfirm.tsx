'use client'
import { useTranslation } from '@payloadcms/ui'
import { useEffect, type ReactNode } from 'react'

/**
 * Hold to confirm for permanent deletes in the Studio.
 *
 * Nothing in this site's collections goes to a trash first, so a delete cannot be undone. The
 * Studio's own "Confirm deletion" dialogs (one document, several from a list, or a permanent delete)
 * keep their Confirm button, but it now has to be pressed and held for a moment, while it fills,
 * before the delete goes ahead. Letting go early cancels it.
 *
 * Keyboard and screen-reader users are not shut out: Enter or Space can be held in the same way,
 * and selecting Confirm twice, at least half a second apart, also confirms. Every other dialog in
 * the Studio is left as it is.
 */

const HOLD_MS = 900
// The second of two separate presses must come at least this long after the first, so that an
// accidental double-click is never taken as a confirmation…
const SECOND_PRESS_MIN_MS = 500
// …and within this long, after which the button goes back to waiting.
const SECOND_PRESS_MAX_MS = 6000

const DIALOGS = ['.delete-document', '[id^="perma-delete-"]', '[id$="confirm-delete-many-docs"]']
const SELECTOR = DIALOGS.map((d) => `${d} #confirm-action`).join(', ')

const copy = {
  en: {
    ready: (label: string) => `Press and hold “${label}” to delete. This cannot be undone.`,
    again: (label: string) => `Keep holding, or select “${label}” once more to delete.`,
  },
  zh: {
    ready: (label: string) => `按住“${label}”即可删除，此操作无法撤销。`,
    again: (label: string) => `请继续按住，或再次点击“${label}”以删除。`,
  },
}

export function HoldToConfirm({ children }: { children?: ReactNode }) {
  const { i18n } = useTranslation()
  const lang = i18n.language === 'zh' ? 'zh' : 'en'

  useEffect(() => {
    const text = copy[lang]
    let button: HTMLButtonElement | null = null
    let holdStart = 0
    let frame = 0
    let allowClick = false
    let firstPressAt = 0
    let confirmedAt = 0
    let keyPressAt = 0

    const labelOf = (btn: HTMLButtonElement) =>
      btn.querySelector('.btn__label')?.textContent?.trim() || btn.textContent?.trim() || ''

    const hintFor = (btn: HTMLButtonElement) => {
      const content = btn.closest('.confirmation-modal')?.querySelector('.confirmation-modal__content')
      if (!content) return null
      let hint = content.querySelector<HTMLParagraphElement>('.mld-hold-hint')
      if (!hint) {
        hint = document.createElement('p')
        hint.className = 'mld-hold-hint'
        hint.id = `mld-hold-hint-${Math.random().toString(36).slice(2, 8)}`
        hint.setAttribute('aria-live', 'polite')
        content.appendChild(hint)
      }
      return hint
    }

    const setHint = (btn: HTMLButtonElement, which: 'ready' | 'again') => {
      const hint = hintFor(btn)
      if (!hint) return
      hint.textContent = text[which](labelOf(btn))
      hint.dataset.state = which
    }

    // Mark each matching Confirm button as it appears.
    const prepare = () => {
      document.querySelectorAll<HTMLButtonElement>(SELECTOR).forEach((btn) => {
        if (btn.dataset.hold) return
        btn.dataset.hold = 'ready'
        const hint = hintFor(btn)
        if (hint) {
          setHint(btn, 'ready')
          btn.setAttribute('aria-describedby', hint.id)
        }
        firstPressAt = 0
      })
    }
    prepare()
    const observer = new MutationObserver(prepare)
    observer.observe(document.body, { childList: true, subtree: true })

    const matchButton = (target: EventTarget | null) =>
      target instanceof Element ? target.closest<HTMLButtonElement>(SELECTOR) : null

    const setProgress = (btn: HTMLButtonElement, p: number) => btn.style.setProperty('--hold', String(p))

    const confirm = (btn: HTMLButtonElement) => {
      cancelAnimationFrame(frame)
      button = null
      btn.dataset.hold = 'done'
      setProgress(btn, 1)
      confirmedAt = performance.now()
      allowClick = true
      btn.click()
      allowClick = false
    }

    const tick = () => {
      if (!button) return
      const p = Math.min(1, (performance.now() - holdStart) / HOLD_MS)
      setProgress(button, p)
      if (p >= 1) confirm(button)
      else frame = requestAnimationFrame(tick)
    }

    const startHold = (btn: HTMLButtonElement) => {
      if (btn.disabled || btn.dataset.hold === 'done') return
      button = btn
      holdStart = performance.now()
      btn.dataset.hold = 'holding'
      frame = requestAnimationFrame(tick)
    }

    const endHold = () => {
      if (!button) return
      cancelAnimationFrame(frame)
      button.dataset.hold = 'ready'
      setProgress(button, 0)
      button = null
    }

    const onPointerDown = (e: PointerEvent) => {
      const btn = matchButton(e.target)
      if (!btn || e.button !== 0) return
      startHold(btn)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const btn = matchButton(e.target)
      if (!btn || (e.key !== 'Enter' && e.key !== ' ')) return
      // Stop Enter or Space from activating the button straight away.
      e.preventDefault()
      e.stopPropagation()
      if (!e.repeat && !button) startHold(btn)
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (!matchButton(e.target) || (e.key !== 'Enter' && e.key !== ' ')) return
      e.preventDefault()
      e.stopPropagation()
      const btn = button
      const heldFor = performance.now() - holdStart
      endHold()
      // A short tap of the key counts as one press, like a click.
      if (btn && heldFor < HOLD_MS) {
        keyPressAt = performance.now()
        onPress(btn)
      }
    }

    const onPress = (btn: HTMLButtonElement) => {
      if (btn.dataset.hold === 'done') return
      const now = performance.now()
      const sinceFirst = now - firstPressAt
      if (firstPressAt && sinceFirst >= SECOND_PRESS_MIN_MS && sinceFirst <= SECOND_PRESS_MAX_MS) {
        firstPressAt = 0
        confirm(btn)
        return
      }
      if (!firstPressAt || sinceFirst > SECOND_PRESS_MAX_MS) firstPressAt = now
      setHint(btn, 'again')
    }

    // Every click on the Confirm button is held back unless it comes from a completed hold.
    const onClick = (e: MouseEvent) => {
      const btn = matchButton(e.target)
      if (!btn || allowClick) return
      e.preventDefault()
      e.stopImmediatePropagation()
      // Ignore the click that ends a completed hold, and any click a browser still sends for a
      // key press that has already been counted.
      const now = performance.now()
      if (now - confirmedAt < 1000 || now - keyPressAt < 300) return
      onPress(btn)
    }

    const onContextMenu = (e: Event) => {
      // A long press on a touch screen would otherwise open the browser's menu.
      if (matchButton(e.target)) e.preventDefault()
    }

    window.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('pointerup', endHold, true)
    window.addEventListener('pointercancel', endHold, true)
    window.addEventListener('blur', endHold)
    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('keyup', onKeyUp, true)
    window.addEventListener('click', onClick, true)
    window.addEventListener('contextmenu', onContextMenu, true)
    const onLeave = (e: PointerEvent) => {
      if (button && e.target === button) endHold()
    }
    window.addEventListener('pointerout', onLeave, true)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('pointerup', endHold, true)
      window.removeEventListener('pointercancel', endHold, true)
      window.removeEventListener('blur', endHold)
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('keyup', onKeyUp, true)
      window.removeEventListener('click', onClick, true)
      window.removeEventListener('contextmenu', onContextMenu, true)
      window.removeEventListener('pointerout', onLeave, true)
    }
  }, [lang])

  return <>{children}</>
}
