import type { ModelsResponse } from '../../shared/protocol.ts'
import type { ChatStore } from '../chats/store.ts'

import { Hono } from 'hono'

import { parseFigmaUrl } from '../../shared/protocol-inputs.ts'
import { hasVision } from '../agent/models.ts'
import { readFigmaEnv } from '../env.ts'
import {
  addFigmaAttachment,
  AttachmentError,
  listAttachments,
  removeAttachment,
  validAttachmentId,
} from '../inputs/attachments.ts'
import { fetchFigma, FIGMA_MESSAGES, FigmaError } from '../inputs/figma.ts'
import { prepareAttachment } from '../inputs/prepare.ts'

export function inputRoutes(deps: {
  store: Pick<ChatStore, 'get'>
  models: Pick<ModelsResponse, 'models'>
}): Hono {
  const routes = new Hono()
  routes.get('/api/sessions/:id/files', (c) =>
    c.json(listAttachments(c.req.param('id'))),
  )
  routes.post('/api/sessions/:id/files', async (c) => {
    const id = c.req.param('id')
    const meta = deps.store.get(id)!
    const { file } = await c.req.parseBody()
    if (!(file instanceof File)) return c.json({ error: 'invalid_body' }, 400)
    try {
      const bytes = new Uint8Array(await file.arrayBuffer())
      const attachment = await prepareAttachment(
        id,
        { name: file.name, bytes },
        { vision: hasVision(deps.models.models, meta.model) },
      )
      return c.json(attachment, 201)
    } catch (error) {
      if (!(error instanceof AttachmentError)) throw error
      return c.json(
        { error: error.code, message: error.message },
        error.code === 'too_large'
          ? 413
          : error.code === 'unsupported'
            ? 415
            : 422,
      )
    }
  })
  routes.post('/api/sessions/:id/files/figma', async (c) => {
    const id = c.req.param('id')
    const body = await c.req.json()
    const url = typeof body?.url === 'string' ? body.url.trim() : ''
    const ref = parseFigmaUrl(url)
    if (!ref)
      return c.json(
        { error: 'not_frame', message: FIGMA_MESSAGES.not_frame },
        422,
      )
    const figma = readFigmaEnv()
    const token = figma.figmaToken
    if (!token)
      return c.json(
        { error: 'no_token', message: FIGMA_MESSAGES.no_token },
        422,
      )
    const meta = deps.store.get(id)!
    const vision = hasVision(deps.models.models, meta.model)
    try {
      const frame = await fetchFigma(ref, {
        token,
        png: vision,
        apiUrl: figma.figmaApiUrl,
      })
      return c.json(
        addFigmaAttachment(id, {
          ...frame,
          outline: vision
            ? frame.outline
            : `${frame.outline}\nPNG was not fetched because this chat's model cannot see images.`,
          figmaUrl: url,
        }),
        201,
      )
    } catch (error) {
      if (error instanceof AttachmentError)
        return c.json({ error: error.code, message: error.message }, 413)
      if (!(error instanceof FigmaError)) throw error
      return c.json({ error: error.code, message: error.message }, 422)
    }
  })
  routes.delete('/api/sessions/:id/files/:fid', async (c) => {
    const fid = c.req.param('fid')
    if (!validAttachmentId(fid)) return c.json({ error: 'invalid_file' }, 400)
    return (await removeAttachment(c.req.param('id'), fid))
      ? c.body(null, 204)
      : c.json({ error: 'not_found' }, 404)
  })
  return routes
}
