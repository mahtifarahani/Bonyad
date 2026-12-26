import * as z from 'zod'

import type { Locale } from '@/modules/Panel/i18n'

import { getAuthMessages } from './messages'

export const loginSearch = z.object({
  redirect: z.string().optional().catch(undefined),
})

export type LoginSearch = z.infer<typeof loginSearch>

export function createCredentialsSchema(locale: Locale) {
  const t = getAuthMessages(locale).validation
  return z.object({
    email: z.string().trim().pipe(z.email(t.invalidEmail)),
    password: z.string().min(4, t.passwordMin),
  })
}

export function createOtpSchema(locale: Locale) {
  const t = getAuthMessages(locale).validation
  return z.object({
    code: z.string().regex(/^\d{6}$/, t.otpLength),
  })
}
