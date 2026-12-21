import type { ChatEvent, VersionInfo } from '../../shared/protocol.ts'
import type { ChatMeta } from './store.ts'

import { existsSync, statSync } from 'node:fs'

import { plainTitle } from '../../shared/plain-title.ts'
import { snapshotDir } from '../paths.ts'

export function listVersions(
  id: string,
  meta: ChatMeta,
  events: ChatEvent[],
): VersionInfo[] {
  const versions = new Map<number, VersionInfo>()
  for (const event of events) {
    if (event.type !== 'turn_end' && event.type !== 'manual_edit') continue
    const { turn } = event
    if (versions.has(turn)) continue
    const dir = snapshotDir(id, turn)
    if (!existsSync(dir)) continue
    const user = events.find(
      (e) => e.type === 'user' && e.turn === turn && !e.steered,
    )
    const message = user?.type === 'user' ? user : undefined
    const manual = event.type === 'manual_edit'
    versions.set(turn, {
      turn,
      at: event.at ?? statSync(dir).mtimeMs,
      kind: manual ? 'manual_edit' : 'turn',
      text: manual
        ? Array.from(event.newText).slice(0, 80).join('')
        : plainTitle(message?.text ?? ''),
      items: manual ? 0 : (message?.items?.length ?? 0),
      auto: !manual && !!message?.auto,
      previewOk: event.type === 'turn_end' ? (event.previewOk ?? null) : null,
      current: turn === (meta.restoredTurn ?? meta.turns),
    })
  }
  return [...versions.values()].sort((a, b) => b.turn - a.turn)
}
