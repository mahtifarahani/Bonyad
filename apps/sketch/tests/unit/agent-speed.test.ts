import type { SpeedRun } from '../../scripts/agent-speed.ts'
import type { ChatEvent } from '../../shared/protocol.ts'

import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, test } from 'vitest'

import { speedRun, speedTable } from '../../scripts/agent-speed.ts'

const fixture = new URL('../fixtures/agent-speed/', import.meta.url)
const events: ChatEvent[] = (
  await readFile(new URL('events.ndjson', fixture), 'utf8')
)
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line))
const transcript = (
  await readFile(new URL('transcript.jsonl', fixture), 'utf8')
).split('\n')
const measure = () => speedRun(events, transcript, '/repo/demos/fake')

// Counting content blocks as requests or using the last token sample breaks these medians.
test('requests are distinct message ids and take the max output tokens', () => {
  expect(measure()).toMatchObject({
    requestsBeforeWrite: 2,
    medianOutputTokensTurn1: 50,
    medianOutputTokensAll: 75,
  })
})

test('the first landed write ignores failed Writes and counts requests before it', () => {
  expect(measure()).toMatchObject({
    firstLandedWriteMs: 4000,
    requestsBeforeWrite: 2,
    turn1Ms: 8000,
  })
  const edited = events.map((event) =>
    event.type === 'tool_end' && event.at === 5000
      ? { ...event, name: 'Edit' }
      : event,
  )
  expect(
    speedRun(edited, transcript, '/repo/demos/fake').firstLandedWriteMs,
  ).toBe(4000)
})

test('truncated tool calls count JSON parse failures and max_tokens stops', () => {
  expect(measure()).toMatchObject({ truncatedToolCalls: 2, maxTokensStops: 1 })
})

test('greps into the repo before the first write exclude the demo folder', () => {
  expect(measure().greps).toBe(2)
})

test('preview errors per turn count bullet lines and red reports', () => {
  expect(measure()).toMatchObject({
    previewErrorsPerTurn: [4, 1],
    redReportsPerTurn: [1, 1],
    turnsPreviewNotOk: 1,
  })
})

test('an image tool result marks imageReachedModel', () => {
  expect(measure().imageReachedModel).toBe(true)
  expect(
    speedRun(
      events,
      transcript.filter((line) => !line.includes('tool_result')),
      '/repo/demos/fake',
    ).imageReachedModel,
  ).toBe(false)
})

test('missing writes and requests stay unknown, not zero', () => {
  expect(speedRun([], ['not JSON', ''], '/demo')).toEqual({
    firstLandedWriteMs: null,
    requestsBeforeWrite: null,
    medianOutputTokensTurn1: null,
    medianOutputTokensAll: null,
    truncatedToolCalls: 0,
    maxTokensStops: 0,
    greps: 0,
    previewErrorsPerTurn: [],
    redReportsPerTurn: [],
    turnsPreviewNotOk: 0,
    turn1Ms: null,
    imageReachedModel: false,
  })
  const failed = events.map((event) =>
    event.type === 'tool_end' ? { ...event, isError: true } : event,
  )
  expect(speedRun(failed, transcript, '/demo').requestsBeforeWrite).toBeNull()
})

function run(dir: string, overrides: Partial<SpeedRun> = {}): SpeedRun {
  return {
    dir,
    brief: 'voucher.json',
    model: 'fake-1',
    effort: 'low',
    ...measure(),
    ...overrides,
  }
}

test('table groups by brief, model and effort with medians and summed counts', () => {
  const table = speedTable([
    run('a'),
    run('b', { firstLandedWriteMs: 8000, medianOutputTokensTurn1: null }),
    run('c', { model: 'fake-2' }),
    run('d', { effort: 'high' }),
    run('e', { brief: null }),
  ])
  expect(table.split('\n')).toHaveLength(6)
  expect(table).toContain(
    '| voucher.json | fake-1 | low | 2 | 6000 | 2 | 50 | 75 | 4 | 2 | 4 | 8, 2 | 2, 2 | 2 | 8000 | 2 |',
  )
  expect(table).toContain('| null | fake-1 | low | 1 |')
})

test('CLI reads collected speed objects and never writes look.json', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'agent-speed-'))
  try {
    await mkdir(join(dir, 'a'))
    const { dir: _dir, brief, model, effort, ...speed } = run('a')
    await writeFile(
      join(dir, 'a', 'run.json'),
      JSON.stringify({ brief, model, effort, speed }),
    )
    const marks = '{"a":1}\n'
    await writeFile(join(dir, 'look.json'), marks)
    const output = execFileSync(
      process.execPath,
      [
        '--experimental-strip-types',
        '--no-warnings',
        'scripts/agent-speed.ts',
        dir,
      ],
      { encoding: 'utf8' },
    )
    expect(output.trim()).toBe(speedTable([run('a')]))
    expect(await readFile(join(dir, 'look.json'), 'utf8')).toBe(marks)
    await rm(join(dir, 'look.json'))
    execFileSync(process.execPath, [
      '--experimental-strip-types',
      '--no-warnings',
      'scripts/agent-speed.ts',
      dir,
    ])
    await expect(readFile(join(dir, 'look.json'))).rejects.toMatchObject({
      code: 'ENOENT',
    })
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
