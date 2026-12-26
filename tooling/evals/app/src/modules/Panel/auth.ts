import { useSyncExternalStore } from 'react'

import type { RavandAuth } from '@bonyad/ravand/router'

/** Every permission the panel knows. Registered below, so typos fail to compile. */
export type Permission =
  | 'dashboard.read'
  | 'orders.read'
  | 'orders.write'
  | 'customers.read'
  | 'customers.write'
  | 'products.read'
  | 'products.write'
  | 'logs.read'
  | 'reports.read'
  | 'settings.read'
  | 'settings.write'

declare module '@bonyad/ravand/router' {
  interface Register {
    permission: Permission
  }
}

export type DemoRole = 'manager' | 'admin' | 'viewer'

const ROLE_PERMISSIONS: Record<DemoRole, ReadonlySet<Permission>> = {
  // Default demo user: manages store operations, but has no access to executive reports.
  manager: new Set<Permission>([
    'dashboard.read',
    'orders.read',
    'orders.write',
    'customers.read',
    'customers.write',
    'products.read',
    'products.write',
    'logs.read',
    'settings.read',
    'settings.write',
  ]),
  // Full access including executive reports.
  admin: new Set<Permission>([
    'dashboard.read',
    'orders.read',
    'orders.write',
    'customers.read',
    'customers.write',
    'products.read',
    'products.write',
    'logs.read',
    'reports.read',
    'settings.read',
    'settings.write',
  ]),
  // Read-only observer: can browse operational pages, cannot mutate or view reports.
  viewer: new Set<Permission>([
    'dashboard.read',
    'orders.read',
    'customers.read',
    'products.read',
    'logs.read',
    'settings.read',
  ]),
}

export const DEMO_USERS: Record<
  DemoRole,
  {
    nameFa: string
    nameEn: string
    roleFa: string
    roleEn: string
    email: string
    initials: string
  }
> = {
  manager: {
    nameFa: 'نیما کاظمی',
    nameEn: 'Nima Kazemi',
    roleFa: 'مدیر فروشگاه',
    roleEn: 'Store Manager',
    email: 'nima@ravand.shop',
    initials: 'NK',
  },
  admin: {
    nameFa: 'مهدی فراهانی',
    nameEn: 'Mahdi Farahani',
    roleFa: 'ادمین کل',
    roleEn: 'Super Admin',
    email: 'admin@ravand.shop',
    initials: 'MF',
  },
  viewer: {
    nameFa: 'سارا محمدی',
    nameEn: 'Sara Mohammadi',
    roleFa: 'ناظر (فقط خواندنی)',
    roleEn: 'Viewer (Read-only)',
    email: 'sara@ravand.shop',
    initials: 'SM',
  },
}

let currentRole: DemoRole = 'manager'
const roleListeners = new Set<() => void>()

export function getDemoRole(): DemoRole {
  return currentRole
}

export function setDemoRole(next: DemoRole) {
  if (next === currentRole) return
  currentRole = next
  for (const listener of roleListeners) listener()
}

function subscribeRole(listener: () => void) {
  roleListeners.add(listener)
  return () => {
    roleListeners.delete(listener)
  }
}

export function useDemoRole() {
  const role = useSyncExternalStore<DemoRole>(
    subscribeRole,
    getDemoRole,
    () => 'manager',
  )
  return {
    role,
    user: DEMO_USERS[role],
    setRole: setDemoRole,
  }
}

/** Router-context auth. A real panel reads its session and profile here. */
export const auth: RavandAuth = {
  isAuthenticated: () => true,
  can: (permission) => ROLE_PERMISSIONS[currentRole].has(permission),
  loginPath: '/login',
}
