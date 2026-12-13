import Link from 'next/link'
import { getDictionary } from '@/lib/dictionary'
import { resolveHref } from '@/lib/links'
import type { Locale } from '@/lib/locales'
import { getFooter, getSettings } from '@/lib/payload'

const socialName: Record<string, string> = {
  linkedin: 'LinkedIn',
  wechat: 'WeChat',
  weibo: 'Weibo',
  x: 'X',
  facebook: 'Facebook',
  instagram: 'Instagram',
  youtube: 'YouTube',
}
const socialNameZh: Record<string, string> = { ...socialName, wechat: '微信', weibo: '微博' }

export async function Footer({ locale }: { locale: Locale }) {
  const [footer, s] = await Promise.all([getFooter(locale), getSettings(locale)])
  const t = getDictionary(locale)
  const year = new Date().getFullYear()

  const disclosure = [
    s.legalName,
    s.placeOfRegistration ? `${t.footer.registered}: ${s.placeOfRegistration}` : null,
    s.companyNumber ? `${t.footer.companyNo}: ${s.companyNumber}` : null,
    s.registeredOffice
      ? `${t.footer.registeredOffice}: ${s.registeredOffice.replace(/\n+/g, ', ')}`
      : null,
    s.vatNumber ? `${t.footer.vat}: ${s.vatNumber}` : null,
  ].filter(Boolean)

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="union-rule" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        {footer.statement && <p className="site-footer__statement">{footer.statement}</p>}

        {!!footer.columns?.length && (
          <div className="site-footer__columns">
            {footer.columns.map((col, i) => (
              <div key={i}>
                <h2 className="site-footer__heading">{col.heading}</h2>
                <ul>
                  {col.links?.map((l, j) => {
                    const href = resolveHref(l, locale)
                    if (!href) return null
                    return (
                      <li key={j}>
                        <Link href={href}>{l.label}</Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
            <div>
              <h2 className="site-footer__heading">{t.contact.address}</h2>
              <address>
                {s.address?.split('\n').map((line, i) => (
                  <span key={i}>
                    {line}
                    <br />
                  </span>
                ))}
                {s.phones?.map((p, i) => (
                  <span key={i}>
                    <a href={`tel:${p.number.replace(/[^+\d]/g, '')}`}>{p.number}</a>
                    <br />
                  </span>
                ))}
                {s.email && <a href={`mailto:${s.email}`}>{s.email}</a>}
              </address>
              {!!s.social?.length && (
                <ul className="site-footer__social">
                  {s.social.map((x, i) => (
                    <li key={i}>
                      {/^https?:\/\//.test(x.url) ? (
                        <a href={x.url} target="_blank" rel="noopener noreferrer">
                          {(locale === 'zh' ? socialNameZh : socialName)[x.platform]}
                        </a>
                      ) : (
                        <span>
                          {(locale === 'zh' ? socialNameZh : socialName)[x.platform]}: {x.url}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        <div className="site-footer__legal">
          <p>
            © {year} {locale === 'zh' && s.legalNameZh ? `${s.legalNameZh} ` : `${s.legalName}. `}
            {t.footer.rights}
          </p>
          {!!footer.legalLinks?.length && (
            <ul>
              {footer.legalLinks.map((l, i) => {
                const href = resolveHref(l, locale)
                return href ? (
                  <li key={i}>
                    <Link href={href}>{l.label}</Link>
                  </li>
                ) : null
              })}
            </ul>
          )}
        </div>
        {disclosure.length > 1 && (
          <p className="site-footer__disclosure">{disclosure.join(' · ')}</p>
        )}
      </div>
    </footer>
  )
}
