import type { Field } from 'payload'

/** A link that points either at a page/sector/project in the CMS, or at a custom URL. */
export const linkFields = (opts: { required?: boolean; withAppearance?: boolean } = {}): Field[] => [
  {
    type: 'row',
    fields: [
      {
        name: 'label',
        type: 'text',
        localized: true,
        required: opts.required,
        label: { en: 'Label', zh: '链接文字' },
        admin: { width: '50%' },
      },
      {
        name: 'type',
        type: 'radio',
        defaultValue: 'internal',
        label: { en: 'Link to', zh: '链接到' },
        options: [
          { label: { en: 'A page on this site', zh: '本站页面' }, value: 'internal' },
          { label: { en: 'Custom URL', zh: '自定义网址' }, value: 'custom' },
        ],
        admin: { layout: 'horizontal', width: '50%' },
      },
    ],
  },
  {
    name: 'reference',
    type: 'relationship',
    relationTo: ['pages', 'sectors', 'projects', 'news'],
    label: { en: 'Page', zh: '页面' },
    admin: { condition: (_, s) => s?.type !== 'custom' },
  },
  {
    name: 'url',
    type: 'text',
    label: { en: 'URL', zh: '网址' },
    admin: {
      condition: (_, s) => s?.type === 'custom',
      description: { en: 'e.g. /en/contact, https://…, mailto:…, tel:…', zh: '例如 /zh/contact、https://…、mailto:…、tel:…' },
    },
  },
  ...(opts.withAppearance
    ? ([
        {
          name: 'appearance',
          type: 'select',
          defaultValue: 'link',
          label: { en: 'Style', zh: '样式' },
          options: [
            { label: { en: 'Text link with arrow', zh: '文字链接' }, value: 'link' },
            { label: { en: 'Filled button', zh: '实心按钮' }, value: 'button' },
            { label: { en: 'Outline button', zh: '描边按钮' }, value: 'outline' },
          ],
        },
      ] as Field[])
    : []),
]

export const linkGroup = (name = 'link', opts: { required?: boolean; withAppearance?: boolean } = {}): Field => ({
  name,
  type: 'group',
  label: false,
  fields: linkFields(opts),
})

export const linksArray = (name = 'links', maxRows = 2): Field => ({
  name,
  type: 'array',
  admin: { components: { RowLabel: '/components/admin/RowLabels#ArrayRowLabel' } },
  maxRows,
  label: { en: 'Links', zh: '链接' },
  labels: { singular: { en: 'Link', zh: '链接' }, plural: { en: 'Links', zh: '链接' } },
  fields: linkFields({ withAppearance: true }),
})
