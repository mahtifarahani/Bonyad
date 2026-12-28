import type { LogEntry, LogLevel, LogSource, TraceSpan } from '@/mocks/db'

export type { LogLevel, LogSource, TraceSpan }

export interface LogRecord extends LogEntry {
  requestId: string
  durationMs: number
  orderId?: string
  orderCode?: string
  payload: Record<string, unknown>
  /** The request and its steps. */
  trace: TraceSpan[]
}
