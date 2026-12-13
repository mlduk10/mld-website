import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { imageField } from '../fields/image'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: { en: 'News article', zh: '新闻' }, plural: { en: 'News', zh: '新闻' } },
  admin: {
    useAsTitle: 'title',
    listSearchableFields: ['title', 'slug'],
    defaultColumns: ['title', 'publishedDate', '_status'],
    group: { en: 'Content', zh: '内容' },
    preview: (doc, { locale }) =>
      `/next/preview?path=${encodeURIComponent(`/${locale || 'en'}/news/${doc?.slug ?? ''}`)}`,
  },
  defaultSort: '-publishedDate',
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  // Changes save automatically as a draft while editing (and update Live Preview); visitors see
  // them only after Publish.
  versions: { drafts: { autosave: { interval: 1500 } }, maxPerDoc: 30 },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true, label: { en: 'Headline', zh: '标题' } },
    {
      name: 'publishedDate',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      label: { en: 'Date', zh: '日期' },
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
    },
    { name: 'excerpt', type: 'textarea', localized: true, label: { en: 'Summary', zh: '摘要' } },
    imageField('cover', { en: 'Cover image', zh: '封面图片' }),
    { name: 'body', type: 'richText', localized: true, label: { en: 'Article', zh: '正文' } },
    slugField('title'),
    seoField,
  ],
}
