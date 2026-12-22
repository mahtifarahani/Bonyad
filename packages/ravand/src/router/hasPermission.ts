import type { Permission, RavandAuth } from './types'

/** Whether the user has a route's `staticData.permission`: all of them when it is a list. */
export function hasPermission(
  can: RavandAuth['can'],
  permission: Permission | readonly Permission[] | undefined,
): boolean {
  if (permission === undefined) return true
  return typeof permission === 'string'
    ? can(permission)
    : permission.every((one) => can(one))
}
