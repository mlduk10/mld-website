import type { Field } from 'payload'

export const formatSlug = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const slugField = (from = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  label: { en: 'URL slug', zh: '网址标识' },
  validate: (value: unknown, { req }: { req: { i18n?: { language?: string } } }) => {
    if (typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) return true
    return req?.i18n?.language === 'zh'
      ? '请填写网址标识（仅限小写英文字母、数字和连字符），例如 solar-park-kenya。中文标题无法自动生成网址标识。'
      : 'Enter a URL slug using lower-case letters, numbers and hyphens, e.g. solar-park-kenya.'
  },
  admin: {
    position: 'sidebar',
    description: {
      en: 'Lower-case letters, numbers and hyphens only. Generated from the English title if left empty.',
      zh: '仅限小写字母、数字和连字符。留空时将根据英文标题自动生成。',
    },
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return formatSlug(value) || value
        const source = data?.[from]
        const text = typeof source === 'string' ? source : source && typeof source === 'object' ? source.en : undefined
        // A Chinese-only title produces no Latin slug; leave it empty so the editor is asked for one.
        return (typeof text === 'string' && formatSlug(text)) || value
      },
    ],
  },
})
