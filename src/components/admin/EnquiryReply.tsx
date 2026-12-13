'use client'
import { useField, useFormFields, useTranslation } from '@payloadcms/ui'

/**
 * Sidebar button on an enquiry: opens a reply in the editor's email program, addressed and
 * with the subject filled in, and sets the status to "Replied" (saved with the next Save).
 */
export function EnquiryReply() {
  const { i18n } = useTranslation()
  const zh = i18n.language === 'zh'
  const email = useFormFields(([fields]) => fields.email?.value as string | undefined)
  const name = useFormFields(([fields]) => fields.name?.value as string | undefined)
  const topic = useFormFields(([fields]) => fields.topic?.value as string | undefined)
  const siteLocale = useFormFields(([fields]) => fields.locale?.value as string | undefined)
  const { value: status, setValue: setStatus } = useField<string>({ path: 'status' })

  if (!email) return null
  const subject = siteLocale === 'zh' ? `回复：${topic || '您的咨询'}` : `Re: ${topic || 'Your enquiry'}`
  const greeting = siteLocale === 'zh' ? `${name || ''}您好：\n\n` : `Dear ${name || ''},\n\n`
  const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(greeting)}`

  return (
    <div style={{ marginBottom: 'var(--base)' }}>
      <a
        className="btn btn--style-primary btn--size-medium"
        style={{ margin: 0, width: '100%', justifyContent: 'center', display: 'inline-flex' }}
        href={href}
        onClick={() => {
          if (status === 'new') setStatus('replied')
        }}
      >
        {zh ? '用邮件回复' : 'Reply by email'}
      </a>
      <p style={{ marginTop: 8, fontSize: 12, color: 'var(--theme-elevation-500)' }}>
        {zh
          ? '打开您的邮件程序，并将状态设为“已回复”（请点击保存）。'
          : 'Opens your email program and sets the status to Replied (click Save to keep it).'}
      </p>
    </div>
  )
}
