import { http, HttpResponse } from 'msw'

import { storeSettings, type StoreSettings } from '../db'

type SettingsPatch = Partial<
  Omit<StoreSettings, 'notifications' | 'security'>
> & {
  notifications?: Partial<StoreSettings['notifications']>
  security?: Partial<Omit<StoreSettings['security'], 'apiKey'>>
}

const get = http.get('/api/settings', () => HttpResponse.json(storeSettings))

const update = http.put('/api/settings', async ({ request }) => {
  const {
    storeNameFa,
    storeNameEn,
    supportEmail,
    currency,
    taxRate,
    logoName,
    notifications,
    security,
  } = (await request.json()) as SettingsPatch

  storeSettings.storeNameFa = storeNameFa ?? storeSettings.storeNameFa
  storeSettings.storeNameEn = storeNameEn ?? storeSettings.storeNameEn
  storeSettings.supportEmail = supportEmail ?? storeSettings.supportEmail
  storeSettings.currency = currency ?? storeSettings.currency
  storeSettings.taxRate = taxRate ?? storeSettings.taxRate
  storeSettings.logoName = logoName ?? storeSettings.logoName
  Object.assign(storeSettings.notifications, notifications)
  storeSettings.security.twoFactorRequired =
    security?.twoFactorRequired ?? storeSettings.security.twoFactorRequired
  storeSettings.security.sessionTimeoutMinutes =
    security?.sessionTimeoutMinutes ??
    storeSettings.security.sessionTimeoutMinutes
  return HttpResponse.json(storeSettings)
})

export const settingsHandlers = [get, update]
