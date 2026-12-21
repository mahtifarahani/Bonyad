import type { RavandAuth } from '@bonyad/ravand/router'

/** Every permission the panel knows. Registered below, so typos fail to compile. */
export type Permission =
  | 'orders.read'
  | 'orders.write'
  | 'logs.read'
  | 'reports.read'
  | 'customers.read'
  | 'customers.write'

declare module '@bonyad/ravand/router' {
  interface Register {
    permission: Permission
  }
}

// Demo user: manages orders and reads logs, but has no access to reports.
const granted = new Set<Permission>([
  'orders.read',
  'orders.write',
  'logs.read',
  'customers.read',
  'customers.write',
])

/** Router-context auth. A real panel reads its session and profile here. */
export const auth: RavandAuth = {
  isAuthenticated: () => true,
  can: (permission) => granted.has(permission),
  loginPath: '/login',
}
