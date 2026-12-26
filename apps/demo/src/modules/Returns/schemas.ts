import * as z from 'zod'

import type { Locale } from '@/modules/Panel/i18n'

import { getReturnsMessages } from './messages'

export const returnsSearch = z.object({
  tab: z.enum(['queue', 'done']).optional().catch(undefined),
  id: z.string().optional().catch(undefined),
})

export type ReturnsSearch = z.infer<typeof returnsSearch>

export function createApproveReturnSchema(
  locale: Locale,
  maxAmount: number,
  formattedMax: string,
) {
  const t = getReturnsMessages(locale).approveDialog
  return z.object({
    mode: z.enum(['full', 'partial']),
    refundAmount: z
      .number({ error: t.invalidAmount })
      .positive(t.invalidAmount)
      .max(maxAmount, t.amountTooHigh(formattedMax)),
    note: z.string().max(300),
  })
}

export function createRejectReturnSchema(locale: Locale) {
  const t = getReturnsMessages(locale).rejectDialog
  return z.object({
    reason: z.string().trim().min(5, t.reasonRequired),
  })
}
