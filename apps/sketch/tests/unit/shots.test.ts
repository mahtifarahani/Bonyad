import type { AnyFn } from '../mock-types.ts'
import { access } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname } from 'node:path'

import { afterEach, expect, test, vi } from 'vitest'

const harness = vi.hoisted(() => ({
  launchBrowser: vi.fn<AnyFn>(),
  startSketch: vi.fn<AnyFn>(),
  settle: vi.fn<AnyFn>(),
}))
vi.mock('../e2e/server.ts', () => harness)
const argv = process.argv
afterEach(() => {
  process.argv = argv
  vi.unstubAllEnvs()
  vi.resetModules()
  vi.resetAllMocks()
})

test.each(['server', 'launch', 'close'])(
  'shots removes its boot root after a %s failure',
  async (failure) => {
    vi.stubEnv('SKETCH_STATE_DIR', '')
    vi.stubEnv('SKETCH_DEMOS_DIR', '')
    process.argv = [
      'node',
      'shots.ts',
      '--boot',
      '--name',
      'test',
      '--out',
      tmpdir(),
    ]
    let root = ''
    const stop = vi.fn<AnyFn>().mockResolvedValue(undefined)
    harness.startSketch.mockImplementation(async () => {
      root = dirname(process.env.SKETCH_STATE_DIR!)
      if (failure === 'server') throw new Error('server failed')
      return { origin: 'http://127.0.0.1', stop }
    })
    const close = vi.fn<AnyFn>().mockRejectedValue(new Error('close failed'))
    harness.launchBrowser.mockImplementation(async () => {
      if (failure === 'launch') throw new Error('launch failed')
      return {
        newPage: vi.fn<AnyFn>().mockRejectedValue(new Error('page failed')),
        close,
      }
    })
    await expect(import('../../scripts/shots.ts')).rejects.toThrow(
      `${failure} failed`,
    )
    expect(root).toContain('sketch-shots-')
    await expect(access(root)).rejects.toMatchObject({ code: 'ENOENT' })
    expect(stop).toHaveBeenCalledTimes(failure === 'server' ? 0 : 1)
    expect(close).toHaveBeenCalledTimes(failure === 'close' ? 1 : 0)
  },
)
