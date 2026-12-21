import { readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'

import { CLAUDE_DIR, DEMOS_DIR, STATE_DIR } from '../../server/paths.ts'

export async function chatIds(): Promise<string[]> {
  return readdir(join(STATE_DIR, 'chats')).catch((error) => {
    if (error.code === 'ENOENT') return []
    throw error
  })
}
export async function cleanupSession(id: string) {
  for (const project of await readdir(join(CLAUDE_DIR, 'projects')).catch(
    (error) => {
      if (error.code === 'ENOENT') return []
      throw error
    },
  ))
    await rm(join(CLAUDE_DIR, 'projects', project, `${id}.jsonl`), {
      force: true,
    })
  for (const path of [
    join(DEMOS_DIR, id),
    join(DEMOS_DIR, `${id}.before`),
    join(STATE_DIR, 'chats', id),
    join(STATE_DIR, 'snapshots', id),
    join(STATE_DIR, 'metrics', `${id}.json`),
  ])
    await rm(path, { recursive: true, force: true })
}
