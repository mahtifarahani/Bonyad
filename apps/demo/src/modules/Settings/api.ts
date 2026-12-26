import { mutationOptions, queryOptions } from '@tanstack/react-query'

import { request } from '@/modules/API/client'
import { getLocale } from '@/modules/Panel/i18n'

import { settingsMessages } from './messages'
import type {
  ActiveSession,
  DemoRole,
  Permission,
  RolePermissionRecord,
  RolesMatrixData,
  StoreSettings,
  TeamData,
  TeamInvite,
  TeamMember,
} from './types'

type SettingsInput = Partial<Omit<StoreSettings, 'security'>> & {
  security?: Omit<StoreSettings['security'], 'apiKey'>
}

export const settingsKeys = {
  all: ['settings'] as const,
  sessions: ['settings', 'sessions'] as const,
  team: ['settings', 'team'] as const,
  roles: ['settings', 'roles'] as const,
}

export const settingsQuery = () =>
  queryOptions({
    queryKey: settingsKeys.all,
    queryFn: ({ signal }) =>
      request<StoreSettings>('/api/settings', { signal }),
  })

export const updateSettings = () =>
  mutationOptions({
    mutationFn: (json: SettingsInput) =>
      request<StoreSettings>('/api/settings', { method: 'PUT', json }),
    meta: {
      successMessage: settingsMessages[getLocale()].saved,
      invalidates: [settingsKeys.all],
    },
  })

export const activeSessionsQuery = () =>
  queryOptions({
    queryKey: settingsKeys.sessions,
    queryFn: ({ signal }) =>
      request<ActiveSession[]>('/api/settings/sessions', { signal }),
  })

export const revokeSession = () =>
  mutationOptions({
    mutationFn: (id: string) =>
      request<void>(`/api/settings/sessions/${id}`, { method: 'DELETE' }),
    meta: {
      successMessage: settingsMessages[getLocale()].sessionRevoked,
      invalidates: [settingsKeys.sessions],
    },
  })

export const teamQuery = () =>
  queryOptions({
    queryKey: settingsKeys.team,
    queryFn: ({ signal }) => request<TeamData>('/api/team', { signal }),
  })

export const updateMemberRole = () =>
  mutationOptions({
    mutationFn: ({ id, role }: { id: string; role: DemoRole }) =>
      request<TeamMember>(`/api/team/members/${id}`, {
        method: 'PATCH',
        json: { role },
      }),
    meta: {
      successMessage: settingsMessages[getLocale()].teamUi.roleUpdated,
      invalidates: [settingsKeys.team, settingsKeys.roles],
    },
  })

export const removeTeamMember = () =>
  mutationOptions({
    mutationFn: (id: string) =>
      request<void>(`/api/team/members/${id}`, { method: 'DELETE' }),
    meta: {
      successMessage: settingsMessages[getLocale()].teamUi.memberRemoved,
      invalidates: [settingsKeys.team, settingsKeys.roles],
    },
  })

export const inviteTeamMember = () =>
  mutationOptions({
    mutationFn: (json: { email: string; role: DemoRole; note?: string }) =>
      request<TeamInvite>('/api/team/invites', { method: 'POST', json }),
    meta: {
      successMessage: settingsMessages[getLocale()].teamUi.inviteSent,
      invalidates: [settingsKeys.team],
    },
  })

export const cancelTeamInvite = () =>
  mutationOptions({
    mutationFn: (id: string) =>
      request<void>(`/api/team/invites/${id}`, { method: 'DELETE' }),
    meta: {
      successMessage: settingsMessages[getLocale()].teamUi.inviteCancelled,
      invalidates: [settingsKeys.team],
    },
  })

export const rolesMatrixQuery = () =>
  queryOptions({
    queryKey: settingsKeys.roles,
    queryFn: ({ signal }) => request<RolesMatrixData>('/api/roles', { signal }),
  })

export const updateRolePermissions = () =>
  mutationOptions({
    mutationFn: ({
      role,
      permissions,
    }: {
      role: DemoRole
      permissions: Permission[]
    }) =>
      request<RolePermissionRecord>(`/api/roles/${role}`, {
        method: 'PUT',
        json: { permissions },
      }),
    meta: {
      successMessage: settingsMessages[getLocale()].rolesUi.updated,
      invalidates: [settingsKeys.roles],
    },
  })
