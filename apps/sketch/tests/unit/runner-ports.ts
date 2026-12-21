import type { AnyFn } from '../mock-types.ts'
import type { PreviewReport } from '../../shared/protocol.ts'

import { vi } from 'vitest'

export const greenReport: PreviewReport = {
  ok: true,
  empty: false,
  timedOut: false,
  buildErrors: [],
  runtimeErrors: [],
  consoleErrors: [],
}

export function fakeFiles() {
  return {
    snapshotTurn: vi.fn<AnyFn>().mockResolvedValue(undefined),
    restoreSnapshot: vi.fn<AnyFn>().mockResolvedValue(undefined),
    listDemoFiles: vi.fn<AnyFn>().mockResolvedValue([]),
  }
}

export function fakePreview(green = false) {
  return {
    checkPreview: green
      ? vi.fn<AnyFn>().mockResolvedValue(greenReport)
      : vi.fn<AnyFn>(),
    sweepPreview: vi.fn<AnyFn>(),
    capturePreview: vi.fn<AnyFn>(),
    screenshotPreview: vi.fn<AnyFn>(),
  }
}

export const fakeLint = () => vi.fn<AnyFn>().mockResolvedValue([])
