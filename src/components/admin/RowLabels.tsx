'use client'
import { Pill, useRowLabel, useTranslation } from '@payloadcms/ui'

/**
 * Admin-only labels for repeating rows, so editors see "03 · Image and text · Our mission"
 * instead of "Untitled" when sections and list items are collapsed.
 */

type Row = Record<string, unknown> & { blockType?: string }

const TEXT_KEYS = ['heading', 'title', 'label', 'name', 'quote', 'value', 'number', 'platform', 'url'] as const

const firstText = (data: Row | undefined): string => {
  if (!data) return ''
  for (const key of TEXT_KEYS) {
    const v = data[key]
    if (typeof v === 'string' && v.trim()) return v.trim()
  }
  return ''
}

const clip = (s: string, n = 70) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

const BLOCK_NAMES: Record<string, { en: string; zh: string }> = {
  hero: { en: 'Hero', zh: '主视觉' },
  tiles: { en: 'Tile grid', zh: '图块网格' },
  split: { en: 'Image and text', zh: '图文' },
  stats: { en: 'Key figures', zh: '关键数据' },
  quote: { en: 'Quote', zh: '引言' },
  richText: { en: 'Text', zh: '文字' },
  gallery: { en: 'Gallery', zh: '图集' },
  cta: { en: 'Call to action', zh: '行动号召' },
  sectors: { en: 'Sectors list', zh: '业务领域列表' },
  projects: { en: 'Projects list', zh: '项目列表' },
  team: { en: 'Team list', zh: '团队列表' },
  newsList: { en: 'News list', zh: '新闻列表' },
  contact: { en: 'Contact details and form', zh: '联系方式与表单' },
}

/** Label for page sections (blocks): number, section type and its heading. */
export function BlockRowLabel() {
  const { data, rowNumber } = useRowLabel<Row>()
  const { i18n } = useTranslation()
  const zh = i18n.language === 'zh'
  const type = data?.blockType ? BLOCK_NAMES[data.blockType] : undefined
  const text = firstText(data)
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
      <span className="blocks-field__block-number">{String((rowNumber ?? 0) + 1).padStart(2, '0')}</span>
      {type && (
        <Pill pillStyle="white" size="small">
          {zh ? type.zh : type.en}
        </Pill>
      )}
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {text ? clip(text) : <em style={{ opacity: 0.6 }}>{zh ? '（无标题）' : '(no heading)'}</em>}
      </span>
    </span>
  )
}

/** Label for array rows (menu items, tiles, figures, facts…): the row's main text. */
export function ArrayRowLabel() {
  const { data, rowNumber } = useRowLabel<Row>()
  const { i18n } = useTranslation()
  const text = firstText(data)
  const n = String((rowNumber ?? 0) + 1).padStart(2, '0')
  return <span>{text ? `${n} · ${clip(text)}` : `${n} · ${i18n.language === 'zh' ? '新条目' : 'New item'}`}</span>
}
