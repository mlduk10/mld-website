import type { Block, Field } from 'payload'
import { imageField } from '../fields/image'
import { linksArray } from '../fields/link'

const L = (en: string, zh: string) => ({ en, zh })

const heading = (name = 'heading', required = false): Field => ({
  name,
  type: 'text',
  localized: true,
  required,
  label: L('Heading', '标题'),
})
const eyebrow: Field = {
  name: 'eyebrow',
  type: 'text',
  localized: true,
  label: L('Small label above heading', '标题上方小标签'),
}
const intro: Field = { name: 'intro', type: 'textarea', localized: true, label: L('Introduction', '简介') }
const tone: Field = {
  name: 'tone',
  type: 'select',
  defaultValue: 'default',
  label: L('Background', '背景'),
  options: [
    { label: L('Page background', '页面背景'), value: 'default' },
    { label: L('Soft grey', '浅灰'), value: 'muted' },
    { label: L('Navy', '海军蓝'), value: 'navy' },
    { label: L('Black', '黑色'), value: 'dark' },
  ],
}
const anchor: Field = {
  name: 'anchor',
  type: 'text',
  label: L('Anchor ID (optional)', '锚点 ID（可选）'),
  admin: { description: L('Lets you link straight to this section, e.g. #mission', '用于直接链接到本区块，例如 #mission') },
}

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: L('Hero', '主视觉'), plural: L('Heroes', '主视觉') },
  fields: [
    eyebrow,
    heading('heading', true),
    { name: 'subheading', type: 'textarea', localized: true, label: L('Subheading', '副标题') },
    linksArray('links', 2),
    imageField('image', L('Image', '图片')),
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'cover',
      label: L('Layout', '版式'),
      options: [
        { label: L('Text over full-screen image', '文字叠加于全屏图片'), value: 'cover' },
        { label: L('Text above image', '文字在图片上方'), value: 'stacked' },
        { label: L('Text only', '仅文字'), value: 'text' },
      ],
    },
    tone,
    anchor,
  ],
}

export const TilesBlock: Block = {
  slug: 'tiles',
  labels: { singular: L('Tile grid', '图块网格'), plural: L('Tile grids', '图块网格') },
  fields: [
    heading(),
    {
      name: 'columns',
      type: 'select',
      defaultValue: '2',
      label: L('Columns on desktop', '桌面端列数'),
      options: [
        { label: '1', value: '1' },
        { label: '2', value: '2' },
        { label: '3', value: '3' },
      ],
    },
    {
      name: 'tiles',
      type: 'array',
      admin: { components: { RowLabel: '/components/admin/RowLabels#ArrayRowLabel' } },
      minRows: 1,
      label: L('Tiles', '图块'),
      labels: { singular: L('Tile', '图块'), plural: L('Tiles', '图块') },
      fields: [
        eyebrow,
        heading('title', true),
        { name: 'text', type: 'textarea', localized: true, label: L('Text', '文字') },
        imageField('image', L('Background image', '背景图片')),
        {
          name: 'textColour',
          type: 'select',
          defaultValue: 'auto',
          label: L('Text colour', '文字颜色'),
          options: [
            { label: L('Automatic', '自动'), value: 'auto' },
            { label: L('Light text (for dark images)', '浅色文字（适用于深色图片）'), value: 'light' },
            { label: L('Dark text (for light images)', '深色文字（适用于浅色图片）'), value: 'dark' },
          ],
        },
        linksArray('links', 2),
      ],
    },
    anchor,
  ],
}

export const SplitBlock: Block = {
  slug: 'split',
  labels: { singular: L('Image and text', '图文'), plural: L('Image and text', '图文') },
  fields: [
    eyebrow,
    heading('heading', true),
    { name: 'body', type: 'richText', localized: true, label: L('Text', '正文') },
    linksArray('links', 2),
    imageField('image', L('Image', '图片')),
    {
      name: 'imagePosition',
      type: 'select',
      defaultValue: 'right',
      label: L('Image position', '图片位置'),
      options: [
        { label: L('Right', '右侧'), value: 'right' },
        { label: L('Left', '左侧'), value: 'left' },
      ],
    },
    tone,
    anchor,
  ],
}

export const StatsBlock: Block = {
  slug: 'stats',
  labels: { singular: L('Key figures', '关键数据'), plural: L('Key figures', '关键数据') },
  fields: [
    heading(),
    {
      name: 'items',
      type: 'array',
      admin: { components: { RowLabel: '/components/admin/RowLabels#ArrayRowLabel' } },
      minRows: 1,
      maxRows: 6,
      label: L('Figures', '数据'),
      fields: [
        { name: 'value', type: 'text', required: true, localized: true, label: L('Figure (e.g. 2022)', '数据（例如 2022）') },
        { name: 'label', type: 'text', required: true, localized: true, label: L('Label', '说明') },
      ],
    },
    tone,
    anchor,
  ],
}

