/**
 * Loads the starting content (from the MLD Company Profile) into an empty database.
 *
 *   pnpm seed                   – seed an empty database
 *   pnpm seed -- --refresh-copy – on a database that already has content: rewrite the pages,
 *                                 sectors, menus and site descriptions with the copy in this
 *                                 folder. Keeps news, projects, team members, enquiries, users,
 *                                 uploaded images and the contact and legal details in Settings.
 *                                 Edits made to those pages in the admin are replaced.
 *   pnpm seed -- --force        – delete existing content first (DESTRUCTIVE)
 *
 * Optional: SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD create the first administrator.
 * Without them, open /studio and Payload will ask you to create the first user.
 */
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload, type Payload } from 'payload'
import config from '../payload.config'
import { images, sectors, type ImageKey } from './content'
import { b, copyIds, pick } from './helpers'
import { pages } from './pages'

const dirname = path.dirname(fileURLToPath(import.meta.url))
// A fresh object for every call: Payload and its storage plugin write flags into the context
// (e.g. skipCloudStorage), and a shared object would carry them into later uploads.
const ctx = () => ({ skipRevalidate: true })

type Ids = {
  media: Record<string, number | string>
  pages: Record<string, number | string>
  sectors: Record<string, number | string>
}

/** Replace {__img} and {__ref} placeholders with real ids. */
const resolve = (value: unknown, ids: Ids): unknown => {
  if (Array.isArray(value)) return value.map((v) => resolve(v, ids))
  if (
    value &&
    typeof value === 'object' &&
    !(value.constructor && value.constructor.name === 'Both')
  ) {
    const v = value as Record<string, unknown>
    if ('__img' in v) return ids.media[v.__img as string]
    if ('__ref' in v) {
      const { collection, slug } = v.__ref as { collection: 'pages' | 'sectors'; slug: string }
      const id = ids[collection][slug]
      return id ? { relationTo: collection, value: id } : null
    }
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolve(x, ids)]))
  }
  if (value && typeof value === 'object') {
    const both = value as { en: unknown; zh: unknown }
    return b(resolve(both.en, ids), resolve(both.zh, ids))
  }
  return value
}

/** Create a document in English, then fill the Chinese locale on the same rows. */
async function createBilingual(
  payload: Payload,
  collection: 'pages' | 'sectors' | 'projects' | 'team',
  data: Record<string, unknown>,
) {
  const en = pick(data, 'en') as Record<string, unknown>
  const created = await payload.create({
    collection,
    locale: 'en',
    data: en as never,
    context: ctx(),
  })
  const zh = copyIds(pick(data, 'zh'), created)
  await payload.update({
    collection,
    id: created.id,
    locale: 'zh',
    data: zh as never,
    context: ctx(),
  })
  return created
}

/** Update the document with this slug in both languages, or create it if it does not exist. */
async function upsertBilingual(
  payload: Payload,
  collection: 'pages' | 'sectors',
  slug: string,
  data: Record<string, unknown>,
) {
  const found = await payload.find({
    collection,
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    draft: true,
  })
  const doc = found.docs[0]
  if (!doc) return createBilingual(payload, collection, { ...data, slug })
  const en = pick(data, 'en') as Record<string, unknown>
  const saved = await payload.update({
    collection,
    id: doc.id,
    locale: 'en',
    data: en as never,
    context: ctx(),
  })
  await payload.update({
    collection,
    id: doc.id,
    locale: 'zh',
    data: copyIds(pick(data, 'zh'), saved) as never,
    context: ctx(),
  })
  return saved
}

async function updateGlobalBilingual(
  payload: Payload,
  slug: 'settings' | 'header' | 'footer',
  data: Record<string, unknown>,
) {
  const saved = await payload.updateGlobal({
    slug,
    locale: 'en',
    data: pick(data, 'en') as never,
    context: ctx(),
  })
  await payload.updateGlobal({
    slug,
    locale: 'zh',
    data: copyIds(pick(data, 'zh'), saved) as never,
    context: ctx(),
  })
}

const settingsCopy = {
  siteName: b('MLD', 'MLD'),
  tagline: b('Integrity & Pragmatism, Unity of Purpose', '诚信务实 方向一致'),
  defaultDescription: b(
    'MLD Star Chain Cloud Technology (UK) Co., Ltd is a London-based company dedicated to sustainable technology, connecting the UK, China and global partners.',
    'MLD星链云科技（英国）有限公司总部位于伦敦，致力于可持续技术解决方案，连接英国、中国与全球合作伙伴。',
  ),
}

