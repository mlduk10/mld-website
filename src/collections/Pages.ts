import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { pageBlocks } from '../blocks/config'
import { seoField } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: { en: 'Page', zh: '页面' }, plural: { en: 'Pages', zh: '页面' } },
  admin: {
    useAsTitle: 'title',
    listSearchableFields: ['title', 'slug'],
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    group: { en: 'Content', zh: '内容' },
    description: {
      en: 'Build each page from sections. The page with the slug "home" is the home page.',
      zh: '每个页面由多个区块组成。网址标识为 "home" 的页面即为首页。',
    },
    preview: (doc, { locale }) => {
      const slug = doc?.slug === 'home' ? '' : `/${doc?.slug ?? ''}`
      return `/next/preview?path=${encodeURIComponent(`/${locale || 'en'}${slug}`)}`
    },
  },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  // Changes save automatically as a draft while editing (and update Live Preview); visitors see
  // them only after Publish.
  versions: { drafts: { autosave: { interval: 1500 } }, maxPerDoc: 30 },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true, label: { en: 'Title', zh: '标题' } },
    slugField('title'),
    {
      name: 'layout',
      type: 'blocks',
      blocks: pageBlocks,
      label: { en: 'Sections', zh: '页面区块' },
      labels: { singular: { en: 'Section', zh: '区块' }, plural: { en: 'Sections', zh: '区块' } },
    },
    seoField,
  ],
}
