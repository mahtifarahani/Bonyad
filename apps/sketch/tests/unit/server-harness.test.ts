import type { AnyFn } from '../mock-types.ts'
import type { ChildProcess } from 'node:child_process'

import { execFileSync, spawn } from 'node:child_process'
import { EventEmitter } from 'node:events'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { startFakeModel } from '../../scripts/fake-model.ts'
import { chatIds } from '../e2e/cleanup.ts'
import { startSketch } from '../e2e/server.ts'

vi.mock('node:child_process', () => ({
  execFileSync: vi.fn<AnyFn>(),
  spawn: vi.fn<AnyFn>(),
}))
vi.mock('../../scripts/fake-model.ts', () => ({
  startFakeModel: vi.fn<AnyFn>(),
}))
vi.mock('../e2e/cleanup.ts', () => ({
  chatIds: vi.fn<AnyFn>(),
  cleanupSession: vi.fn<AnyFn>(),
}))

const close = vi.fn<AnyFn>()
class Child extends EventEmitter {
  stdout = new EventEmitter()
  stderr = new EventEmitter()
  exitCode = null
  signalCode: string | null = null
  kill(signal: string) {
    this.signalCode = signal
    queueMicrotask(() => this.emit('exit', null, signal))
    return true
  }
}
beforeEach(() => {
  vi.mocked(execFileSync).mockImplementation(() => {
    throw Object.assign(new Error('no listener'), { status: 1 })
  })
  vi.mocked(spawn).mockReturnValue(new Child() as unknown as ChildProcess)
  vi.mocked(chatIds).mockResolvedValue([])
  close.mockResolvedValue(undefined)
  vi.mocked(startFakeModel).mockResolvedValue({
    url: 'http://127.0.0.1/fake',
    requests: [],
    stepRequests: [],
    close,
  })
  vi.stubGlobal('fetch', vi.fn<AnyFn>().mockResolvedValue({ ok: true }))
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.clearAllMocks()
})

test.each([
  ['6031', '6040', '6041', 6050],
  ['7120', '7129', '7130', 7139],
])(
  'harness translates each port once at base %s, including under Vitest',
  async (base, port, preview, fake) => {
    vi.stubEnv('SKETCH_E2E_PORT_BASE', base)
    vi.stubEnv('VITEST', 'true')
    const server = await startSketch({
      port: 6040,
      previewPort: 6041,
      fakeModelPort: 6050,
    })
    try {
      expect(startFakeModel).toHaveBeenCalledExactlyOnceWith(fake)
      expect(spawn).toHaveBeenCalledWith(
        process.execPath,
        expect.any(Array),
        expect.objectContaining({
          env: expect.objectContaining({
            SKETCH_PORT: port,
            SKETCH_PREVIEW_PORT: preview,
          }),
        }),
      )
      expect(server.origin).toBe(`http://127.0.0.1:${port}`)
    } finally {
      await server.stop()
    }
    expect(close).toHaveBeenCalledOnce()
  },
)

test('a listener that never responds cannot exceed the startup deadline', async () => {
  vi.useFakeTimers()
  vi.stubEnv('SKETCH_E2E_PORT_BASE', '7120')
  vi.spyOn(AbortSignal, 'timeout').mockImplementation((delay) => {
    const controller = new AbortController()
    setTimeout(() => controller.abort(), delay)
    return controller.signal
  })
  vi.mocked(fetch).mockImplementation(
    (_url, options) =>
      new Promise((_resolve, reject) => {
        options!.signal!.addEventListener(
          'abort',
          () => reject(new Error('deadline')),
          {
            once: true,
          },
        )
      }),
  )
  const started = startSketch({
    port: 6040,
    previewPort: 6041,
    fakeModelPort: 6050,
  })
  // Handled below, once the timers have run; this only keeps the rejection from going unhandled.
  started.catch(() => {})
  await vi.runAllTimersAsync()
  await expect(started).rejects.toThrow('Sketch startup timed out')
  expect(close).toHaveBeenCalledOnce()
  expect(AbortSignal.timeout).toHaveBeenCalledExactlyOnceWith(60_000)
})
