'use client'
import Link from 'next/link'
import { useActionState, useEffect, useRef } from 'react'
import { submitEnquiry, type EnquiryState } from '@/lib/actions'
import type { Dictionary } from '@/lib/dictionary'

export function ContactForm({
  locale,
  t,
  successMessage,
  privacyHref,
}: {
  locale: 'en' | 'zh'
  t: Dictionary['contact']['form']
  successMessage?: string | null
  privacyHref: string
}) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, {
    status: 'idle',
  })
  const startedRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now())
  }, [])
  // When the enquiry is sent, the form hands over to the confirmation, and keyboard and
  // screen-reader focus moves with it so nobody is left on a button that has gone.
  const successRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (state.status === 'success') successRef.current?.focus()
  }, [state.status])

  if (state.status === 'success') {
    return (
      <div className="form-success" role="status" tabIndex={-1} ref={successRef}>
        <svg className="form-success__check" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10.5" />
          <path d="M7.5 12.5l3 3 6-6.5" />
        </svg>
        <p>{successMessage || t.success}</p>
      </div>
    )
  }

  return (
    <form action={action} className="form" noValidate={false}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="started" ref={startedRef} defaultValue="" />
      <div className="visually-hidden" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="form__row">
        <label className="field">
          <span className="field__label">{t.name}</span>
          <input name="name" required autoComplete="name" maxLength={120} />
        </label>
        <label className="field">
          <span className="field__label">{t.email}</span>
          <input name="email" type="email" required autoComplete="email" maxLength={200} />
        </label>
      </div>
      <div className="form__row">
        <label className="field">
          <span className="field__label">
            {t.organisation} <em>({t.optional})</em>
          </span>
          <input name="organisation" autoComplete="organization" maxLength={200} />
        </label>
        <label className="field">
          <span className="field__label">
            {t.phone} <em>({t.optional})</em>
          </span>
          <input name="phone" type="tel" autoComplete="tel" maxLength={60} />
        </label>
      </div>
      <label className="field">
        <span className="field__label">
          {t.topic} <em>({t.optional})</em>
        </span>
        <input name="topic" maxLength={200} />
      </label>
      <label className="field">
        <span className="field__label">{t.message}</span>
        <textarea name="message" required rows={6} maxLength={5000} />
      </label>
      <label className="checkbox">
        <input type="checkbox" name="consent" required />
        <span>
          {t.consentBefore}
          <Link href={privacyHref}>{t.privacy}</Link>
          {t.consentAfter}
        </span>
      </label>
      {state.status === 'invalid' && (
        <p className="form-error" role="alert">
          {t.invalid}
        </p>
      )}
      {state.status === 'error' && (
        <p className="form-error" role="alert">
          {t.error}
        </p>
      )}
      {/* While sending, the button itself becomes the progress bar. */}
      <button
        type="submit"
        className={`btn btn-button btn-progress${pending ? ' is-pending' : ''}`}
        disabled={pending}
        aria-busy={pending || undefined}
      >
        <span className="btn-progress__fill" aria-hidden="true" />
        <span key={String(pending)} className="btn-progress__label">
          {pending ? t.sending : t.submit}
        </span>
      </button>
    </form>
  )
}
