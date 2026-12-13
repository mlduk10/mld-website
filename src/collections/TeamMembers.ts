import type { CollectionConfig } from 'payload'
import { isLoggedIn } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

export const TeamMembers: CollectionConfig = {
  slug: 'team',
  labels: { singular: { en: 'Team member', zh: '团队成员' }, plural: { en: 'Our Team', zh: '我们的团队' } },
  admin: {
    useAsTitle: 'name',
    listSearchableFields: ['name', 'position'],
    defaultColumns: ['name', 'position', 'group', 'order', 'visible'],
    group: { en: 'Content', zh: '内容' },
    description: {
      en: 'Add, edit or hide team members. Switch the language at the top right to enter the Chinese version.',
      zh: '添加、编辑或隐藏团队成员。切换右上角语言即可填写中文版本。',
    },
  },
  defaultSort: 'order',
  access: {
    read: ({ req }) => (req.user ? true : { visible: { equals: true } }),
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, localized: true, label: { en: 'Name', zh: '姓名' }, admin: { width: '50%' } },
        { name: 'position', type: 'text', localized: true, label: { en: 'Position', zh: '职位' }, admin: { width: '50%' } },
      ],
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Portrait', zh: '人像照片' },
      admin: { description: { en: 'A portrait (vertical) photo works best.', zh: '建议使用竖版人像照片。' } },
    },
    { name: 'shortBio', type: 'textarea', localized: true, label: { en: 'Short introduction', zh: '简短介绍' } },
    { name: 'bio', type: 'richText', localized: true, label: { en: 'Full biography', zh: '完整简介' } },
    {
      type: 'row',
      fields: [
        { name: 'email', type: 'email', label: { en: 'Email (optional)', zh: '邮箱（可选）' }, admin: { width: '50%' } },
        { name: 'linkedin', type: 'text', label: { en: 'LinkedIn URL (optional)', zh: '领英链接（可选）' }, admin: { width: '50%' } },
      ],
    },
    {
      name: 'group',
      type: 'select',
      defaultValue: 'team',
      required: true,
      label: { en: 'Group', zh: '分组' },
      options: [
        { label: { en: 'Leadership', zh: '管理层' }, value: 'leadership' },
        { label: { en: 'Team', zh: '团队' }, value: 'team' },
        { label: { en: 'Advisers', zh: '顾问' }, value: 'advisers' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 10,
      label: { en: 'Display order', zh: '显示顺序' },
      admin: { position: 'sidebar', description: { en: 'Lower numbers appear first.', zh: '数字越小越靠前。' } },
    },
    {
      name: 'visible',
      type: 'checkbox',
      defaultValue: true,
      label: { en: 'Show on website', zh: '在网站显示' },
      admin: { position: 'sidebar' },
    },
  ],
}
