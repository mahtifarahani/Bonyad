import type { TrayItem } from '../../shared/protocol.ts'

import { createContext } from 'react'

interface SentItems {
  chatId: string
  headTurn: number
  open(
    turn: number,
    items: TrayItem[],
    n: number,
    outcomes?: Map<number, boolean>,
  ): void
}

export const SentItemsContext = createContext<SentItems | null>(null)
