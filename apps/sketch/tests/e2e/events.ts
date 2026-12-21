import type { ChatEvent } from '../../shared/protocol.ts'

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { expect, vi } from 'vitest'

import { chatDir } from '../../server/paths.ts'

export async function readEvents(id: string): Promise<ChatEvent[]> {
  const text = await readFile(join(chatDir(id), 'events.ndjson'), 'utf8')
  return text
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line))
}

export async function waitForTurnEnd(id: string, turn: number) {
  await vi.waitFor(
    async () =>
      expect(
        (await readEvents(id)).some(
          (event) => event.type === 'turn_end' && event.turn === turn,
        ),
      ).toBe(true),
    { timeout: 120000 },
  )
}
