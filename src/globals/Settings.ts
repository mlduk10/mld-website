import type { GlobalConfig } from 'payload'
import { anyone, isLoggedIn } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: { en: 'Company & site settings', zh: '公司与网站设置' },
  admin: { group: { en: 'Settings', zh: '设置' } },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: { en: 'Brand', zh: '品牌' },
          fields: [
            { name: 'siteName', type: 'text', required: true, localized: true, label: { en: 'Short name', zh: '简称' } },
            { name: 'tagline', type: 'text', localized: true, label: { en: 'Motto', zh: '企业理念' } },
            {
              type: 'row',
              fields: [
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media',
                  label: { en: 'Logo mark (light mode)', zh: '标志（浅色模式）' },
                  admin: { width: '50%', description: { en: 'Transparent PNG or SVG.', zh: '透明 PNG 或 SVG。' } },
                },
                {
                  name: 'logoDark',
                  type: 'upload',
                  relationTo: 'media',
                  label: { en: 'Logo mark (dark mode)', zh: '标志（深色模式）' },
                  admin: { width: '50%', description: { en: 'Optional. Uses the light-mode logo if empty.', zh: '可选，留空则使用浅色模式标志。' } },
                },
              ],
            },
            {
              name: 'defaultShareImage',
              type: 'upload',
              relationTo: 'media',
              label: { en: 'Default share image', zh: '默认分享图片' },
            },
            {
              name: 'defaultDescription',
              type: 'textarea',
              localized: true,
              label: { en: 'Default description for search engines', zh: '搜索引擎默认描述' },
            },
          ],
        },
        {
          label: { en: 'Contact', zh: '联系方式' },
          fields: [
            {
              name: 'phones',
              type: 'array',
              admin: { components: { RowLabel: '/components/admin/RowLabels#ArrayRowLabel' } },
              label: { en: 'Telephone numbers', zh: '电话号码' },
              labels: { singular: { en: 'Number', zh: '号码' }, plural: { en: 'Numbers', zh: '号码' } },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', localized: true, label: { en: 'Label (e.g. Office)', zh: '名称（例如：办公室）' } },
                    {
                      name: 'number',
                      type: 'text',
                      required: true,
                      label: { en: 'Number', zh: '号码' },
                      admin: { description: { en: 'International format, e.g. +44 20 7287 9800', zh: '国际格式，例如 +44 20 7287 9800' } },
                    },
                  ],
                },
              ],
            },
            { name: 'email', type: 'email', label: { en: 'Public email', zh: '公开邮箱' } },
            { name: 'address', type: 'textarea', localized: true, label: { en: 'Office address', zh: '办公地址' } },
            {
              name: 'mapUrl',
              type: 'text',
              label: { en: 'Map link', zh: '地图链接' },
              admin: { description: { en: 'Link opened by "Get directions".', zh: '"获取路线"按钮打开的链接。' } },
            },
            {
              name: 'enquiryRecipients',
              type: 'text',
              // Internal addresses: never sent to visitors or exposed through the public API.
              access: { read: ({ req }) => Boolean(req.user) },
              label: { en: 'Send website enquiries to', zh: '网站咨询通知发送至' },
              admin: {
                description: {
                  en: 'Email address(es), comma separated. Requires email sending to be configured on the server.',
                  zh: '邮箱地址，多个请用英文逗号分隔。需在服务器配置邮件发送。',
                },
              },
            },
            {
              name: 'social',
              type: 'array',
              admin: { components: { RowLabel: '/components/admin/RowLabels#ArrayRowLabel' } },
              label: { en: 'Social media', zh: '社交媒体' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      label: { en: 'Platform', zh: '平台' },
                      options: ['LinkedIn', 'WeChat', 'Weibo', 'X', 'Facebook', 'Instagram', 'YouTube'].map((p) => ({ label: p, value: p.toLowerCase() })),
                    },
                    { name: 'url', type: 'text', required: true, label: { en: 'URL or ID', zh: '链接或账号' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: { en: 'Legal', zh: '法律信息' },
          description: {
            en: 'UK law (Companies (Trading Disclosures) Regulations 2008) requires the registered name, number, place of registration and registered office address on the website.',
            zh: '英国法律（2008 年《公司（交易披露）条例》）要求网站展示公司注册名称、注册号、注册地及注册办公地址。',
          },
          fields: [
            { name: 'legalName', type: 'text', required: true, label: { en: 'Registered company name', zh: '公司注册名称（英文）' } },
            { name: 'legalNameZh', type: 'text', label: { en: 'Company name in Chinese', zh: '公司中文名称' } },
            {
              type: 'row',
              fields: [
                { name: 'companyNumber', type: 'text', label: { en: 'Company number', zh: '公司注册号' } },
                {
                  name: 'placeOfRegistration',
                  type: 'text',
                  localized: true,
                  label: { en: 'Place of registration', zh: '注册地' },
                  admin: { description: { en: 'e.g. England and Wales', zh: '例如：英格兰及威尔士' } },
                },
              ],
            },
            { name: 'registeredOffice', type: 'textarea', localized: true, label: { en: 'Registered office address', zh: '注册办公地址' } },
            { name: 'vatNumber', type: 'text', label: { en: 'VAT number (if any)', zh: '增值税号（如有）' } },
          ],
        },
      ],
    },
  ],
}
