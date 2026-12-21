import type * as AttachmentsModule from '../../server/inputs/attachments.ts'
import type * as RunnerModule from '../../server/chats/runner.ts'
import type { Hono } from 'hono'

import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

let root: string
let app: Hono
let runner: RunnerModule.Runner
let inputs: typeof AttachmentsModule

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'sketch-input-routes-'))
  vi.stubEnv('SKETCH_STATE_DIR', join(root, 'state'))
  vi.stubEnv('SKETCH_DEMOS_DIR', join(root, 'demos'))
  vi.resetModules()
  const { createApi } = await import('../../server/http/app.ts')
  const { Runner } = await import('../../server/chats/runner.ts')
  const { ChatStore } = await import('../../server/chats/store.ts')
  const { MetricsStore } = await import('../../server/metrics/store.ts')
  const { QuestionBroker } = await import('../../server/tools/ask-user.ts')
  inputs = await import('../../server/inputs/attachments.ts')
  const store = new ChatStore(join(root, 'state/chats'))
  store.create({ id: 'chat', model: 'fake', createdAt: 0 })
  const metrics = new MetricsStore(join(root, 'state/metrics'))
  runner = new Runner({
    store,
    metrics,
    questions: new QuestionBroker({ emit() {} }),
    agent: () => {
      throw new Error('No model calls in route tests')
    },
    previewOrigin: '',
  })
  app = createApi({
    runner,
    store,
    metrics,
    models: {
      default: 'fake',
      models: [{ id: 'fake', vision: false, efforts: [] }],
    },
    previewOrigin: '',
    shotsDir: () => join(root, 'shots'),
  })
})

afterEach(async () => {
  await runner?.close()
  vi.unstubAllEnvs()
  vi.resetModules()
  await rm(root, { recursive: true, force: true })
})

function upload(name: string, text: string) {
  const body = new FormData()
  body.append('file', new File([text], name))
  return app.request('/api/sessions/chat/files', { method: 'POST', body })
}

test('the parent guard returns 404 before parsing unknown-session upload requests', async () => {
  for (const [route, method, body] of [
    ['files', 'GET', undefined],
    ['files', 'POST', 'not multipart'],
    ['files/figma', 'POST', '{'],
    ['files/bad!', 'DELETE', undefined],
    ['files/missing', 'DELETE', undefined],
  ] as const) {
    const response = await app.request(`/api/sessions/unknown/${route}`, {
      method,
      body,
    })
    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ error: 'not_found' })
  }
})

test('uploads keep their validation status codes', async () => {
  expect((await upload('unknown.bin', 'unsupported')).status).toBe(415)
  expect((await upload('broken.pdf', '%PDF-invalid')).status).toBe(422)
  expect(
    (await upload('large.txt', 'x'.repeat(inputs.MAX_ATTACHMENT_BYTES + 1)))
      .status,
  ).toBe(413)
  const response = await app.request('/api/sessions/chat/files/bad!', {
    method: 'DELETE',
  })
  expect(response.status).toBe(400)
  expect(await response.json()).toEqual({ error: 'invalid_file' })
})

test('upload preparation writes the existing text, index and field-list artifacts', async () => {
  const response = await upload('brief.txt', 'A brief\n')
  expect(response.status).toBe(201)
  const text = await response.json()
  expect(inputs.preparedTextPath(inputs.preparedDir('chat'), text.id)).toBe(
    join(inputs.preparedDir('chat'), `${text.id}.txt`),
  )
  expect(
    await readFile(
      inputs.preparedTextPath(inputs.preparedDir('chat'), text.id),
      'utf8',
    ),
  ).toBe('A brief\n')
  const spec = await upload(
    'api.json',
    JSON.stringify({
      openapi: '3.0.0',
      info: { title: 'Voucher API', version: '1' },
      paths: {
        '/vouchers': {
          get: {
            operationId: 'listVouchers',
            summary: 'List vouchers',
            tags: ['Vouchers'],
          },
        },
      },
      definitions: {
        Voucher: {
          properties: {
            discountAmount: { type: 'number' },
            related: { $ref: '#/definitions/Voucher' },
          },
        },
        Alias: { $ref: '#/definitions/Voucher' },
        Escaped: { $ref: '#/components/schemas/odd~1name~0' },
        Missing: { $ref: '#/missing', properties: { ignored: {} } },
      },
      components: { schemas: { 'odd/name~': { properties: { escaped: {} } } } },
    }),
  )
  expect(spec.status).toBe(201)
  const swagger = await spec.json()
  expect(
    await readFile(
      join(inputs.preparedDir('chat'), `${swagger.id}.index.txt`),
      'utf8',
    ),
  ).toBe(
    '# Voucher API\n## Vouchers\nlistVouchers GET /vouchers — List vouchers\nschemas: Voucher, Alias, Escaped, Missing, odd/name~',
  )
  expect(
    await readFile(
      join(inputs.preparedDir('chat'), `${swagger.id}.fields.json`),
      'utf8',
    ),
  ).toBe('["discountAmount","related","escaped"]')
  expect(inputs.readPreparedIndex('chat', swagger.id)).toBe(
    '# Voucher API\n## Vouchers\nlistVouchers GET /vouchers — List vouchers\nschemas: Voucher, Alias, Escaped, Missing, odd/name~',
  )
  expect(inputs.readPreparedFields('chat', swagger.id)).toEqual([
    'discountAmount',
    'related',
    'escaped',
  ])
  const { inputsPrompt } = await import('../../server/chats/inputs.ts')
  const { ChatStore } = await import('../../server/chats/store.ts')
  const store = new ChatStore(join(root, 'state/chats'))
  expect(
    inputsPrompt({
      id: 'chat',
      turn: 1,
      auto: false,
      store,
      note: null,
      body: { text: 'Continue' },
    }),
  ).toContain(`Index:\n${inputs.readPreparedIndex('chat', swagger.id)}`)
})
