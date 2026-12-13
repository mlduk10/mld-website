import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { imageField } from '../fields/image'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

export const Sectors: CollectionConfig = {
  slug: 'sectors',
  labels: { singular: { en: 'Sector', zh: '业务领域' }, plural: { en: 'What we do', zh: '业务领域' } },
  admin: {
    useAsTitle: 'title',
    listSearchableFields: ['title', 'slug'],
    defaultColumns: ['title', 'order', '_status'],
    group: { en: 'Content', zh: '内容' },
    preview: (doc, { locale }) =>
      `/next/preview?path=${encodeURIComponent(`/${locale || 'en'}/what-we-do/${doc?.slug ?? ''}`)}`,
  },
  defaultSort: 'order',
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  // Changes save automatically as a draft while editing (and update Live Preview); visitors see
  // them only after Publish.
  versions: { drafts: { autosave: { interval: 1500 } }, maxPerDoc: 30 },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true, label: { en: 'Title', zh: '标题' } },
    { name: 'tagline', type: 'text', localized: true, label: { en: 'Tagline', zh: '标语' } },
    {
      name: 'summary',
      type: 'textarea',
      localized: true,
      label: { en: 'Short summary (for cards)', zh: '简短摘要（用于卡片）' },
    },
    imageField('heroImage', { en: 'Main image', zh: '主图' }),
    { name: 'body', type: 'richText', localized: true, label: { en: 'Main text', zh: '正文' } },
    {
      name: 'highlights',
      type: 'array',
      admin: { components: { RowLabel: '/components/admin/RowLabels#ArrayRowLabel' } },
      label: { en: 'Highlights', zh: '要点' },
      labels: { singular: { en: 'Highlight', zh: '要点' }, plural: { en: 'Highlights', zh: '要点' } },
      fields: [
        { name: 'title', type: 'text', required: true, localized: true, label: { en: 'Title', zh: '标题' } },
        { name: 'text', type: 'textarea', localized: true, label: { en: 'Text', zh: '文字' } },
      ],
    },
    {
      name: 'gallery',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: { en: 'Gallery', zh: '图集' },
    },
    slugField('title'),
    {
      name: 'order',
      type: 'number',
      defaultValue: 10,
      label: { en: 'Display order', zh: '显示顺序' },
      admin: { position: 'sidebar', description: { en: 'Lower numbers appear first.', zh: '数字越小越靠前。' } },
    },
    seoField,
  ],
}
