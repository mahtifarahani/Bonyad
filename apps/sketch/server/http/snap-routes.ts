import type { ModelsResponse } from '../../shared/protocol.ts'
import type { Shot } from '../chats/pending-snaps.ts'
import type { ChatStore } from '../chats/store.ts'
import type { z } from 'zod'

import { randomUUID } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { Hono } from 'hono'

import { hasVision } from '../agent/models.ts'
import { trackSnap } from '../chats/pending-snaps.ts'
import { addAttachment } from '../inputs/attachments.ts'
import { snapsDir } from '../paths.ts'
import { snapSelection } from '../preview/browser.ts'
import { SNAP_ID_PATTERN, snapBodySchema } from './schemas.ts'

const queues = new Map<string, Promise<unknown>>()

export function snapRoutes({
  store,
  models,
  previewOrigin,
}: {
  store: Pick<ChatStore, 'get'>
  models: Pick<ModelsResponse, 'models'>
  previewOrigin: string
}): Hono {
  const routes = new Hono()
  async function capture(id: string, body: z.infer<typeof snapBodySchema>) {
    // One headless page per chat at a time; the rest wait their turn.
    const run = (queues.get(id) ?? Promise.resolve())
      .catch(() => {})
      .then(() =>
        snapSelection(`${previewOrigin}/demo/${id}`, body.ref, {
          route: body.route,
          width: body.width,
        }),
      )
    queues.set(id, run)
    let snap
    try {
      snap = await run
    } finally {
      if (queues.get(id) === run) queues.delete(id)
    }
    if (!snap) return 'not_found' as const
    const uuid = randomUUID()
    const ext = snap.mime === 'image/png' ? 'png' : 'jpg'
    const dir = snapsDir(id)
    await mkdir(dir, { recursive: true })
    await writeFile(join(dir, `${uuid}.${ext}`), snap.png)
    const result: Shot = { snap: uuid, w: snap.w, h: snap.h }
    const meta = store.get(id)!
    if (hasVision(models.models, meta.model)) {
      const label = body.ref.label.slice(0, 60).replace(/[/\\]/g, '-')
      const info = await addAttachment(
        id,
        { name: `selection ${label}.${ext}`, bytes: new Uint8Array(snap.png) },
        { vision: true, prepare: async () => {} },
      )
      result.attachment = info.id
    }
    return result
  }
  routes.post('/api/sessions/:id/snaps', async (c) => {
    const id = c.req.param('id')
    const body = snapBodySchema.parse(await c.req.json())
    const job = capture(id, body)
    if (body.refId)
      trackSnap(
        id,
        body.refId,
        job.then(
          (r) => (r === 'not_found' ? null : r),
          () => null,
        ),
      )
    let result
    try {
      result = await job
    } catch {
      return c.json({ error: 'snap_failed' }, 502)
    }
    if (result === 'not_found') return c.json({ error: 'not_found' }, 422)
    return c.json(result, 201)
  })
  routes.get('/api/sessions/:id/snaps/:sid', async (c) => {
    const sid = c.req.param('sid')
    if (!SNAP_ID_PATTERN.test(sid))
      return c.json({ error: 'invalid_snap' }, 400)
    const dir = snapsDir(c.req.param('id'))
    for (const [ext, type] of [
      ['png', 'image/png'],
      ['jpg', 'image/jpeg'],
    ] as const) {
      try {
        const bytes = await readFile(join(dir, `${sid}.${ext}`))
        return c.body(new Uint8Array(bytes), 200, {
          'content-type': type,
          'cache-control': 'private, max-age=31536000, immutable',
        })
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      }
    }
    return c.json({ error: 'not_found' }, 404)
  })
  return routes
}
