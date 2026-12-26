import { delay, http, HttpResponse } from 'msw'

import type { DemoRole, Permission } from '@/modules/Panel/auth'

import { daysAgo, isEnglishRequest } from '../db'

export interface TeamMember {
  id: string
  nameFa: string
  nameEn: string
  email: string
  initials: string
  role: DemoRole
  joinedAt: string
  lastActiveAt: string
}

export interface TeamInvite {
  id: string
  email: string
  role: DemoRole
  note: string
  invitedAt: string
}

export interface RolePermissionRecord {
  role: DemoRole
  locked: boolean
  permissions: Permission[]
}

const members: TeamMember[] = [
  {
    id: 'tm-1',
    nameFa: 'مهدی فراهانی',
    nameEn: 'Mahdi Farahani',
    email: 'admin@bonyad.example',
    initials: 'MF',
    role: 'admin',
    joinedAt: daysAgo(320),
    lastActiveAt: new Date(Date.now() - 8 * 60_000).toISOString(),
  },
  {
    id: 'tm-2',
    nameFa: 'نیما کاظمی',
    nameEn: 'Nima Kazemi',
    email: 'nima@bonyad.example',
    initials: 'NK',
    role: 'manager',
    joinedAt: daysAgo(240),
    lastActiveAt: new Date(Date.now() - 25 * 60_000).toISOString(),
  },
  {
    id: 'tm-3',
    nameFa: 'سارا محمدی',
    nameEn: 'Sara Mohammadi',
    email: 'sara@bonyad.example',
    initials: 'SM',
    role: 'viewer',
    joinedAt: daysAgo(155),
    lastActiveAt: new Date(Date.now() - 4 * 3_600_000).toISOString(),
  },
  {
    id: 'tm-4',
    nameFa: 'نگار حسینی',
    nameEn: 'Negar Hosseini',
    email: 'negar@bonyad.example',
    initials: 'NH',
    role: 'manager',
    joinedAt: daysAgo(92),
    lastActiveAt: `${daysAgo(1)}T15:40:00.000Z`,
  },
  {
    id: 'tm-5',
    nameFa: 'پویا جعفری',
    nameEn: 'Pouya Jafari',
    email: 'pouya@bonyad.example',
    initials: 'PJ',
    role: 'viewer',
    joinedAt: daysAgo(38),
    lastActiveAt: `${daysAgo(3)}T09:15:00.000Z`,
  },
]

const invites: TeamInvite[] = [
  {
    id: 'inv-1',
    email: 'elham.sharifi@bonyad.example',
    role: 'manager',
    note: 'پشتیبانی مرجوعی‌ها و پیگیری سفارش‌های تهران',
    invitedAt: daysAgo(2),
  },
  {
    id: 'inv-2',
    email: 'farhad.amini@bonyad.example',
    role: 'viewer',
    note: 'مشاهدهٔ گزارش‌های انبار و موجودی',
    invitedAt: daysAgo(5),
  },
]

const ALL_PERMISSIONS: Permission[] = [
  'dashboard.read',
  'orders.read',
  'orders.write',
  'returns.read',
  'returns.write',
  'customers.read',
  'customers.write',
  'products.read',
  'products.write',
  'discounts.read',
  'discounts.write',
  'logs.read',
  'reports.read',
  'settings.read',
  'settings.write',
  'team.read',
  'team.write',
]

const rolePermissions: Record<DemoRole, Permission[]> = {
  admin: [...ALL_PERMISSIONS],
  manager: [
    'dashboard.read',
    'orders.read',
    'orders.write',
    'customers.read',
    'customers.write',
    'products.read',
    'products.write',
    'returns.read',
    'returns.write',
    'discounts.read',
    'discounts.write',
    'logs.read',
    'settings.read',
    'settings.write',
    'team.read',
  ],
  viewer: [
    'dashboard.read',
    'orders.read',
    'customers.read',
    'products.read',
    'returns.read',
    'discounts.read',
    'logs.read',
    'settings.read',
  ],
}

let nextInviteId = invites.length + 1

const getTeam = http.get('/api/team', async () => {
  await delay(160)
  return HttpResponse.json({ members, invites })
})

