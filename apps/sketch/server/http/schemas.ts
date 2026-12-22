import type { SelectionRef, SendBody, TrayItem } from '../../shared/protocol.ts'

import { z } from 'zod'

export const SNAP_ID_PATTERN = /^[0-9a-f-]{36}$/

type ContractShape<T> = { [K in keyof T]-?: z.ZodType<T[K]> }

const position = z.number().int().positive()

const selectionRefObjectSchema = z.object({
  id: z.string().min(1).max(100),
  file: z.string().max(300),
  line: z.number().int().nonnegative(),
  col: z.number().int().nonnegative(),
  component: z.string().max(200),
  tag: z.string().max(100),
  label: z.string().max(120),
  display: z.string().max(20).optional(),
  text: z.string().max(200).optional(),
  hint: z.string().max(200).optional(),
  key: z.string().max(100).optional(),
  occurrence: position.optional(),
  path: z.array(z.number().int().min(0).max(500)).max(32).optional(),
  // 0: picked before the first turn ended, when no snapshot exists yet.
  snapshotTurn: z.number().int().nonnegative(),
} satisfies ContractShape<SelectionRef>)

export const selectionRefSchema: z.ZodType<SelectionRef> =
  selectionRefObjectSchema.refine(
    (s) =>
      s.file === '' ? s.line === 0 && s.col === 0 : s.line > 0 && s.col > 0,
    {
      message: "file '' needs line 0; a file needs a positive line and col",
    },
  )

export const snapBodySchema = z.object({
  route: z
    .string()
    .max(500)
    .refine((r) => r.startsWith('/') && !r.startsWith('//')),
  width: z.number().int().min(360).max(1920),
  refId: z.string().max(128).optional(),
  ref: selectionRefObjectSchema.pick({
    file: true,
    line: true,
    col: true,
    component: true,
    label: true,
    text: true,
    key: true,
    occurrence: true,
    path: true,
  }),
})

export const trayItemSchema: z.ZodType<TrayItem> = z.object({
  n: position,
  note: z.string().max(2000),
  shot: z
    .object({
      snap: z.string().regex(SNAP_ID_PATTERN),
      attachment: z.string().max(128).optional(),
      w: z.number().int().nonnegative(),
      h: z.number().int().nonnegative(),
    } satisfies ContractShape<NonNullable<TrayItem['shot']>>)
    .optional(),
  selection: z.array(selectionRefSchema).min(1).max(20),
} satisfies ContractShape<TrayItem>)

export const sendBodySchema: z.ZodType<SendBody> = z
  .object({
    text: z.string().max(32768),
    items: z.array(trayItemSchema).max(20).optional(),
    attachments: z.array(z.string().min(1)).max(20).optional(),
  } satisfies ContractShape<SendBody>)
  .refine((b) => b.text.trim() || b.items?.length || b.attachments?.length, {
    message: 'empty message',
  })
