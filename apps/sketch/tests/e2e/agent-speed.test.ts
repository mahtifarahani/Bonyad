import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { chatDir, CLAUDE_DIR, demoDir } from '../../server/paths.ts'
import { readEvents, waitForTurnEnd } from './events.ts'
import { startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
beforeAll(async () => {
  server = await startSketch({
    fakeModelPort: 6043,
    port: 6044,
    previewPort: 6045,
  })
})
afterAll(async () => {
  await server?.stop()
})

test('a claude family model gets max_tokens 64000 and sees its screenshot', async () => {
  const before = server.fake.stepRequests.length
  const created = await fetch(`${server.origin}/api/sessions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model: 'claude-sonnet-fake' }),
  })
  expect(created.status).toBe(201)
  const { id } = await created.json()
  const sent = await fetch(`${server.origin}/api/sessions/${id}/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'SPD_SHOT' }),
  })
  expect(sent.status).toBe(202)
  await waitForTurnEnd(id, 1)
  const requests = server.fake.stepRequests.slice(before) as {
    model: string
    max_tokens: number
    messages: unknown[]
  }[]
  expect(requests.length).toBeGreaterThanOrEqual(2)
  console.log('Captured claude family max_tokens:', requests[0]!.max_tokens)
  for (const request of requests) {
    expect(request.model).toBe('claude-sonnet-fake')
    expect(request.max_tokens).toBe(64000)
  }
  expect(requests[1]!.messages).toContainEqual(
    expect.objectContaining({
      role: 'user',
      content: expect.arrayContaining([
        expect.objectContaining({
          type: 'tool_result',
          content: expect.arrayContaining([
            expect.objectContaining({
              type: 'image',
              source: expect.objectContaining({
                type: 'base64',
                media_type: 'image/png',
              }),
            }),
          ]),
        }),
      ]),
    }),
  )
  expect(await readEvents(id)).toContainEqual(
    expect.objectContaining({
      type: 'tool_end',
      name: 'screenshot',
      isError: false,
    }),
  )
  const catalog = await fetch(`${server.origin}/api/models`).then((response) =>
    response.json(),
  )
  expect(catalog.models).toContainEqual(
    expect.objectContaining({
      id: 'claude-sonnet-fake',
      vision: true,
      maxOutputTokens: 64000,
      contextWindow: 128000,
    }),
  )
})

test('a created file at its Edit budget is rewritten and the turn ends green', async () => {
  const created = await fetch(`${server.origin}/api/sessions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model: 'claude-sonnet-fake' }),
  })
  expect(created.status).toBe(201)
  const { id } = await created.json()
  const sent = await fetch(`${server.origin}/api/sessions/${id}/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'SPD_BUDGET' }),
  })
  expect(sent.status).toBe(202)
  await waitForTurnEnd(id, 1)
  const events = await readEvents(id)
  expect(
    events.filter(
      (e) => e.type === 'tool_end' && e.name === 'Edit' && !e.isError,
    ),
  ).toHaveLength(3)
  const denial =
    'Edit budget reached for files/Overview.tsx. You created this file: rewrite it whole with one Write now. Do not leave the turn with a broken preview.'
  expect(events).toContainEqual(
    expect.objectContaining({
      type: 'tool_end',
      name: 'Edit',
      isError: true,
      content: expect.stringContaining(denial),
    }),
  )
  expect(
    events.filter(
      (e) => e.type === 'tool_end' && e.name === 'Write' && !e.isError,
    ),
  ).toHaveLength(3)
  expect(events).toContainEqual(
    expect.objectContaining({ type: 'turn_end', turn: 1, previewOk: true }),
  )
  const meta = JSON.parse(
    await readFile(join(chatDir(id), 'meta.json'), 'utf8'),
  )
  const projects = join(CLAUDE_DIR, 'projects')
  const transcript = (await readdir(projects, { recursive: true })).find(
    (file) => file.endsWith(`/${meta.sdkSessionId}.jsonl`),
  )
  expect(transcript).toBeDefined()
  expect(await readFile(join(projects, transcript!), 'utf8')).toContain(denial)
  const source = await readFile(join(demoDir(id), 'files/Overview.tsx'), 'utf8')
  expect(source).toContain('نمای کلی')
  expect(source).not.toContain('JSON.parse')
})

