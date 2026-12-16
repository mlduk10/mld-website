import type { CollectionConfig } from 'payload'
import { anyone, isLoggedIn } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: { en: 'Image', zh: '图片' }, plural: { en: 'Media library', zh: '媒体库' } },
  admin: {
    listSearchableFields: ['alt', 'filename'],
    group: { en: 'Content', zh: '内容' },
    description: {
      en: 'Upload photos once and reuse them anywhere. Click the image to set its focal point so crops keep the subject in view.',
      zh: '图片上传一次即可在各处重复使用。点击图片可设置焦点，确保裁剪时主体始终可见。',
    },
  },
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
      label: { en: 'Alternative text', zh: '替代文字' },
      admin: {
        description: {
          en: 'Describe the image for visitors using screen readers (required for accessibility).',
          zh: '为使用屏幕阅读器的访客描述图片内容（无障碍要求）。',
        },
      },
    },
    { name: 'caption', type: 'text', localized: true, label: { en: 'Caption', zh: '图片说明' } },
    {
      name: 'credit',
      type: 'text',
      // Internal record: hidden from the public API as well as from the site.
      access: { read: ({ req }) => Boolean(req.user) },
      label: { en: 'Credit / licence', zh: '版权 / 授权' },
      admin: {
        description: {
          en: 'Photographer or licence source. Internal record; not shown on the site.',
          zh: '摄影师或授权来源，仅供内部记录，不在网站显示。',
        },
      },
    },
  ],
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'],
    focalPoint: true,
    crop: true,
    imageSizes: [
      { name: 'thumbnail', width: 480 },
      { name: 'card', width: 1080 },
      { name: 'large', width: 1920 },
      { name: 'xlarge', width: 2880 },
    ],
    adminThumbnail: 'thumbnail',
    // Let browsers and Netlify's CDN keep photos for a day instead of asking the server for every
    // photo again on each page view, then keep showing the copy they have while fetching a fresh
    // one. A new upload always gets a new file name, so it appears at once. Netlify's image service
    // passes Cache-Control on to the resized copies that next/image asks it for.
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=2592000')
      headers.set('Netlify-CDN-Cache-Control', 'public, durable, max-age=86400, stale-while-revalidate=2592000')
      return headers
    },
  },
}
