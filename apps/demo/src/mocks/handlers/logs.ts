import { normalizeSearchText } from '@bonyad/ui/lib/locale'
import { delay, HttpResponse, http } from 'msw'

import {
  isEnglishRequest,
  logs as allLogs,
  type LogEntry,
  orders,
  type TraceSpan,
} from '../db'
import { traceOf } from '../traces'

export interface LogRecord extends LogEntry {
  requestId: string
  durationMs: number
  orderId?: string
  orderCode?: string
  payload: Record<string, unknown>
  trace: TraceSpan[]
}

const ORDER_CODE_RE = /ORD-\d{4}/
const ORDER_BY_CODE = new Map(orders.map((o) => [o.code, o]))

function enrichLog(entry: LogEntry): LogRecord {
  const match = ORDER_CODE_RE.exec(entry.messageEn)
  const orderCode = match?.[0]
  const order = orderCode ? ORDER_BY_CODE.get(orderCode) : undefined
  const hash = (entry.id * 2654435761) >>> 0
  const requestId = `req_${hash.toString(16).padStart(8, '0')}`
  const durationMs =
    entry.level === 'error'
      ? 1240 + (entry.id % 9) * 310
      : entry.level === 'warn'
        ? // The one warning of `system` is the courier's answer after more than five seconds.
          (entry.source === 'system' ? 5000 : 0) + 480 + (entry.id % 7) * 140
        : 38 + (entry.id % 13) * 19

  const payload: Record<string, unknown> = {
    eventId: entry.id,
    requestId,
    level: entry.level,
    source: entry.source,
    actor: entry.actorEn,
    timestamp: entry.createdAt,
    durationMs,
    ...(orderCode && {
      order: {
        code: orderCode,
        ...(order && {
          id: order.id,
          status: order.status,
          total: order.total,
        }),
      },
    }),
    statusCode:
      entry.level === 'error' ? 502 : entry.level === 'warn' ? 206 : 200,
    region: 'ir-thr-1',
  }

  return {
    ...entry,
    requestId,
    durationMs,
    orderId: order?.id,
    orderCode,
    payload,
    trace: traceOf(entry, durationMs),
  }
}

const enrichedLogs: LogRecord[] = allLogs.map(enrichLog)

/** GET /api/logs?cursor&size&level&source&q&created_from&created_to — cursor pagination. */
const list = http.get('/api/logs', async ({ request }) => {
  await delay(200)
  const params = new URL(request.url).searchParams
  const size = Number(params.get('size') ?? 20)
  const cursor = params.get('cursor')
  const level = params.get('level')
  const sources = params.get('source')?.split(',').filter(Boolean) ?? []
  const q = normalizeSearchText(params.get('q') ?? '')
  const from = params.get('created_from')
  const to = params.get('created_to')

  const logs = enrichedLogs.filter((entry) => {
    if (level && entry.level !== level) return false
    if (sources.length > 0 && !sources.includes(entry.source)) return false
    const date = entry.createdAt.slice(0, 10)
    if (from && date < from) return false
    if (to && date > to) return false
    if (q) {
      const hay = normalizeSearchText(
        [
          String(entry.id),
          entry.message,
          entry.messageEn,
          entry.actor,
          entry.actorEn,
          entry.requestId,
          entry.orderCode ?? '',
        ].join(' '),
      )
      if (!hay.includes(q)) return false
    }
    return true
  })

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

const get = http.get('/api/logs/:id', async ({ params, request }) => {
  await delay(120)
  const id = Number(params.id)
  const entry = enrichedLogs.find((item) => item.id === id)
  if (!entry) {
    return HttpResponse.json(
      {
        message: isEnglishRequest(request)
          ? 'Log event not found.'
          : 'رویداد مورد نظر پیدا نشد.',
      },
      { status: 404 },
    )
  }
  return HttpResponse.json(entry)
})

export const logHandlers = [list, get]