// Sends a selection with its screenshot to `model` and returns what reached the fake model.
async function sendSelectionShot(model: string) {
  const created = await fetch(`${server.origin}/api/sessions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model }),
  })
  expect(created.status).toBe(201)
  const { id } = await created.json()
  const messages = `${server.origin}/api/sessions/${id}/messages`
  const setup = await fetch(messages, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'SPD_SELECT_SHOT_SETUP' }),
  })
  expect(setup.status).toBe(202)
  await waitForTurnEnd(id, 1)
  const ref = {
    id: 'selection-shot',
    file: 'files/EmptyPage.tsx',
    line: 4,
    col: 7,
    component: 'p',
    tag: 'p',
    label: 'متن پیش‌نمایش',
    text: 'صفحه‌ای برای پیش‌نمایش ایجاد نشده است',
    snapshotTurn: 1,
  }
  const captured = await fetch(`${server.origin}/api/sessions/${id}/snaps`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ref, route: '/', width: 1440 }),
  })
  expect(captured.status).toBe(201)
  const shot = await captured.json()
  expect(shot.w).toBeGreaterThan(0)
  expect(shot.h).toBeGreaterThan(0)
  expect(Math.max(shot.w, shot.h)).toBeLessThanOrEqual(2000)
  const image = await fetch(
    `${server.origin}/api/sessions/${id}/snaps/${shot.snap}`,
  )
  expect(image.status).toBe(200)
  expect(image.headers.get('content-type')).toBe('image/png')
  const pixels = Buffer.from(await image.arrayBuffer()).toString('base64')
  const before = server.fake.stepRequests.length
  const sent = await fetch(messages, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      text: 'SPD_SELECT_SHOT',
      items: [{ n: 1, selection: [ref], note: 'این متن را بررسی کنید.', shot }],
    }),
  })
  expect(sent.status).toBe(202)
  await waitForTurnEnd(id, 2)
  const requests = server.fake.stepRequests.slice(before) as {
    model: string
    messages: unknown[]
  }[]
  expect(requests.length).toBeGreaterThan(0)
  for (const request of requests) expect(request.model).toBe(model)
  const events = (await readEvents(id)).filter(
    (event) => 'turn' in event && event.turn === 2,
  )
  expect(events).toContainEqual(
    expect.objectContaining({
      type: 'user',
      items: [expect.objectContaining({ shot })],
    }),
  )
  return { shot, pixels, requests, events }
}

test('a selection shot reaches a vision model in the user message', async () => {
  const { shot, pixels, requests, events } =
    await sendSelectionShot('claude-sonnet-fake')
  expect(shot.attachment).toEqual(expect.any(String))
  expect(JSON.stringify(requests[0]!.messages)).toContain(
    '[attachments in this chat]',
  )
  expect(JSON.stringify(requests[0]!.messages)).toContain(
    `image, id ${shot.attachment}`,
  )
  expect(requests.length).toBeGreaterThanOrEqual(2)
  expect(requests[1]!.messages).toContainEqual(
    expect.objectContaining({
      role: 'user',
      content: expect.arrayContaining([
        expect.objectContaining({
          type: 'tool_result',
          content: expect.arrayContaining([
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/png',
                data: pixels,
              },
            },
          ]),
        }),
      ]),
    }),
  )
  expect(events).toContainEqual(
    expect.objectContaining({
      type: 'tool_end',
      name: 'read_attachment',
      isError: false,
    }),
  )
})

test('a text-only model gets no image block', async () => {
  const { shot, requests, events } = await sendSelectionShot('fake-2')
  expect(shot.attachment).toBeUndefined()
  for (const request of requests)
    expect(JSON.stringify(request.messages)).not.toMatch(/"type":"image"/)
  expect(
    events.some(
      (event) => event.type === 'tool_end' && event.name === 'read_attachment',
    ),
  ).toBe(false)
})

test('record_plan then writes advance the file counter', async () => {
  const created = await fetch(`${server.origin}/api/sessions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model: 'claude-sonnet-fake' }),
  })
  expect(created.status).toBe(201)
  const { id } = await created.json()
  const before = server.fake.stepRequests.length
  const messages = `${server.origin}/api/sessions/${id}/messages`
  expect(
    (
      await fetch(messages, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: 'SPD_PLAN' }),
      })
    ).status,
  ).toBe(202)
  await waitForTurnEnd(id, 1)
  const events = await readEvents(id)
  expect(events).toContainEqual(
    expect.objectContaining({
      type: 'tool_end',
      name: 'record_plan',
      isError: false,
    }),
  )
  const requests = server.fake.stepRequests.slice(before) as {
    messages: unknown[]
  }[]
  const last = JSON.stringify(requests.at(-1)?.messages)
  expect(last).toContain('plan: next file')
  expect(last).toContain('plan: all 2 create files written')
  expect(events).toContainEqual(
    expect.objectContaining({
      type: 'tool_end',
      name: 'check_preview',
      isError: false,
      content: expect.stringMatching(
        /^plan: all 2 create files written; run check_preview\n/,
      ),
    }),
  )
  expect(
    events.filter(
      (e) => e.type === 'tool_end' && e.name === 'Write' && !e.isError,
    ),
  ).toHaveLength(2)
  expect(events).toContainEqual(
    expect.objectContaining({ type: 'turn_end', turn: 1, previewOk: true }),
  )
  const resumed = server.fake.stepRequests.length
  expect(
    (
      await fetch(messages, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: 'SPD_SHOT' }),
      })
    ).status,
  ).toBe(202)
  await waitForTurnEnd(id, 2)
  const current = (await readEvents(id)).filter(
    (e) => 'turn' in e && e.turn === 2,
  )
  expect(current).toContainEqual(
    expect.objectContaining({
      type: 'tool_end',
      name: 'screenshot',
      isError: false,
      content: expect.stringMatching(/^saved screenshot /),
    }),
  )
  expect(server.fake.stepRequests.length).toBeGreaterThan(resumed)
})
