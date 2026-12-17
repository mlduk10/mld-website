import type { ServerProps } from 'payload'
import { onTemporaryAddress, serverUrl } from '../../lib/serverUrl'

/**
 * Shown at the top of the admin dashboard. Lists what still has to be done before (and after)
 * launch: missing legal disclosures, contact details, and server services that are not connected.
 * It reads only; nothing here changes content.
 */

type Item = {
  ok: boolean
  /** "required" items block a compliant launch; "recommended" items do not. */
  level: 'required' | 'recommended'
  en: string
  zh: string
  href?: string
}

const FREE_MAIL =
  /@(hotmail|outlook|live|msn|gmail|googlemail|yahoo|icloud|me|qq|163|126|sina|foxmail|aol)\./i

export async function LaunchChecklist({ payload, i18n, user }: ServerProps) {
  const zh = i18n?.language === 'zh'
  const isAdmin = (user as { role?: string } | null | undefined)?.role === 'admin'
  const admin = payload.config.routes.admin

  const [settings, visibleTeam, projects, adminCount] = await Promise.all([
    payload.findGlobal({ slug: 'settings', locale: 'en', depth: 0, overrideAccess: true }),
    payload.count({
      collection: 'team',
      where: { visible: { equals: true } },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'projects',
      where: { _status: { equals: 'published' } },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'users',
      where: { role: { equals: 'admin' } },
      overrideAccess: true,
    }),
  ])

  const settingsHref = `${admin}/globals/settings`
  const content: Item[] = [
    {
      ok: Boolean(settings.companyNumber?.trim()),
      level: 'required',
      en: 'Enter the company number (Settings → Legal). UK law requires it on the website.',
      zh: '填写公司注册号（设置 → 法律信息）。英国法律要求在网站上展示。',
      href: settingsHref,
    },
    {
      ok: Boolean(settings.placeOfRegistration?.trim()),
      level: 'required',
      en: 'Enter the place of registration, e.g. England and Wales (Settings → Legal), in English and Chinese.',
      zh: '填写注册地，例如“英格兰及威尔士”（设置 → 法律信息），中英文均需填写。',
      href: settingsHref,
    },
    {
      ok: Boolean(settings.registeredOffice?.trim()),
      level: 'required',
      en: 'Enter the registered office address (Settings → Legal), in English and Chinese.',
      zh: '填写注册办公地址（设置 → 法律信息），中英文均需填写。',
      href: settingsHref,
    },
    {
      ok: Boolean(settings.enquiryRecipients?.trim()),
      level: 'required',
      en: 'Choose who receives website enquiries by email (Settings → Contact → “Send website enquiries to”).',
      zh: '设置网站咨询的邮件接收人（设置 → 联系方式 → “网站咨询通知发送至”）。',
      href: settingsHref,
    },
    {
      ok: Boolean(settings.email && !FREE_MAIL.test(settings.email)),
      level: 'recommended',
      en: 'Use a business email address on the company domain instead of a free webmail address (Settings → Contact).',
      zh: '建议使用公司域名的企业邮箱，而非免费邮箱（设置 → 联系方式）。',
      href: settingsHref,
    },
    {
      ok: visibleTeam.totalDocs > 0,
      level: 'recommended',
      en: 'Confirm the team profiles and tick “Show on website” (Our Team).',
      zh: '确认团队成员资料并勾选“在网站显示”（我们的团队）。',
      href: `${admin}/collections/team`,
    },
    {
      ok: projects.totalDocs > 0,
      level: 'recommended',
      en: 'Publish at least one real project (Projects).',
      zh: '至少发布一个真实项目（项目）。',
      href: `${admin}/collections/projects`,
    },
  ]

  // Hosts without a lasting disk, where uploads must go to the bucket. NETLIFY is set during
  // Netlify builds and SITE_ID while the site runs there.
  const onNetlify =
    Boolean(process.env.NETLIFY || process.env.SITE_ID) ||
    (typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers')
  const urlSet = Boolean(process.env.NEXT_PUBLIC_SERVER_URL?.trim())
  const temporary = onTemporaryAddress()
  const hasStorage = Boolean(process.env.S3_BUCKET)
  const onWorker = typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers'
  // A user name without a password (or the reverse) cannot sign in, so all three are needed.
  const smtpMissing = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'].filter(
    (key) => !process.env[key]?.trim(),
  )
  const server: Item[] = [
    {
      ok: urlSet && !temporary,
      level: 'required',
      en: !urlSet
        ? `Set NEXT_PUBLIC_SERVER_URL to the live domain (currently ${serverUrl()}), then redeploy.`
        : temporary
          ? `The site address is the temporary ${serverUrl()}. Connect the domain, set NEXT_PUBLIC_SERVER_URL to it and redeploy. Search engines are kept away until then.`
          : `The site address is set to ${serverUrl()}.`,
      zh: !urlSet
        ? `将 NEXT_PUBLIC_SERVER_URL 设置为正式域名（当前为 ${serverUrl()}），然后重新部署。`
        : temporary
          ? `网站地址目前为临时地址 ${serverUrl()}。请连接正式域名，将 NEXT_PUBLIC_SERVER_URL 设为该域名并重新部署。在此之前，搜索引擎不会收录本网站。`
          : `网站地址已设置为 ${serverUrl()}。`,
    },
    {
      ok: hasStorage || !onNetlify,
      level: 'required',
      en:
        hasStorage || !onNetlify
          ? 'Image storage is connected.'
          : 'Connect image storage (the S3_* settings for the Cloudflare R2 bucket). Without it, uploaded images are lost.',
      zh:
        hasStorage || !onNetlify
          ? '图片存储已连接。'
          : '连接图片存储（Cloudflare R2 存储桶的 S3_* 设置）。未连接时，上传的图片会丢失。',
    },
    {
      ok: !smtpMissing.length,
      level: 'required',
      en: !smtpMissing.length
        ? 'Email sending is connected.'
        : `Connect email sending: ${smtpMissing.join(', ')} ${smtpMissing.length > 1 ? 'are' : 'is'} not set. Needed for enquiry notifications and password resets.${onWorker ? ' In Cloudflare, add the SMTP_* settings as type Secret: Variables of type Text added in the dashboard are removed by the next deploy.' : ''}`,
      zh: !smtpMissing.length
        ? '邮件发送服务已连接。'
        : `连接邮件发送服务：尚未设置 ${smtpMissing.join('、')}。咨询通知和重置密码需要此服务。${onWorker ? '请在 Cloudflare 中以“密钥”（Secret）类型添加 SMTP_* 设置：在控制台中添加的“文本”类型变量会在下次部署时被删除。' : ''}`,
    },
    {
      ok: (process.env.PAYLOAD_SECRET || '').length >= 32,
      level: 'required',
      en: 'Use a long random PAYLOAD_SECRET (at least 32 characters; generate with: openssl rand -hex 32).',
      zh: 'PAYLOAD_SECRET 应为至少 32 位的随机字符串（可用 openssl rand -hex 32 生成）。',
    },
    {
      ok: adminCount.totalDocs >= 2,
      level: 'recommended',
      en: 'Add a second administrator, so access is not lost if one account is locked out (Users).',
      zh: '再添加一名管理员，以免单个账户被锁定时无法管理网站（用户）。',
      href: `${admin}/collections/users`,
    },
  ]

  const sections = [
    { title: zh ? '网站内容' : 'Website content', items: content },
    ...(isAdmin
      ? [
          {
            title: zh
              ? '服务器与服务（仅管理员可见）'
              : 'Server and services (administrators only)',
            items: server,
          },
        ]
      : []),
  ]
  const outstanding = sections.flatMap((s) => s.items).filter((i) => !i.ok)
  const required = outstanding.filter((i) => i.level === 'required').length

  return (
    <section className="mld-launch">
      <details open={outstanding.length > 0}>
        <summary>
          <span className="mld-launch__title">{zh ? '上线检查清单' : 'Launch checklist'}</span>
          <span className={`mld-launch__badge ${required ? 'is-todo' : 'is-done'}`}>
            {outstanding.length === 0
              ? zh
                ? '全部完成'
                : 'All done'
              : zh
                ? `${outstanding.length} 项待处理${required ? `（${required} 项必需）` : ''}`
                : `${outstanding.length} to do${required ? ` (${required} required)` : ''}`}
          </span>
          <a className="mld-launch__site" href="/" target="_blank" rel="noopener noreferrer">
            {zh ? '查看网站 ↗' : 'View website ↗'}
          </a>
        </summary>
        {sections.map((section) => (
          <div key={section.title} className="mld-launch__group">
            <h3>{section.title}</h3>
            <ul>
              {section.items.map((item, i) => (
                <li
                  key={i}
                  className={
                    item.ok ? 'is-ok' : item.level === 'required' ? 'is-required' : 'is-recommended'
                  }
                >
                  <span className="mld-launch__mark" aria-hidden="true">
                    {item.ok ? '✓' : item.level === 'required' ? '!' : '○'}
                  </span>
                  <span>
                    {item.href && !item.ok ? (
                      <a href={item.href}>{zh ? item.zh : item.en}</a>
                    ) : zh ? (
                      item.zh
                    ) : (
                      item.en
                    )}
                    {!item.ok && (
                      <span className="mld-launch__level">
                        {item.level === 'required'
                          ? zh
                            ? '必需'
                            : 'Required'
                          : zh
                            ? '建议'
                            : 'Recommended'}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </details>
    </section>
  )
}
