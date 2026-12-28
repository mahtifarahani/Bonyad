import * as z from 'zod'

import type { Locale } from '@/modules/Panel/i18n'

import { RETURN_REASONS } from '../../constants'
import { getReturnsMessages } from '../../messages'

// --- New return: one schema for the whole form, and the fields each step asks for ---

export function createReturnFormSchema(locale: Locale) {
  const t = getReturnsMessages(locale).form
  return z.object({
    orderId: z.string({ error: t.orderRequired }).min(1, t.orderRequired),
    productId: z.string({ error: t.productRequired }).min(1, t.productRequired),
    qty: z.number({ error: t.qtyRequired }).int().positive(t.qtyRequired),
    reasonCategory: z.enum(RETURN_REASONS, { error: t.categoryRequired }),
    reason: z.string().trim().min(1, t.reasonRequired),
  })
}

type ReturnFormSchema = ReturnType<typeof createReturnFormSchema>
export type ReturnInput = z.output<ReturnFormSchema>

/** Form state: a number and an enum have no empty value of their own, so they may be `undefined`. */
export type ReturnFormValues = Omit<
  z.input<ReturnFormSchema>,
  'qty' | 'reasonCategory'
> & {
  qty: number | undefined
  reasonCategory: ReturnInput['reasonCategory'] | undefined
}

export const emptyReturnForm: ReturnFormValues = {
  orderId: '',
  productId: '',
  qty: 1,
  reasonCategory: undefined,
  reason: '',
}

export const RETURN_STEPS = ['order', 'item', 'reason'] as const
export type ReturnStep = (typeof RETURN_STEPS)[number]

/** The fields of each step: «next» checks only these. */
export const RETURN_STEP_FIELDS: Record<
  ReturnStep,
  (keyof ReturnFormValues)[]
> = {
  order: ['orderId'],
  item: ['productId', 'qty'],
  reason: ['reasonCategory', 'reason'],
}