export const QuoteBlock: Block = {
  slug: 'quote',
  labels: { singular: L('Quote', '引言'), plural: L('Quotes', '引言') },
  fields: [
    { name: 'quote', type: 'textarea', required: true, localized: true, label: L('Quote', '引言') },
    { name: 'author', type: 'text', localized: true, label: L('Name', '姓名') },
    { name: 'role', type: 'text', localized: true, label: L('Position', '职位') },
    imageField('portrait', L('Portrait (optional)', '人像（可选）')),
    tone,
    anchor,
  ],
}

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: L('Text', '文字'), plural: L('Text', '文字') },
  fields: [
    eyebrow,
    heading(),
    { name: 'content', type: 'richText', localized: true, required: true, label: L('Text', '正文') },
    {
      name: 'width',
      type: 'select',
      defaultValue: 'narrow',
      label: L('Width', '宽度'),
      options: [
        { label: L('Reading width', '阅读宽度'), value: 'narrow' },
        { label: L('Wide', '宽版'), value: 'wide' },
      ],
    },
    tone,
    anchor,
  ],
}

export const GalleryBlock: Block = {
  slug: 'gallery',
  labels: { singular: L('Gallery', '图集'), plural: L('Galleries', '图集') },
  fields: [
    heading(),
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
      label: L('Images', '图片'),
    },
    tone,
    anchor,
  ],
}

export const CTABlock: Block = {
  slug: 'cta',
  labels: { singular: L('Call to action', '行动号召'), plural: L('Calls to action', '行动号召') },
  fields: [heading('heading', true), intro, linksArray('links', 2), tone, anchor],
}

export const SectorsBlock: Block = {
  slug: 'sectors',
  labels: { singular: L('Sectors list', '业务领域列表'), plural: L('Sectors lists', '业务领域列表') },
  admin: { disableBlockName: true },
  fields: [
    eyebrow,
    heading(),
    intro,
    {
      name: 'style',
      type: 'select',
      defaultValue: 'tiles',
      label: L('Style', '样式'),
      options: [
        { label: L('Large image tiles', '大图块'), value: 'tiles' },
        { label: L('Compact list', '紧凑列表'), value: 'list' },
      ],
    },
    tone,
    anchor,
  ],
}

export const ProjectsBlock: Block = {
  slug: 'projects',
  labels: { singular: L('Projects list', '项目列表'), plural: L('Projects lists', '项目列表') },
  fields: [
    eyebrow,
    heading(),
    intro,
    { name: 'featuredOnly', type: 'checkbox', label: L('Featured projects only', '仅显示精选项目') },
    { name: 'limit', type: 'number', min: 1, max: 48, defaultValue: 12, label: L('Maximum to show', '最多显示数量') },
    { name: 'showFilters', type: 'checkbox', defaultValue: true, label: L('Show filters', '显示筛选') },
    tone,
    anchor,
  ],
}

export const TeamBlock: Block = {
  slug: 'team',
  labels: { singular: L('Team list', '团队列表'), plural: L('Team lists', '团队列表') },
  fields: [
    eyebrow,
    heading(),
    intro,
    {
      name: 'group',
      type: 'select',
      defaultValue: 'all',
      label: L('Show', '显示'),
      options: [
        { label: L('Everyone', '全部成员'), value: 'all' },
        { label: L('Leadership only', '仅管理层'), value: 'leadership' },
        { label: L('Team only', '仅团队成员'), value: 'team' },
        { label: L('Advisers only', '仅顾问'), value: 'advisers' },
      ],
    },
    tone,
    anchor,
  ],
}

export const NewsBlock: Block = {
  slug: 'newsList',
  labels: { singular: L('News list', '新闻列表'), plural: L('News lists', '新闻列表') },
  fields: [
    eyebrow,
    heading(),
    intro,
    { name: 'limit', type: 'number', min: 1, max: 48, defaultValue: 6, label: L('Maximum to show', '最多显示数量') },
    tone,
    anchor,
  ],
}

export const ContactBlock: Block = {
  slug: 'contact',
  labels: { singular: L('Contact details and form', '联系方式与表单'), plural: L('Contact sections', '联系区块') },
  fields: [
    eyebrow,
    heading(),
    intro,
    { name: 'showForm', type: 'checkbox', defaultValue: true, label: L('Show enquiry form', '显示咨询表单') },
    {
      name: 'formIntro',
      type: 'textarea',
      localized: true,
      label: L('Text above the form', '表单上方文字'),
    },
    {
      name: 'successMessage',
      type: 'textarea',
      localized: true,
      label: L('Message shown after sending', '提交成功后显示的信息'),
    },
    imageField('image', L('Image (optional)', '图片（可选）')),
    tone,
    anchor,
  ],
}

/**
 * Every section shows its number, type and heading in the admin (instead of an editable,
 * usually empty "block name").
 */
const withLabel = (block: Block): Block => ({
  ...block,
  admin: {
    ...block.admin,
    disableBlockName: true,
    components: { ...block.admin?.components, Label: '/components/admin/RowLabels#BlockRowLabel' },
  },
})

export const pageBlocks: Block[] = [
  HeroBlock,
  TilesBlock,
  SplitBlock,
  StatsBlock,
  QuoteBlock,
  RichTextBlock,
  GalleryBlock,
  CTABlock,
  SectorsBlock,
  ProjectsBlock,
  TeamBlock,
  NewsBlock,
  ContactBlock,
].map(withLabel)
