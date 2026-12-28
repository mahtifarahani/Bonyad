import { delay, http, HttpResponse } from 'msw'

import {
  daysAgo,
  isEnglishRequest,
  storeSettings,
  type StoreSettings,
} from '../db'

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

const sessions: ActiveSession[] = [
  {
    id: 'sess-1',
    deviceFa: 'مک‌بوک پرو — macOS',
    deviceEn: 'MacBook Pro — macOS',
    browser: 'Chrome 134',
    locationFa: 'تهران، ایران',
    locationEn: 'Tehran, Iran',
    ip: '185.110.188.42',
    lastActiveAt: new Date(Date.now() - 2 * 60_000).toISOString(),
    current: true,
  },
  {
    id: 'sess-2',
    deviceFa: 'آیفون ۱۵ — iOS',
    deviceEn: 'iPhone 15 — iOS',
    browser: 'Safari 18',
    locationFa: 'تهران، ایران',
    locationEn: 'Tehran, Iran',
    ip: '5.120.44.19',
    lastActiveAt: new Date(Date.now() - 3 * 3_600_000).toISOString(),
    current: false,
  },
  {
    id: 'sess-3',
    deviceFa: 'ویندوز ۱۱ — دسکتاپ انبار',
    deviceEn: 'Windows 11 — Warehouse PC',
    browser: 'Firefox 136',
    locationFa: 'اصفهان، ایران',
    locationEn: 'Isfahan, Iran',
    ip: '91.98.172.104',
    lastActiveAt: `${daysAgo(2)}T11:20:00.000Z`,
    current: false,
  },
]

type SettingsPatch = Partial<
  Omit<StoreSettings, 'notifications' | 'security'>
> & {
  notifications?: Partial<StoreSettings['notifications']>
  security?: Partial<Omit<StoreSettings['security'], 'apiKey'>>
}

const get = http.get('/api/settings', async () => {
  await delay(150)
  return HttpResponse.json(storeSettings)
})

const update = http.put('/api/settings', async ({ request }) => {
  await delay(180)
  const {
    storeNameFa,
    storeNameEn,
    supportEmail,
    currency,
    taxRate,
    logoName,
    brandColor,
    notifications,
    security,
  } = (await request.json()) as SettingsPatch

  storeSettings.storeNameFa = storeNameFa ?? storeSettings.storeNameFa
  storeSettings.storeNameEn = storeNameEn ?? storeSettings.storeNameEn
  storeSettings.supportEmail = supportEmail ?? storeSettings.supportEmail
  storeSettings.currency = currency ?? storeSettings.currency
  storeSettings.taxRate = taxRate ?? storeSettings.taxRate
  storeSettings.logoName = logoName ?? storeSettings.logoName
  storeSettings.brandColor = brandColor ?? storeSettings.brandColor
  Object.assign(storeSettings.notifications, notifications)
  storeSettings.security.twoFactorRequired =
    security?.twoFactorRequired ?? storeSettings.security.twoFactorRequired
  storeSettings.security.sessionTimeoutMinutes =
    security?.sessionTimeoutMinutes ??
    storeSettings.security.sessionTimeoutMinutes
  return HttpResponse.json(storeSettings)
})

const listSessions = http.get('/api/settings/sessions', async () => {
  await delay(150)
  return HttpResponse.json(sessions)
})

const revokeSession = http.delete(
  '/api/settings/sessions/:id',
  async ({ params, request }) => {
    await delay(180)
    const index = sessions.findIndex((s) => s.id === params.id)
    if (index === -1) {
      return HttpResponse.json(
        {
          message: isEnglishRequest(request)
            ? 'Session not found.'
            : 'نشست پیدا نشد.',
        },
        { status: 404 },
      )
    }
    if (sessions[index].current) {
      return HttpResponse.json(
        {
          message: isEnglishRequest(request)
            ? 'The current session cannot be revoked here.'
            : 'نشست فعلی را نمی‌توان از اینجا لغو کرد.',
        },
        { status: 409 },
      )
    }
    sessions.splice(index, 1)
    return new HttpResponse(null, { status: 204 })
  },
)

export const settingsHandlers = [get, update, listSessions, revokeSession]
