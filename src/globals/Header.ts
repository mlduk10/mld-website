import type { GlobalConfig } from 'payload'
import { anyone, isLoggedIn } from '../access'
import { linkFields } from '../fields/link'
import { revalidateGlobal } from '../hooks/revalidate'

export const Header: GlobalConfig = {
  slug: 'header',
  label: { en: 'Main menu', zh: '主菜单' },
  admin: { group: { en: 'Settings', zh: '设置' } },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      name: 'items',
      type: 'array',
      admin: { components: { RowLabel: '/components/admin/RowLabels#ArrayRowLabel' } },
      maxRows: 8,
      label: { en: 'Menu items', zh: '菜单项' },
      labels: { singular: { en: 'Menu item', zh: '菜单项' }, plural: { en: 'Menu items', zh: '菜单项' } },
      fields: linkFields({ required: true }),
    },
  ],
}
