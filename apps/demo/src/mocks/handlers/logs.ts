import { delay, HttpResponse, http } from 'msw'

import { logs as allLogs } from '../db'

/** GET /api/logs?cursor&size&level — cursor pagination; the cursor is the last seen id. */
const list = http.get('/api/logs', async ({ request }) => {
  await delay(250)
  const params = new URL(request.url).searchParams
  const size = Number(params.get('size') ?? 20)
  const cursor = params.get('cursor')
  const level = params.get('level')
  const logs = level ? allLogs.filter((l) => l.level === level) : allLogs

  const start = cursor ? logs.findIndex((l) => l.id === Number(cursor)) + 1 : 0
  const items = logs.slice(start, start + size)
  const prevStart = Math.max(0, start - size)

  return HttpResponse.json({
    items,
    nextCursor: start + size < logs.length ? String(items.at(-1)?.id) : null,
    // '' = "previous is the first page"; null = no previous page.
    prevCursor:
      start === 0
        ? null
        : prevStart === 0
          ? ''
          : String(logs[prevStart - 1].id),
  })
})

export const logHandlers = [list]
