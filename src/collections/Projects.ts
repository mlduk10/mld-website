import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { imageField } from '../fields/image'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: { en: 'Project', zh: '项目' }, plural: { en: 'Projects', zh: '项目' } },
  admin: {
    useAsTitle: 'title',
    listSearchableFields: ['title', 'country', 'slug'],
    defaultColumns: ['title', 'country', 'status', 'year', '_status'],
    group: { en: 'Content', zh: '内容' },
    preview: (doc, { locale }) =>
      `/next/preview?path=${encodeURIComponent(`/${locale || 'en'}/projects/${doc?.slug ?? ''}`)}`,
  },
  defaultSort: 'order',
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  // Changes save automatically as a draft while editing (and update Live Preview); visitors see
  // them only after Publish.
  versions: { drafts: { autosave: { interval: 1500 } }, maxPerDoc: 30 },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true, label: { en: 'Project name', zh: '项目名称' } },
    {
      type: 'row',
      fields: [
        { name: 'country', type: 'text', localized: true, label: { en: 'Country', zh: '国家' }, admin: { width: '34%' } },
        { name: 'location', type: 'text', localized: true, label: { en: 'City / region', zh: '城市 / 地区' }, admin: { width: '33%' } },
        { name: 'year', type: 'text', label: { en: 'Year(s)', zh: '年份' }, admin: { width: '33%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          // Distinct enum name: "_status" (drafts) already uses enum_projects_status.
          enumName: 'enum_projects_delivery_status',
          required: true,
          defaultValue: 'completed',
          label: { en: 'Status', zh: '状态' },
          options: [
            { label: { en: 'Completed', zh: '已完成' }, value: 'completed' },
            { label: { en: 'In progress', zh: '进行中' }, value: 'in-progress' },
            { label: { en: 'Planned', zh: '筹备中' }, value: 'planned' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'sector',
          type: 'relationship',
          relationTo: 'sectors',
          label: { en: 'Sector', zh: '业务领域' },
          admin: { width: '50%' },
        },
      ],
    },
    { name: 'client', type: 'text', localized: true, label: { en: 'Client / partner (if publishable)', zh: '客户 / 合作方（如可公开）' } },
    { name: 'summary', type: 'textarea', localized: true, label: { en: 'Short summary', zh: '简短摘要' } },
    imageField('heroImage', { en: 'Main image', zh: '主图' }),
    { name: 'body', type: 'richText', localized: true, label: { en: 'Project description', zh: '项目介绍' } },
    {
      name: 'facts',
      type: 'array',
      admin: { components: { RowLabel: '/components/admin/RowLabels#ArrayRowLabel' } },
      label: { en: 'Key facts', zh: '关键信息' },
      labels: { singular: { en: 'Fact', zh: '信息' }, plural: { en: 'Facts', zh: '信息' } },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true, localized: true, label: { en: 'Label (e.g. Capacity)', zh: '名称（例如：装机容量）' } },
            { name: 'value', type: 'text', required: true, localized: true, label: { en: 'Value (e.g. 20 MW)', zh: '数值（例如：20 兆瓦）' } },
          ],
        },
      ],
    },
    { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true, label: { en: 'Gallery', zh: '图集' } },
    slugField('title'),
    {
      name: 'featured',
      type: 'checkbox',
      label: { en: 'Feature on home page', zh: '在首页展示' },
      admin: { position: 'sidebar' },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 10,
      label: { en: 'Display order', zh: '显示顺序' },
      admin: { position: 'sidebar' },
    },
    seoField,
  ],
}
