import { APIError, type CollectionConfig, type PayloadRequest } from 'payload'
import { isAdmin, isAdminField } from '../access'

/** Number of administrator accounts other than the given one. */
const otherAdmins = async (req: PayloadRequest, id: number | string) => {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: { and: [{ role: { equals: 'admin' } }, { id: { not_equals: id } }] },
    overrideAccess: true,
    req,
  })
  return totalDocs
}

const LAST_ADMIN = {
  en: 'The site must always have at least one administrator. Make another user an administrator first.',
  zh: '网站必须至少保留一名管理员。请先将其他用户设为管理员。',
}
const lastAdminError = (req: PayloadRequest) =>
  new APIError(req.i18n?.language === 'zh' ? LAST_ADMIN.zh : LAST_ADMIN.en, 400, null, true)

/** Minimum password length for admin accounts (Payload's own minimum is only 3 characters). */
export const MIN_PASSWORD_LENGTH = 12
const WEAK_PASSWORD = {
  en: `Use a password of at least ${MIN_PASSWORD_LENGTH} characters. A short phrase of several words is easy to remember and hard to guess.`,
  zh: `密码至少需要 ${MIN_PASSWORD_LENGTH} 个字符。由几个词组成的短语既好记又难以被猜出。`,
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: { en: 'User', zh: '用户' }, plural: { en: 'Users', zh: '用户' } },
  admin: {
    useAsTitle: 'email',
    listSearchableFields: ['email', 'name'],
    defaultColumns: ['name', 'email', 'role'],
    group: { en: 'Settings', zh: '设置' },
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    // Everyone signed in can see the user list; only administrators can manage it.
    read: ({ req }) => Boolean(req.user),
    create: isAdmin,
    delete: isAdmin,
    update: ({ req }) => {
      if (!req.user) return false
      if ((req.user as { role?: string }).role === 'admin') return true
      return { id: { equals: req.user.id } }
    },
  },
  hooks: {
    // Runs for account creation (including the very first account), profile edits and password
    // resets, before Payload hashes the password.
    beforeOperation: [
      ({ args, operation, req }) => {
        if (operation !== 'create' && operation !== 'update' && operation !== 'resetPassword') return args
        const password = (args as { data?: { password?: unknown } }).data?.password
        if (typeof password === 'string' && password.length < MIN_PASSWORD_LENGTH) {
          throw new APIError(req.i18n?.language === 'zh' ? WEAK_PASSWORD.zh : WEAK_PASSWORD.en, 400, null, true)
        }
        return args
      },
    ],
    beforeChange: [
      // The very first account created on a fresh site is always an administrator.
      async ({ req, operation, data }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          if (totalDocs === 0) return { ...data, role: 'admin' }
        }
        return data
      },
      // Never allow the last administrator to be downgraded to editor.
      async ({ req, operation, data, originalDoc }) => {
        if (operation === 'update' && originalDoc?.role === 'admin' && data?.role && data.role !== 'admin') {
          if ((await otherAdmins(req, originalDoc.id)) === 0) throw lastAdminError(req)
        }
        return data
      },
    ],
    beforeDelete: [
      // Never allow the last administrator account to be deleted.
      async ({ req, id }) => {
        const user = await req.payload.findByID({ collection: 'users', id, depth: 0, overrideAccess: true, req })
        if (user?.role === 'admin' && (await otherAdmins(req, id)) === 0) throw lastAdminError(req)
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', label: { en: 'Name', zh: '姓名' } },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      label: { en: 'Role', zh: '角色' },
      access: { update: isAdminField },
      options: [
        { label: { en: 'Administrator (everything, including users)', zh: '管理员（全部权限，包括用户管理）' }, value: 'admin' },
        { label: { en: 'Editor (content only)', zh: '编辑（仅内容）' }, value: 'editor' },
      ],
    },
  ],
}
