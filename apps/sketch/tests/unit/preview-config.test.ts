import { expect, test } from 'vitest'

import { previewConfig } from '../../preview/vite.config.ts'

test("preview servers on separate ports cannot overwrite each other's optimized chunks", () => {
  const first = previewConfig({ port: 6036 })
  const second = previewConfig({ port: 6037 })
  expect(first.cacheDir).not.toBe(second.cacheDir)
  expect(previewConfig({ port: 6036 }).cacheDir).toBe(first.cacheDir)
})
