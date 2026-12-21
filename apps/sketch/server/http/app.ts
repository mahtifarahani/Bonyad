import type {
  ApproveResult,
  ModelsResponse,
  SendResult,
} from '../../shared/protocol.ts'
import type { ChatStore } from '../chats/store.ts'
import type { MetricsStore } from '../metrics/store.ts'

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { Hono } from 'hono'
import { streamSSE } from 'hono/streaming'
import { z } from 'zod'

import { CHAT_LOCALES, EFFORTS } from '../../shared/protocol.ts'
import type { Runner } from '../chats/runner.ts'
import { AgentUnreachableError } from '../agent/agent.ts'
import { RunnerError } from '../chats/runner.ts'
import { agreementRoutes } from './agreement-routes.ts'
import { inputRoutes } from './input-routes.ts'
import { readConnection } from './connection.ts'
import { sendBodySchema } from './schemas.ts'
import { snapRoutes } from './snap-routes.ts'

export function createApi(deps: {
  runner: Runner
  store: ChatStore
  metrics: MetricsStore
  models: ModelsResponse
  previewOrigin: string
  shotsDir(id: string): string
}): Hono {
  const { runner, store, metrics } = deps
  const api = new Hono()
  api.onError((error, c) => {
    if (error instanceof RunnerError)
      return c.json(
        { error: error.code },
        error.code === 'busy'
          ? 409
          : error.code === 'invalid_effort'
            ? 400
            : 404,
      )
    if (error instanceof AgentUnreachableError)
      return c.json({ error: 'agent_unreachable' }, 502)
    if (error instanceof z.ZodError || error instanceof SyntaxError)
      return c.json({ error: 'invalid_body' }, 400)
    return c.json({ error: 'internal_error' }, 500)
  })
  api.use('/api/*', async (c, next) => {
    const match = /^\/api\/(?:sessions|metrics)\/([^/]+)/.exec(c.req.path)
    if (match && !store.get(decodeURIComponent(match[1]!)))
      return c.json({ error: 'not_found' }, 404)
    // A chat runs on the endpoint its person last sent; reading it never starts a run.
    // An unreachable endpoint stops what would run on it, not reading the chat.
    const connection = readConnection(c)
    if (connection && match && c.req.path.startsWith('/api/sessions/'))
      await runner
        .connect(decodeURIComponent(match[1]!), connection)
        .catch((error: unknown) => {
          if (c.req.method !== 'GET') throw error
        })
    await next()
  })
  api.route('/', agreementRoutes(deps))
  api.route('/', inputRoutes(deps))
  api.route('/', snapRoutes(deps))
  api.get('/api/config', (c) => c.json({ previewOrigin: deps.previewOrigin }))
  api.get('/api/models', async (c) => {
    const connection = readConnection(c)
    if (!connection) return c.json(deps.models)
    const { defaultModel, models } = await runner.models(connection)
    return c.json({ default: defaultModel, models } satisfies ModelsResponse)
  })
  api.get('/api/sessions', (c) => c.json(runner.list()))
  api.post('/api/sessions', async (c) => {
    const body = z
      .object({
        model: z.string().min(1).optional(),
        effort: z.enum(EFFORTS).optional(),
        locale: z.enum(CHAT_LOCALES).optional(),
      })
      .parse(await c.req.json())
    return c.json(
      await runner.create(
        body.model,
        body.effort,
        readConnection(c),
        body.locale,
      ),
      201,
    )
  })
  api.put('/api/sessions/:id/title', async (c) => {
    const { title } = z
      .object({ title: z.string().max(200).nullable() })
      .parse(await c.req.json())
    const t = Array.from(title?.replace(/\s+/g, ' ').trim() ?? '')
      .slice(0, 80)
      .join('')
      .trim()
    const id = c.req.param('id')
    store.update(id, { customTitle: t || null })
    return c.json(runner.summary(id))
  })
  api.delete('/api/sessions/:id', async (c) => {
    await runner.remove(c.req.param('id'))
    return c.body(null, 204)
  })
  api.get('/api/sessions/:id/events', (c) => {
    const id = c.req.param('id')
    const after = z.coerce
      .number()
      .int()
      .nonnegative()
      .parse(c.req.query('after') ?? c.req.header('Last-Event-ID') ?? 0)
    return streamSSE(c, async (stream) => {
      let done!: () => void
      const aborted = new Promise<void>((resolve) => {
        done = resolve
      })
      let queue = Promise.resolve()
      const send = (event: ReturnType<ChatStore['events']>[number]) => {
        queue = queue
          .then(() =>
            stream.writeSSE({
              id: String(event.seq),
              event: 'chat',
              data: JSON.stringify(event),
            }),
          )
          .catch(() => {
            done()
          })
      }
      // Subscription and replay setup are synchronous, so no live event can fall between them.
      const replay = store.events(id, after)
      const unsubscribe = store.subscribe(id, send)
      for (const event of replay) send(event)
      const timer = setInterval(() => {
        queue = queue
          .then(() => stream.write(': ping\n\n'))
          .then(() => {})
          .catch(() => {
            done()
          })
      }, 15_000)
      stream.onAbort(done)
      try {
        if (!stream.aborted) await aborted
      } finally {
        clearInterval(timer)
        unsubscribe()
      }
    })
  })
  api.post('/api/sessions/:id/messages', async (c) => {
    const body = sendBodySchema.parse(await c.req.json())
    const result: SendResult = await runner.send(c.req.param('id'), body)
    return c.json(result, 202)
  })
  api.post('/api/sessions/:id/cancel', async (c) => {
    await runner.cancel(c.req.param('id'))
    return c.body(null, 204)
  })
  api.post('/api/sessions/:id/answer', async (c) => {
    const body = z
      .object({
        qid: z.string().min(1),
        answers: z.record(
          z.string(),
          z.union([z.string(), z.array(z.string())]),
        ),
      })
      .parse(await c.req.json())
    if (!runner.answer(c.req.param('id'), body.qid, body.answers))
      return c.json({ error: 'not_found' }, 404)
    return c.body(null, 204)
  })
  api.post('/api/sessions/:id/restore', async (c) => {
    const body = z
      .object({ turn: z.number().int().positive() })
      .parse(await c.req.json())
    await runner.restore(c.req.param('id'), body.turn)
    return c.body(null, 204)
  })
  api.post('/api/sessions/:id/approve', async (c) => {
    const result: ApproveResult = await runner.approve(c.req.param('id'))
    return c.json(result)
  })
  api.post('/api/sessions/:id/check', async (c) =>
    c.json(await runner.check(c.req.param('id'))),
  )
  api.get('/api/sessions/:id/shots/:file', async (c) => {
    const file = c.req.param('file')
    if (!/^[\w.-]+\.png$/.test(file))
      return c.json({ error: 'invalid_file' }, 400)
    try {
      const png = await readFile(join(deps.shotsDir(c.req.param('id')), file))
      return c.body(new Uint8Array(png), 200, { 'content-type': 'image/png' })
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT')
        return c.json({ error: 'not_found' }, 404)
      throw error
    }
  })
  api.get('/api/metrics', (c) => c.json(metrics.list()))
  api.get('/api/metrics/:id', (c) => {
    const metric = metrics.get(c.req.param('id'))
    return metric ? c.json(metric) : c.json({ error: 'not_found' }, 404)
  })
  return api
}
