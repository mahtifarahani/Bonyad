import { mutationOptions, queryOptions } from '@tanstack/react-query'

import { request } from '@/modules/API/client'
import { getLocale } from '@/modules/Panel/i18n'

import { settingsMessages } from './messages'
import type { StoreSettings } from './types'

type SettingsInput = Partial<Omit<StoreSettings, 'security'>> & {
  security?: Omit<StoreSettings['security'], 'apiKey'>
}

export const settingsKeys = { all: ['settings'] as const }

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
