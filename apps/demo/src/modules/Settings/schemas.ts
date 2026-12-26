import * as z from 'zod'

import type { Locale } from '@/modules/Panel/i18n'

import { settingsMessages } from './messages'

export function createGeneralSettingsSchema(locale: Locale) {
  const t = settingsMessages[locale]
  return z.object({
    storeNameFa: z.string().trim().min(1, t.required),
    storeNameEn: z.string().trim().min(1, t.required),
    supportEmail: z.string().trim().pipe(z.email(t.invalidEmail)),
    currency: z.enum(['toman', 'rial', 'usd']),
    taxRate: z.number().min(0).max(25),
    brandColor: z.string().regex(/^#[\da-f]{6}$/i, t.brandColorInvalid),
    files: z
      .array(
        z.file().refine((file) => file.type.startsWith('image/'), t.imageOnly),
      )
      .max(1),
  })
}

export function createNotificationSettingsSchema(locale: Locale) {
  const t = settingsMessages[locale]
  return z
    .object({
      newOrder: z.boolean(),
      lowStock: z.boolean(),
      dailyDigest: z.boolean(),
      errorWebhook: z.boolean(),
      digestFrequency: z.enum(['realtime', 'daily', 'weekly']),
      quietHours: z.boolean(),
      quietFrom: z.string(),
      quietTo: z.string(),
    })
    .superRefine(({ quietHours, quietFrom, quietTo }, ctx) => {
      if (!quietHours) return
      const issue = (path: string, message: string) =>
        ctx.addIssue({ code: 'custom', path: [path], message })
      if (!quietFrom) issue('quietFrom', t.timeRequired)
      if (!quietTo) issue('quietTo', t.timeRequired)
      // The end can be before the start: that is the next morning.
      else if (quietTo === quietFrom) issue('quietTo', t.quietSame)
    })
}

export const sessionTimeouts = ['15', '30', '60', '120'] as const

export function createSecuritySettingsSchema(locale: Locale) {
  const t = settingsMessages[locale]
  return z
    .object({
      password: z.union([z.literal(''), z.string().min(8)], {
        error: t.minPassword,
      }),
      confirmPassword: z.string(),
      twoFactorRequired: z.boolean(),
      sessionTimeoutMinutes: z.enum(sessionTimeouts),
    })
    .refine(({ password, confirmPassword }) => password === confirmPassword, {
      path: ['confirmPassword'],
      message: t.passwordMismatch,
    })
}

export function createInviteSchema(locale: Locale) {
  const t = settingsMessages[locale]
  return z.object({
    email: z.string().trim().pipe(z.email(t.invalidEmail)),
    role: z.enum(['admin', 'manager', 'viewer']),
    note: z.string().max(200),
  })
}

export type InviteFormValues = z.input<ReturnType<typeof createInviteSchema>>

export const emptyInviteForm: InviteFormValues = {
  email: '',
  role: 'manager',
  note: '',
}
