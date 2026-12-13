import type { GlobalConfig } from 'payload'
import { anyone, isLoggedIn } from '../access'
import { linkFields } from '../fields/link'
import { revalidateGlobal } from '../hooks/revalidate'

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: { en: 'Footer', zh: '页脚' },
  admin: { group: { en: 'Settings', zh: '设置' } },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { name: 'statement', type: 'textarea', localized: true, label: { en: 'Short statement', zh: '简短说明' } },
    {
      name: 'columns',
      type: 'array',
      admin: { components: { RowLabel: '/components/admin/RowLabels#ArrayRowLabel' } },
      maxRows: 5,
      label: { en: 'Link columns', zh: '链接栏' },
      fields: [
        { name: 'heading', type: 'text', required: true, localized: true, label: { en: 'Heading', zh: '标题' } },
        {
          name: 'links',
          type: 'array',
          admin: { components: { RowLabel: '/components/admin/RowLabels#ArrayRowLabel' } },
          label: { en: 'Links', zh: '链接' },
          fields: linkFields({ required: true }),
        },
      ],
    },
    {
      name: 'legalLinks',
      type: 'array',
      admin: { components: { RowLabel: '/components/admin/RowLabels#ArrayRowLabel' } },
      label: { en: 'Legal links (bottom row)', zh: '法律链接（底部）' },
      fields: linkFields({ required: true }),
    },
  ],
}
