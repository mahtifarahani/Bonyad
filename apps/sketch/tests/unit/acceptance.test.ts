import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, test, vi } from 'vitest'

test('fake acceptance reads demo and snapshot artifacts from the configured roots', async () => {
  const root = await mkdtemp(join(tmpdir(), 'sketch-acceptance-'))
  const demo = join(root, 'custom-demos/acceptance')
  const snapshot = join(root, 'custom-state/snapshots/acceptance/1')
  const exitCode = process.exitCode
  try {
    await mkdir(demo, { recursive: true })
    await mkdir(snapshot, { recursive: true })
    await writeFile(join(demo, 'example.tsx'), 'first')
    await writeFile(join(snapshot, 'example.tsx'), 'first')
    vi.stubEnv('SKETCH_DEMOS_DIR', join(root, 'custom-demos'))
    vi.stubEnv('SKETCH_STATE_DIR', join(root, 'custom-state'))
    vi.stubEnv('SKETCH_URL', 'http://127.0.0.1')
    vi.stubEnv('ACCEPTANCE_PROMPTS', 'fake')
    vi.resetModules()
    let turn = 0
    const summary = [
      '# sketch summary',
      '## Request',
      '## Messages',
      '## Agent summary\n\nالف\n\n## Files',
      '## Mock endpoints',
      '## Screenshot',
    ].join('\n')
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string, options?: RequestInit) => {
        const path = new URL(input).pathname
        if (path.endsWith('/messages')) {
          turn++
          if (turn === 2) await writeFile(join(demo, 'example.tsx'), 'changed')
          return Response.json({ turn })
        }
        if (path.endsWith('/events')) {
          const events = [
            { type: 'text', seq: turn * 2 - 1, turn, delta: 'الف' },
            { type: 'turn_end', seq: turn * 2, turn, stopReason: 'end_turn' },
          ]
          return new Response(
            events
              .map((event) => `data: ${JSON.stringify(event)}\n\n`)
              .join(''),
          )
        }
        if (path.endsWith('/check')) return Response.json({ ok: true })
        if (path.endsWith('/restore')) {
          await writeFile(join(demo, 'example.tsx'), 'first')
          return Response.json({})
        }
        if (path.endsWith('/approve')) {
          await writeFile(join(demo, 'summary.md'), summary)
          return Response.json({})
        }
        if (path === '/api/metrics/acceptance')
          return Response.json({
            model: 'fake',
            turns: [{}, {}],
            timeToFirstPreviewMs: 1,
          })
        if (path === '/api/sessions')
          return Response.json(
            options?.method === 'POST'
              ? { id: 'acceptance', model: 'fake' }
              : [{ id: 'acceptance', running: false }],
          )
        throw new Error(`Unexpected acceptance request: ${path}`)
      }),
    )
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    await import('../../scripts/acceptance.ts')
    const report = JSON.parse(log.mock.calls[0]![0])
    expect(report.steps.map((step: { pass: boolean }) => step.pass)).toEqual([
      true,
      true,
      true,
      true,
      true,
    ])
    expect(report.metrics).toEqual({
      model: 'fake',
      turns: 2,
      timeToFirstPreviewMs: 1,
    })
    expect(process.exitCode).toBe(exitCode)
  } finally {
    process.exitCode = exitCode
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.resetModules()
    await rm(root, { recursive: true, force: true })
  }
})
