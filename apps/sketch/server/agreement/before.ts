import { existsSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { join } from 'node:path'

import { snapshotTurn } from '../demo-files.ts'
import { assertSessionId, DEMOS_DIR, snapshotDir } from '../paths.ts'

export function beforeDemoDir(id: string): string {
  return join(DEMOS_DIR, `${assertSessionId(id)}.before`)
}

export function beforeTurn(
  head: number,
  exists: (n: number) => boolean,
): number | null {
  for (let turn = head - 1; turn >= 1; turn--) {
    if (exists(turn)) return turn
  }
  return null
}

// A hide (turn start) that lands while a copy is running wins once the copy ends.
const hides = new Map<string, number>()

const chains = new Map<string, Promise<unknown>>()

function enqueue<T>(id: string, step: () => Promise<T>): Promise<T> {
  const result = (chains.get(id) ?? Promise.resolve())
    .catch(() => {})
    .then(step)
  const tail = result.finally(() => {
    if (chains.get(id) === tail) chains.delete(id)
  })
  chains.set(id, tail)
  return tail
}

export async function showBefore(
  id: string,
  head: () => number,
  turn?: number,
): Promise<{ turn: number } | null> {
  const dest = beforeDemoDir(id)
  const hidden = hides.get(id) ?? 0
  return enqueue(id, async () => {
    const selected =
      turn ?? beforeTurn(head(), (n) => existsSync(snapshotDir(id, n)))
    if (selected === null) return null
    await snapshotTurn(snapshotDir(id, selected), dest)
    if ((hides.get(id) ?? 0) === hidden) return { turn: selected }
    await rm(dest, { recursive: true, force: true })
    return null
  })
}

export async function hideBefore(id: string): Promise<void> {
  hides.set(id, (hides.get(id) ?? 0) + 1)
  return enqueue(id, () =>
    rm(beforeDemoDir(id), { recursive: true, force: true }),
  )
}
