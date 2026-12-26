import type { DemoRole, Permission, RolesMatrixData } from '../../types'

export interface RolePermissionsProps {
  matrix: RolesMatrixData
  /** The user may change roles; a locked role stays read-only. */
  canWrite: boolean
  saving: boolean
  onToggle: (role: DemoRole, permission: Permission, checked: boolean) => void
}
