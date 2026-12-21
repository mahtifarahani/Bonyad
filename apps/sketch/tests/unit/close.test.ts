import { expect, test, vi } from 'vitest'

import { closeStep } from '../../server/close.ts'

test('bounds a stalled close and continues cleanup after rejection', async () => {
  vi.useFakeTimers()
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  try {
    const stopped = closeStep('stalled', () => new Promise(() => {}), 25)
    await vi.advanceTimersByTimeAsync(25)
    await stopped
    expect(log).toHaveBeenCalledWith(
      'sketch shutdown: stalled failed or timed out 25ms',
    )
    await closeStep('rejected', () =>
      Promise.reject(new Error('private detail')),
    )
    expect(log).toHaveBeenLastCalledWith(
      'sketch shutdown: rejected failed or timed out 0ms',
    )
  } finally {
    log.mockRestore()
    vi.useRealTimers()
  }
})
