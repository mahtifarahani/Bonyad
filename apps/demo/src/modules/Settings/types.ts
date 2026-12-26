import type { StoreSettings } from '@/mocks/db'
import type { DemoRole, Permission } from '@/modules/Panel/auth'

export type { DemoRole, Permission, StoreSettings }

export interface ActiveSession {
  id: string
  deviceFa: string
  deviceEn: string
  browser: string
  locationFa: string
  locationEn: string
  ip: string
  lastActiveAt: string
  current: boolean
}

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

export interface TeamData {
  members: TeamMember[]
  invites: TeamInvite[]
}

export interface RolePermissionRecord {
  role: DemoRole
  locked: boolean
  permissions: Permission[]
}

export interface RolesMatrixData {
  roles: RolePermissionRecord[]
  memberCounts: Record<DemoRole, number>
}
