import assert from 'node:assert/strict'
import { mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'

export default async function setup() {
  const root = process.env.SKETCH_E2E_ROOT!
  assert.equal(
    process.env.SKETCH_STATE_DIR,
    join(process.env.SKETCH_DEMOS_DIR!, '..', '.sketch'),
  )
  await mkdir(process.env.SKETCH_STATE_DIR!, { recursive: true })
  await mkdir(process.env.SKETCH_DEMOS_DIR!, { recursive: true })
  return () => rm(root, { recursive: true, force: true })
}