/** Main menu and footer. */
async function updateNavigation(payload: Payload, ids: Ids) {
  const internal = (
    label: ReturnType<typeof b>,
    collection: 'pages' | 'sectors',
    slug: string,
  ) => ({
    label,
    type: 'internal',
    reference: { relationTo: collection, value: ids[collection][slug] },
  })

  await updateGlobalBilingual(payload, 'header', {
    items: [
      internal(b('About', '关于我们'), 'pages', 'about'),
      internal(b('What we do', '业务领域'), 'pages', 'what-we-do'),
      internal(b('Projects', '项目'), 'pages', 'projects'),
      internal(b('Our team', '我们的团队'), 'pages', 'team'),
      internal(b('News', '新闻'), 'pages', 'news'),
      internal(b('Contact', '联系我们'), 'pages', 'contact'),
    ],
  })

  await updateGlobalBilingual(payload, 'footer', {
    statement: b(
      'Sustainable technology connecting the UK, China and partners worldwide. Integrity and pragmatism, unity of purpose.',
      '以可持续技术连接英国、中国与全球合作伙伴。诚信务实，方向一致。',
    ),
    columns: [
      {
        heading: b('Company', '公司'),
        links: [
          internal(b('About', '关于我们'), 'pages', 'about'),
          internal(b('Our team', '我们的团队'), 'pages', 'team'),
          internal(b('Projects', '项目'), 'pages', 'projects'),
          internal(b('News', '新闻'), 'pages', 'news'),
          internal(b('Contact', '联系我们'), 'pages', 'contact'),
        ],
      },
      {
        heading: b('What we do', '业务领域'),
        links: sectors.map((s) => internal(s.title, 'sectors', s.slug)),
      },
    ],
    legalLinks: [
      internal(b('Privacy notice', '隐私声明'), 'pages', 'privacy'),
      internal(b('Cookie notice', 'Cookie声明'), 'pages', 'cookies'),
      internal(b('Terms of use', '使用条款'), 'pages', 'terms'),
    ],
  })
}

