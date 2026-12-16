'use client'
import { useRef } from 'react'
import { Chevron, Close } from '../Icons'

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function TeamBio({
  label,
  closeLabel,
  name,
  role,
  children,
}: {
  label: string
  closeLabel: string
  name: string
  role: string
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const closing = useRef(false)

  // The biography grows out of the button that opened it, and shrinks back into it on close.
  const setOrigin = (dialog: HTMLDialogElement) => {
    const b = buttonRef.current?.getBoundingClientRect()
    if (!b) return
    const d = dialog.getBoundingClientRect()
    dialog.style.transformOrigin = `${b.left + b.width / 2 - d.left}px ${b.top + b.height / 2 - d.top}px`
  }
  const frames = [
    { opacity: 0, transform: 'scale(0.6)' },
    { opacity: 1, transform: 'none' },
  ]

  const open = () => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    if (still()) return
    setOrigin(dialog)
    dialog.animate(frames, { duration: 380, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' })
    dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, pseudoElement: '::backdrop' })
  }

  const close = () => {
    const dialog = ref.current
    if (!dialog || closing.current) return
    if (still()) return dialog.close()
    closing.current = true
    setOrigin(dialog)
    const anim = dialog.animate([...frames].reverse(), {
      duration: 220,
      easing: 'cubic-bezier(0.4, 0, 1, 1)',
      fill: 'forwards',
    })
    const fade = dialog.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 220,
      pseudoElement: '::backdrop',
      fill: 'forwards',
    })
    anim.onfinish = () => {
      closing.current = false
      dialog.close()
      anim.cancel()
      fade.cancel()
    }
  }

  return (
    <>
      <button type="button" ref={buttonRef} className="link-arrow link-arrow--button" onClick={open}>
        <span>{label}</span>
        <Chevron className="link-arrow__icon" />
      </button>
      <dialog
        ref={ref}
        className="dialog"
        aria-label={name}
        onCancel={(e) => {
          // Escape: close with the same motion as the close button.
          e.preventDefault()
          close()
        }}
        onClick={(e) => {
          if (e.target === ref.current) close()
        }}
      >
        <div className="dialog__inner">
          <button type="button" className="icon-btn dialog__close" onClick={close} aria-label={closeLabel}>
            <Close />
          </button>
          <h2 className="dialog__title">{name}</h2>
          {role && <p className="person__role">{role}</p>}
          {children}
        </div>
      </dialog>
    </>
  )
}
