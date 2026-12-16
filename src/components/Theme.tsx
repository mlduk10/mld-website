'use client'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Auto, Moon, Sun } from './Icons'

export type ThemePref = 'light' | 'dark' | 'system'
const KEY = 'mld-theme'
const EVENT = 'mld-theme-change'

/** Runs before first paint to avoid a flash of the wrong theme. */
export const themeScript = `(function(){try{var p=localStorage.getItem('${KEY}')||'system';var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.dataset.theme=d?'dark':'light';r.dataset.themePref=p;r.style.colorScheme=d?'dark':'light';}catch(e){}})();`

/**
 * Switches the whole page in a single frame. Colour transitions are held off while the theme
 * changes; otherwise every button, link and field fades on its own clock and the page appears
 * to change in stages.
 */
const apply = (pref: ThemePref) => {
  const dark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  const r = document.documentElement
  r.classList.add('theme-switching')
  r.dataset.theme = dark ? 'dark' : 'light'
  r.dataset.themePref = pref
  r.style.colorScheme = dark ? 'dark' : 'light'
  requestAnimationFrame(() => requestAnimationFrame(() => r.classList.remove('theme-switching')))
}

const read = (): ThemePref => {
  try {
    return (localStorage.getItem(KEY) as ThemePref | null) || 'system'
  } catch {
    return 'system'
  }
}
const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener('storage', cb)
  }
}

type Labels = { theme: string; themeLight: string; themeDark: string; themeSystem: string }

export function ThemeToggle({ labels }: { labels: Labels }) {
  const pref = useSyncExternalStore(subscribe, read, () => 'system' as ThemePref)
  // The new icon turns in only after a press, never when the page first loads.
  const [pressed, setPressed] = useState(false)

  // Follow the operating system while the preference is "automatic".
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => read() === 'system' && apply('system')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const order: ThemePref[] = ['system', 'light', 'dark']
  const next = order[(order.indexOf(pref) + 1) % order.length]
  const name = { light: labels.themeLight, dark: labels.themeDark, system: labels.themeSystem }

  return (
    <button
      type="button"
      className="icon-btn"
      onClick={() => {
        setPressed(true)
        localStorage.setItem(KEY, next)
        apply(next)
        window.dispatchEvent(new Event(EVENT))
      }}
      aria-label={`${labels.theme}: ${name[pref]}`}
      title={`${labels.theme}: ${name[pref]}`}
    >
      <span key={pref} className={pressed ? 'icon-swap' : undefined} aria-hidden="true">
        {pref === 'light' ? <Sun /> : pref === 'dark' ? <Moon /> : <Auto />}
      </span>
    </button>
  )
}