const updateMemberRole = http.patch(
  '/api/team/members/:id',
  async ({ params, request }) => {
    await delay(180)
    const member = members.find((m) => m.id === params.id)
    if (!member) {
      return HttpResponse.json(
        {
          message: isEnglishRequest(request)
            ? 'Team member not found.'
            : 'عضو تیم پیدا نشد.',
        },
        { status: 404 },
      )
    }
    const { role } = (await request.json()) as { role: DemoRole }
    const adminCount = members.filter((m) => m.role === 'admin').length
    if (member.role === 'admin' && role !== 'admin' && adminCount <= 1) {
      return HttpResponse.json(
        {
          message: isEnglishRequest(request)
            ? 'At least one super admin must remain.'
            : 'حداقل یک ادمین کل باید در تیم باقی بماند.',
        },
        { status: 409 },
      )
    }
    member.role = role
    return HttpResponse.json(member)
  },
)

const removeMember = http.delete(
  '/api/team/members/:id',
  async ({ params, request }) => {
    await delay(180)
    const index = members.findIndex((m) => m.id === params.id)
    if (index === -1) {
      return HttpResponse.json(
        {
          message: isEnglishRequest(request)
            ? 'Team member not found.'
            : 'عضو تیم پیدا نشد.',
        },
        { status: 404 },
      )
    }
    const adminCount = members.filter((m) => m.role === 'admin').length
    if (members[index].role === 'admin' && adminCount <= 1) {
      return HttpResponse.json(
        {
          message: isEnglishRequest(request)
            ? 'The last super admin cannot be removed.'
            : 'آخرین ادمین کل را نمی‌توان حذف کرد.',
        },
        { status: 409 },
      )
    }
    members.splice(index, 1)
    return new HttpResponse(null, { status: 204 })
  },
)

const createInvite = http.post('/api/team/invites', async ({ request }) => {
  await delay(180)
  const { email, role, note } = (await request.json()) as {
    email: string
    role: DemoRole
    note?: string
  }
  const normalized = email.trim().toLowerCase()
  const en = isEnglishRequest(request)
  if (
    members.some((m) => m.email.toLowerCase() === normalized) ||
    invites.some((i) => i.email.toLowerCase() === normalized)
  ) {
    return HttpResponse.json(
      {
        message: en ? 'Validation failed.' : 'اطلاعات نامعتبر است.',
        errors: {
          email: en
            ? 'This email is already a member or has a pending invite.'
            : 'این ایمیل هم‌اکنون عضو است یا دعوت‌نامهٔ باز دارد.',
        },
      },
      { status: 422 },
    )
  }
  const invite: TeamInvite = {
    id: `inv-${nextInviteId++}`,
    email: normalized,
    role,
    note: note?.trim() ?? '',
    invitedAt: daysAgo(0),
  }
  invites.unshift(invite)
  return HttpResponse.json(invite, { status: 201 })
})

const cancelInvite = http.delete(
  '/api/team/invites/:id',
  async ({ params, request }) => {
    await delay(160)
    const index = invites.findIndex((i) => i.id === params.id)
    if (index === -1) {
      return HttpResponse.json(
        {
          message: isEnglishRequest(request)
            ? 'Invite not found.'
            : 'دعوت‌نامه پیدا نشد.',
        },
        { status: 404 },
      )
    }
    invites.splice(index, 1)
    return new HttpResponse(null, { status: 204 })
  },
)

const getRoles = http.get('/api/roles', async () => {
  await delay(150)
  const roles: RolePermissionRecord[] = (
    ['admin', 'manager', 'viewer'] as const
  ).map((role) => ({
    role,
    locked: role === 'admin',
    permissions: rolePermissions[role],
  }))
  const memberCounts: Record<DemoRole, number> = {
    admin: members.filter((m) => m.role === 'admin').length,
    manager: members.filter((m) => m.role === 'manager').length,
    viewer: members.filter((m) => m.role === 'viewer').length,
  }
  return HttpResponse.json({ roles, memberCounts })
})

const updateRolePermissions = http.put(
  '/api/roles/:role',
  async ({ params, request }) => {
    await delay(160)
    const role = params.role as DemoRole
    if (role === 'admin') {
      return HttpResponse.json(
        {
          message: isEnglishRequest(request)
            ? 'Super admin permissions are locked.'
            : 'دسترسی‌های ادمین کل قفل است و تغییر نمی‌کند.',
        },
        { status: 409 },
      )
    }
    const { permissions } = (await request.json()) as {
      permissions: Permission[]
    }
    rolePermissions[role] = permissions
    return HttpResponse.json({
      role,
      locked: false,
      permissions: rolePermissions[role],
    })
  },
)

export const teamHandlers = [
  getTeam,
  updateMemberRole,
  removeMember,
  createInvite,
  cancelInvite,
  getRoles,
  updateRolePermissions,
]
