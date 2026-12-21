import type { SendBody, TrayItem } from '../../shared/protocol.ts'
import type { ChatStore } from './store.ts'

import { join } from 'node:path'

import { agreementPrompt } from './agreement.ts'
import { inputsPrompt } from './inputs.ts'

export interface PromptContext {
  id: string
  turn: number
  body: SendBody
  note: string | null
  auto: boolean
  store: ChatStore
}

export function composePrompt(c: PromptContext): string {
  return [
    c.note && `[note] ${c.note}`,
    agreementPrompt(c),
    inputsPrompt(c),
    c.body.text,
  ]
    .filter(Boolean)
    .join('\n\n')
}

export function itemEditBudget(
  demo: string,
  items: TrayItem[] = [],
): Record<string, number> {
  const budget: Record<string, number> = {}
  for (const item of items)
    for (const file of new Set(
      item.selection.map((s) => s.file).filter(Boolean),
    )) {
      const path = join(demo, file)
      budget[path] = (budget[path] ?? 0) + 1
    }
  return budget
}
