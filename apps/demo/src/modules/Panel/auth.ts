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
  | 'returns.read'
  | 'returns.write'
  | 'discounts.read'
  | 'discounts.write'
  | 'logs.read'
  | 'reports.read'
  | 'settings.read'
  | 'settings.write'
  | 'team.read'
  | 'team.write'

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
    'returns.read',
    'returns.write',
    'discounts.read',
    'discounts.write',
    'logs.read',
    'settings.read',
    'settings.write',
    'team.read',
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
    'returns.read',
    'returns.write',
    'discounts.read',
    'discounts.write',
    'logs.read',
    'reports.read',
    'settings.read',
    'settings.write',
    'team.read',
    'team.write',
  ]),
  // Read-only observer: can browse operational pages, cannot mutate or view reports.
  viewer: new Set<Permission>([
    'dashboard.read',
    'orders.read',
    'customers.read',
    'products.read',
    'returns.read',
    'discounts.read',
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
    email: 'nima@bonyad.example',
    initials: 'NK',
  },
  admin: {
    nameFa: 'مهدی فراهانی',
    nameEn: 'Mahdi Farahani',
    roleFa: 'ادمین کل',
    roleEn: 'Super Admin',
    email: 'admin@bonyad.example',
    initials: 'MF',
  },
  viewer: {
    nameFa: 'سارا محمدی',
    nameEn: 'Sara Mohammadi',
    roleFa: 'ناظر',
    roleEn: 'Viewer',
    email: 'sara@bonyad.example',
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

const SIGNED_OUT_KEY = 'bonyad-demo-signed-out'

/** The demo starts signed in, so a visitor lands on the panel; signing out lasts for the tab. */
function isSignedIn() {
  try {
    return window.sessionStorage.getItem(SIGNED_OUT_KEY) === null
  } catch {
    return true
  }
}

export function signIn(role: DemoRole = currentRole) {
  try {
    window.sessionStorage.removeItem(SIGNED_OUT_KEY)
  } catch {
    // Ignore storage access errors.
  }
  setDemoRole(role)
}

export function signOut() {
  try {
    window.sessionStorage.setItem(SIGNED_OUT_KEY, '1')
  } catch {
    // Ignore storage access errors.
  }
}

/** Router-context auth. A real panel reads its session and profile here. */
export const auth: RavandAuth = {
  isAuthenticated: isSignedIn,
  can: (permission) => ROLE_PERMISSIONS[currentRole].has(permission),
  loginPath: '/login',
}
