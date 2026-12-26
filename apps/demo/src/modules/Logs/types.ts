import type { LogEntry, LogLevel, LogSource } from '@/mocks/db'

export type { LogLevel, LogSource }

export interface LogRecord extends LogEntry {
  requestId: string
  durationMs: number
  orderId?: string
  orderCode?: string
  payload: Record<string, unknown>
}
