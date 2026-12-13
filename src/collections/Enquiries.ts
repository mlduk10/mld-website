import type { CollectionConfig } from 'payload'
import { isAdmin, isLoggedIn } from '../access'

/** Contact-form submissions. Created by the site's server action only. */
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: { en: 'Enquiry', zh: '咨询' }, plural: { en: 'Enquiries', zh: '咨询信息' } },
  admin: {
    useAsTitle: 'name',
    listSearchableFields: ['name', 'email', 'organisation', 'topic'],
    defaultColumns: ['name', 'email', 'organisation', 'status', 'createdAt'],
    group: { en: 'Inbox', zh: '收件箱' },
    description: {
      en: 'Messages sent through the website contact form. Personal data: delete enquiries you no longer need (see the privacy notice).',
      zh: '通过网站联系表单提交的信息。涉及个人数据：不再需要的咨询请及时删除（见隐私声明）。',
    },
  },
  defaultSort: '-createdAt',
  access: { read: isLoggedIn, create: () => false, update: isLoggedIn, delete: isAdmin },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, label: { en: 'Name', zh: '姓名' }, admin: { readOnly: true } },
        { name: 'email', type: 'email', required: true, label: { en: 'Email', zh: '邮箱' }, admin: { readOnly: true } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'organisation', type: 'text', label: { en: 'Organisation', zh: '单位' }, admin: { readOnly: true } },
        { name: 'phone', type: 'text', label: { en: 'Phone', zh: '电话' }, admin: { readOnly: true } },
      ],
    },
    { name: 'topic', type: 'text', label: { en: 'Topic', zh: '主题' }, admin: { readOnly: true } },
    { name: 'message', type: 'textarea', required: true, label: { en: 'Message', zh: '留言' }, admin: { readOnly: true } },
    {
      name: 'reply',
      type: 'ui',
      admin: { position: 'sidebar', components: { Field: '/components/admin/EnquiryReply#EnquiryReply' } },
    },
    { name: 'locale', type: 'text', label: { en: 'Site language', zh: '网站语言' }, admin: { readOnly: true, position: 'sidebar' } },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      label: { en: 'Status', zh: '状态' },
      options: [
        { label: { en: 'New', zh: '新' }, value: 'new' },
        { label: { en: 'Replied', zh: '已回复' }, value: 'replied' },
        { label: { en: 'Closed', zh: '已关闭' }, value: 'closed' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'notes', type: 'textarea', label: { en: 'Internal notes', zh: '内部备注' }, admin: { position: 'sidebar' } },
  ],
}
