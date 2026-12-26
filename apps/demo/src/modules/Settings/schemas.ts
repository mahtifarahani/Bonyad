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
    files: z
      .array(
        z.file().refine((file) => file.type.startsWith('image/'), t.imageOnly),
      )
      .max(1),
  })
}

export const notificationSettingsSchema = z.object({
  newOrder: z.boolean(),
  lowStock: z.boolean(),
  dailyDigest: z.boolean(),
  errorWebhook: z.boolean(),
  digestFrequency: z.enum(['realtime', 'daily', 'weekly']),
})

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
