import * as fs from 'node:fs/promises'
import { request } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { startFakeModel } from '../../scripts/fake-model.ts'

vi.mock('node:fs/promises', { spy: true })

describe('Anthropic fake model', () => {
  let model: Awaited<ReturnType<typeof startFakeModel>>
  let build: string
  beforeAll(async () => {
    build = await fs.mkdtemp(join(tmpdir(), 'sketch-fake-build-'))
    await fs.mkdir(join(build, 'files'), { recursive: true })
    await fs.writeFile(join(build, 'files/data.ts'), 'export const rows = [];')
    await fs.writeFile(
      join(build, 'example.tsx'),
      'export default () => <div />;',
    )
    vi.stubEnv('SKETCH_FAKE_BUILD_DIR', build)
    model = await startFakeModel(0)
  })
  afterAll(async () => {
    await model.close()
    vi.unstubAllEnvs()
    await fs.rm(build, { recursive: true, force: true })
  })
  const send = (text: string, extra: object = {}) =>
    fetch(model.url + '/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        system: 'Your folder is /tmp/d.\n',
        messages: [{ role: 'user', content: text }],
        tools: [{}],
        ...extra,
      }),
    })
  it('BUILD streams one Write per request with an absolute path', async () => {
    const result = await (await send('BUILD', { stream: true })).text()
    expect(result).toContain('event: message_start')
    expect(result).toContain('input_json_delta')
    expect(result).toContain('Write')
    expect(result).toContain('/tmp/d/')
    expect(result).toContain('message_stop')
  })
  it('a tool_result-only user message does not reset the script', async () => {
    const first = await (await send('BUILD')).json()
    const r = await (
      await send('BUILD', {
        messages: [
          { role: 'user', content: 'BUILD' },
          { role: 'assistant', content: [{ type: 'tool_use' }] },
          { role: 'user', content: [{ type: 'tool_result', content: 'done' }] },
        ],
      })
    ).json()
    expect(r.content[0].name).toBe('Write')
    expect(r.content[0].input.file_path).not.toBe(
      first.content[0].input.file_path,
    )
    expect(r.id).not.toBe(first.id)
  })
  it('ESCAPE writes outside at step zero and then replies with text', async () => {
    const r = await (await send('ESCAPE')).json()
    expect(r.content[0]).toMatchObject({
      name: 'Write',
      input: { file_path: '/tmp/outside.txt', content: 'x' },
    })
    const next = await (
      await send('ESCAPE', {
        messages: [
          { role: 'user', content: 'ESCAPE' },
          { role: 'assistant', content: r.content },
          {
            role: 'user',
            content: [{ type: 'tool_result', content: 'denied' }],
          },
        ],
      })
    ).json()
    expect(next.stop_reason).toBe('end_turn')
    expect(next.content[0]).toEqual({ type: 'text', text: 'باشه.' })
  })
  it('CHANGE uses Edit', async () => {
    const r = await (await send('CHANGE')).json()
    expect(r.content[0].name).toBe('Edit')
    expect(r.content[0].input.file_path).toBe('/tmp/d/files/routes.tsx')
  })
  it('ASK calls mcp__sketch__ask_user and echoes the answer', async () => {
    const r = await (await send('ASK')).json()
    expect(
      r.content.some(
        (b: { name?: string }) => b.name === 'mcp__sketch__ask_user',
      ),
    ).toBe(true)
    const a = await (
      await send('ASK', {
        messages: [
          { role: 'user', content: 'ASK' },
          { role: 'assistant', content: [] },
          { role: 'user', content: [{ type: 'tool_result', content: '"0"' }] },
        ],
      })
    ).json()
    expect(a.content[0].text).toBe('پاسخ: "0"')
  })
  it('SLOW checks the preview through step 9 and ends at step 10', async () => {
    for (const step of [0, 9, 10]) {
      const messages = [
        { role: 'user', content: 'SLOW' },
        ...Array.from({ length: step }, () => ({
          role: 'assistant',
          content: [],
        })),
      ]
      const r = await (await send('SLOW', { messages })).json()
      expect({ step, stop: r.stop_reason, content: r.content }).toMatchObject(
        step < 10
          ? {
              step,
              stop: 'tool_use',
              content: [{ name: 'mcp__sketch__check_preview' }],
            }
          : {
              step,
              stop: 'end_turn',
              content: [{ type: 'text', text: 'باشه.' }],
            },
      )
    }
  })
  it('rejects a tool request without a demo folder instead of writing under /tmp', async () => {
    const response = await send('BUILD', { system: 'No demo folder here.' })
    expect(response.status).toBe(500)
    expect((await response.json()).error.message).toContain('demo folder')
  })
  it('preserves a multi-byte character split across request chunks', async () => {
    const body = Buffer.from(
      JSON.stringify({
        system: 'Your folder is /tmp/d.\n',
        messages: [{ role: 'user', content: 'الف' }],
        tools: [{}],
      }),
    )
    const split = body.indexOf(Buffer.from('الف')) + 1
    await new Promise<void>((resolve, reject) => {
      const req = request(
        model.url + '/messages',
        { method: 'POST' },
        (res) => {
          res.resume()
          res.on('end', () => {
            try {
              expect(res.statusCode).toBe(200)
              expect(model.stepRequests.at(-1)).toMatchObject({
                messages: [{ role: 'user', content: 'الف' }],
              })
              resolve()
            } catch (error) {
              reject(error)
            }
          })
        },
      )
      req.on('error', reject)
      req.write(body.subarray(0, split), () =>
        setTimeout(() => req.end(body.subarray(split)), 10),
      )
    })
  })
  it('FAIL answers 500', async () => {
    const r = await send('FAIL')
    expect(r.status).toBe(500)
    expect((await r.json()).error.type).toBe('api_error')
  })
  it('a request without tools is a side call', async () => {
    const count = model.stepRequests.length
    const r = await (await send('BUILD', { tools: undefined })).json()
    expect(r.content[0].text).toBe('ok')
    expect(model.stepRequests.length).toBe(count)
  })
  it('non-stream requests get the same script as JSON', async () => {
    const r = await (await send('BREAK')).json()
    expect(r.stop_reason).toBe('tool_use')
    expect(r.content[0].name).toBe('Write')
  })
  it('count_tokens and unknown paths answer harmlessly', async () => {
    expect(
      await (
        await fetch(model.url + '/messages/count_tokens', { method: 'POST' })
      ).json(),
    ).toEqual({ input_tokens: 1 })
    expect(
      (await fetch(model.url.replace('/v1', '/api/hello'), { method: 'HEAD' }))
        .status,
    ).toBe(200)
    expect(await (await fetch(model.url + '/unknown')).json()).toEqual({})
  })
  it('ASK preserves answers when a steer reminder accompanies the tool result', async () => {
    const r = await (
      await send('ASK', {
        messages: [
          { role: 'user', content: 'ASK' },
          { role: 'assistant', content: [{ type: 'tool_use' }] },
          {
            role: 'user',
            content: [{ type: 'tool_result', content: 'pages' }],
          },
          { role: 'assistant', content: [{ type: 'tool_use' }] },
          {
            role: 'user',
            content: [
              {
                type: 'tool_result',
                content:
                  'The user sent a new message while you were working: keep the question open',
              },
              {
                type: 'tool_result',
                content: [{ type: 'text', text: '{"answers":{"0":"الف"}}' }],
              },
            ],
          },
        ],
      })
    ).json()
    expect(r.content[0].text).toContain('الف')
  })
})