async function run() {
  const payload = await getPayload({ config })
  const force = process.argv.includes('--force')
  const existing = await payload.count({ collection: 'pages' })
  const refresh = process.argv.includes('--refresh-copy') && existing.totalDocs > 0 && !force

  if (existing.totalDocs > 0 && !force && !refresh) {
    payload.logger.warn(
      'Content already exists. Nothing seeded. Use --refresh-copy to update the wording, or --force to wipe and reseed.',
    )
    process.exit(0)
  }
  if (force) {
    payload.logger.warn(
      '--force: deleting existing pages, sectors, projects, team members and media',
    )
    for (const c of ['pages', 'sectors', 'projects', 'team', 'news', 'media'] as const) {
      await payload.delete({ collection: c, where: { id: { exists: true } }, context: ctx() })
    }
  }

  // Administrator
  const { SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = process.env
  if (SEED_ADMIN_EMAIL && SEED_ADMIN_PASSWORD) {
    const users = await payload.count({
      collection: 'users',
      where: { email: { equals: SEED_ADMIN_EMAIL } },
    })
    if (!users.totalDocs) {
      await payload.create({
        collection: 'users',
        data: {
          email: SEED_ADMIN_EMAIL,
          password: SEED_ADMIN_PASSWORD,
          role: 'admin',
          name: 'Administrator',
        },
      })
      payload.logger.info(`Created administrator ${SEED_ADMIN_EMAIL}`)
    }
  }

  // Media (when refreshing, reuse images that were uploaded by an earlier seed)
  const ids: Ids = { media: {}, pages: {}, sectors: {} }
  for (const [key, def] of Object.entries(images)) {
    if (refresh) {
      const found = await payload.find({
        collection: 'media',
        where: { filename: { equals: def.file } },
        limit: 1,
        depth: 0,
      })
      if (found.docs[0]) {
        ids.media[key] = found.docs[0].id
        continue
      }
    }
    const doc = await payload.create({
      collection: 'media',
      locale: 'en',
      data: {
        alt: def.alt.en,
        credit: 'From MLD Company Profile 2026 – confirm licence before launch',
      },
      filePath: path.resolve(dirname, 'media', def.file),
      context: ctx(),
    })
    await payload.update({
      collection: 'media',
      id: doc.id,
      locale: 'zh',
      data: { alt: def.alt.zh },
      context: ctx(),
    })
    ids.media[key] = doc.id
  }
  payload.logger.info(`${refresh ? 'Using' : 'Uploaded'} ${Object.keys(ids.media).length} images`)

  // Sectors
  for (const s of sectors) {
    const { image, gallery, ...rest } = s as typeof s & { gallery?: ImageKey[] }
    const data = {
      ...rest,
      heroImage: ids.media[image],
      gallery: gallery?.map((g) => ids.media[g]),
      _status: 'published',
    }
    const doc = refresh
      ? await upsertBilingual(payload, 'sectors', s.slug, data)
      : await createBilingual(payload, 'sectors', data)
    ids.sectors[s.slug] = doc.id
  }
  payload.logger.info(`${refresh ? 'Updated' : 'Created'} ${sectors.length} sectors`)

  // Pages (create all first so internal links can point at each other)
  for (const p of pages) {
    const base = { title: p.title, slug: p.slug, _status: 'published' }
    const doc = refresh
      ? await upsertBilingual(payload, 'pages', p.slug, base)
      : await createBilingual(payload, 'pages', base)
    ids.pages[p.slug] = doc.id
  }
  for (const p of pages) {
    const data = resolve({ layout: p.layout, seo: 'seo' in p ? p.seo : undefined }, ids) as Record<
      string,
      unknown
    >
    const en = pick(data, 'en') as Record<string, unknown>
    const saved = await payload.update({
      collection: 'pages',
      id: ids.pages[p.slug],
      locale: 'en',
      data: { ...en, _status: 'published' } as never,
      context: ctx(),
    })
    await payload.update({
      collection: 'pages',
      id: ids.pages[p.slug],
      locale: 'zh',
      data: { ...(copyIds(pick(data, 'zh'), saved) as object), _status: 'published' } as never,
      context: ctx(),
    })
  }
  payload.logger.info(`${refresh ? 'Updated' : 'Created'} ${pages.length} pages`)

  if (refresh) {
    // Keep logos, contact details and legal disclosures exactly as the administrator left them.
    await updateGlobalBilingual(payload, 'settings', {
      siteName: settingsCopy.siteName,
      tagline: settingsCopy.tagline,
      defaultDescription: settingsCopy.defaultDescription,
    })
    await updateNavigation(payload, ids)
    payload.logger.info(
      'Copy refreshed. News, projects, team, enquiries, users and settings details were left unchanged.',
    )
    process.exit(0)
  }

  // Example project (draft, not public) so editors can see how a project is structured
  await createBilingual(payload, 'projects', {
    title: b('Example project – replace with a real project', '示例项目 – 请替换为真实项目'),
    slug: 'example-project',
    country: b('Country', '国家'),
    year: '2025',
    status: 'completed',
    sector: ids.sectors['solar-energy'],
    summary: b(
      'This is a draft example showing the fields available for a project. It is not visible on the website. Duplicate it or create a new project, then publish.',
      '此为示例草稿，用于展示项目可填写的字段，不会在网站上显示。请复制或新建项目后发布。',
    ),
    heroImage: ids.media.solarPark,
    facts: [
      { label: b('Capacity', '装机容量'), value: b('e.g. 20 MW', '例如 20 兆瓦') },
      { label: b('Partner', '合作方'), value: b('e.g. Ministry of Energy', '例如 能源部') },
    ],
    _status: 'draft',
  })

  // Team: the two founders named in the company profile, hidden until confirmed by the admin.
  await createBilingual(payload, 'team', {
    name: b('Xue Haiping', '薛海平'),
    position: b('Co-founder and Managing Director', '联合创始人、董事总经理'),
    group: 'leadership',
    order: 1,
    visible: false,
  })
  await createBilingual(payload, 'team', {
    name: b('Zhang Min', '张敏'),
    position: b('Co-founder and Chief Executive Officer', '联合创始人、首席执行官'),
    shortBio: b(
      'Co-founder of MLD and founder of MP Express Telecom Limited (2012).',
      'MLD联合创始人，2012年创立MP Express Telecom Limited。',
    ),
    group: 'leadership',
    order: 2,
    visible: false,
  })

  await updateGlobalBilingual(payload, 'settings', {
    ...settingsCopy,
    logo: ids.media.mark,
    logoDark: ids.media.mark,
    defaultShareImage: ids.media.solarHero,
    phones: [{ label: b('Office', '办公室'), number: '+44 20 7287 9800' }],
    email: 'mldtechnologyuk168888@hotmail.com',
    address: b(
      '11 Little Newport Street\nLondon WC2H 7JJ\nUnited Kingdom',
      '英国伦敦\n11 Little Newport Street\n邮编 WC2H 7JJ',
    ),
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=11+Little+Newport+Street+London+WC2H+7JJ',
    legalName: 'MLD Star Chain Cloud Technology (UK) Co., Ltd',
    legalNameZh: 'MLD星链云科技（英国）有限公司',
    // From the Companies House register (company 14346660).
    companyNumber: '14346660',
    placeOfRegistration: b('England and Wales', '英格兰及威尔士'),
    registeredOffice: b(
      '3rd Floor, 11 Little Newport Street\nLondon\nWC2H 7JJ',
      '英国伦敦\n11 Little Newport Street 3楼\n邮编 WC2H 7JJ',
    ),
  })
  await updateNavigation(payload, ids)

  payload.logger.info('Seed complete.')
  process.exit(0)
}

// `payload run` only waits for top-level await, so await the whole seed here.
try {
  await run()
} catch (err) {
  console.error(err)
  process.exit(1)
}
