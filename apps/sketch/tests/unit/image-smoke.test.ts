import type { AnyFn } from '../mock-types.ts'
import { access } from 'node:fs/promises'

import { query, tool } from '@anthropic-ai/claude-agent-sdk'
import { afterEach, expect, test, vi } from 'vitest'

import { queryOptions } from '../../server/agent/sdk.ts'

vi.mock('@anthropic-ai/claude-agent-sdk', () => ({
  createSdkMcpServer: vi.fn<AnyFn>(),
  tool: vi.fn<AnyFn>(),
  query: vi.fn<AnyFn>(),
}))
vi.mock('../../server/env.ts', () => ({ readEnv: () => ({ model: 'fake' }) }))
vi.mock('../../server/agent/sdk.ts', () => ({ queryOptions: vi.fn<AnyFn>() }))
const exitCode = process.exitCode
afterEach(() => {
  process.exitCode = exitCode
  vi.resetModules()
  vi.restoreAllMocks()
})

test.each([
  { invoke: true, reply: 'red', fail: false, passes: 3 },
  { invoke: true, reply: '  RED\n', fail: false, passes: 3 },
  { invoke: false, reply: 'red', fail: false, passes: 0 },
  { invoke: true, reply: 'blue', fail: false, passes: 0 },
  { invoke: true, reply: 'not red', fail: false, passes: 0 },
  { invoke: true, reply: 'red square', fail: false, passes: 0 },
  { invoke: true, reply: 'red', fail: true, passes: 0 },
])(
  'image smoke requires delivery and an exact answer: %j',
  async ({ invoke, reply, fail, passes }) => {
    const roots: string[] = []
    let imageCallback: () => Promise<unknown>
    const images: unknown[] = []
    vi.mocked(tool).mockImplementation(((
      _name: string,
      _description: string,
      _schema: unknown,
      callback: () => Promise<unknown>,
    ) => {
      imageCallback = callback
      return {}
    }) as unknown as typeof tool)
    vi.mocked(queryOptions).mockImplementation((options) => {
      roots.push(options.demoDir)
      return {}
    })
    vi.mocked(query).mockImplementation(async function* () {
      if (fail) throw new Error('fake query failure')
      if (invoke) images.push(await imageCallback())
      yield { type: 'result', subtype: 'success', result: reply }
    } as unknown as typeof query)
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await import('../../scripts/image-smoke.ts')
    expect(roots).toHaveLength(3)
    for (const root of roots)
      await expect(access(root)).rejects.toMatchObject({ code: 'ENOENT' })
    // Every query that asked for the image got a PNG back.
    for (const image of images)
      expect(image).toEqual({
        content: [
          { type: 'image', mimeType: 'image/png', data: expect.any(String) },
        ],
      })
    expect(images).toHaveLength(invoke && !fail ? 3 : 0)
    expect(log).toHaveBeenCalledWith(`image-smoke: ${passes}/3`)
    expect(process.exitCode).toBe(passes >= 2 ? 0 : 1)
  },
)
