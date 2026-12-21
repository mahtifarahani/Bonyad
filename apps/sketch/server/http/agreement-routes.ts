import type { BeforeBody, BeforeResult } from '../../shared/protocol.ts'
import type { Runner } from '../chats/runner.ts'
import type { ChatStore } from '../chats/store.ts'

import { existsSync } from 'node:fs'

import { Hono } from 'hono'
import { z } from 'zod'

import { hideBefore, showBefore } from '../agreement/before.ts'
import { listVersions } from '../chats/versions.ts'
import { ToolError } from '../errors.ts'
import { snapshotDir } from '../paths.ts'
import { selectionRefSchema, trayItemSchema } from './schemas.ts'

export function agreementRoutes({
  runner,
  store,
}: {
  runner: Pick<Runner, 'manualEdit' | 'running'>
  store: Pick<ChatStore, 'get' | 'update' | 'events'>
}): Hono {
  const routes = new Hono()
  routes.get('/api/sessions/:id/tray', (c) =>
    c.json(store.get(c.req.param('id'))!.tray ?? []),
  )
  routes.put('/api/sessions/:id/tray', async (c) => {
    const { items } = z
      .object({ items: z.array(trayItemSchema).max(20) })
      .parse(await c.req.json())
    store.update(c.req.param('id'), { tray: items })
    return c.body(null, 204)
  })
  routes.post('/api/sessions/:id/text-edit', async (c) => {
    const body = z
      .object({
        selection: selectionRefSchema,
        oldText: z.string().min(1).max(200),
        newText: z.string().max(200),
      })
      .parse(await c.req.json())
    try {
      return c.json(await runner.manualEdit(c.req.param('id'), body))
    } catch (error) {
      if (error instanceof ToolError)
        return c.json({ error: 'invalid_file' }, 400)
      throw error
    }
  })
  routes.post('/api/sessions/:id/before', async (c) => {
    const { on, turn }: BeforeBody = z
      .object({ on: z.boolean(), turn: z.number().int().positive().optional() })
      .parse(await c.req.json())
    const id = c.req.param('id')
    if (runner.running(id)) return c.json({ error: 'busy' }, 409)
    if (on && turn !== undefined && !existsSync(snapshotDir(id, turn)))
      return c.json({ error: 'no_snapshot' }, 404)
    if (on) {
      const meta = store.get(id)!
      const result: BeforeResult = {
        turn:
          (await showBefore(id, () => meta.restoredTurn ?? meta.turns, turn))
            ?.turn ?? null,
      }
      return c.json(result)
    }
    await hideBefore(id)
    return c.json({ turn: null } satisfies BeforeResult)
  })
  routes.get('/api/sessions/:id/versions', (c) => {
    const id = c.req.param('id')
    return c.json(listVersions(id, store.get(id)!, store.events(id)))
  })
  return routes
}
