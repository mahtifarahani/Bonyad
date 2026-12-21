import type { SessionMetrics } from '../../shared/protocol.ts'
import type { MetricInput } from './metrics.ts'

import { randomUUID } from 'node:crypto'
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'

import { assertSessionId } from '../paths.ts'
import { reduceMetrics } from './metrics.ts'

export class MetricsStore {
  private readonly entries = new Map<string, SessionMetrics>()
  private readonly dir: string
  constructor(dir: string) {
    this.dir = dir
  }
  async load(): Promise<void> {
    mkdirSync(this.dir, { recursive: true })
    this.entries.clear()
    for (const file of readdirSync(this.dir)) {
      if (!file.endsWith('.json')) continue
      const id = file.slice(0, -5)
      assertSessionId(id)
      const metrics = JSON.parse(
        readFileSync(join(this.dir, file), 'utf8'),
      ) as SessionMetrics
      this.entries.set(id, metrics)
    }
  }
  record(id: string, input: MetricInput): SessionMetrics {
    assertSessionId(id)
    const previous = this.entries.get(id)
    if (!previous && input.kind !== 'created')
      throw new Error('metrics not created')
    if (input.kind === 'created' && input.sessionId !== id)
      throw new Error('session id mismatch')
    const metrics = reduceMetrics(previous!, input)
    mkdirSync(this.dir, { recursive: true })
    const target = join(this.dir, `${id}.json`)
    const temp = join(this.dir, `.${id}.${randomUUID()}.tmp`)
    writeFileSync(temp, JSON.stringify(metrics))
    renameSync(temp, target)
    this.entries.set(id, metrics)
    return metrics
  }
  remove(id: string): void {
    assertSessionId(id)
    this.entries.delete(id)
    rmSync(join(this.dir, `${id}.json`), { force: true })
  }
  get(id: string): SessionMetrics | undefined {
    return this.entries.get(id)
  }
  list(): SessionMetrics[] {
    return [...this.entries.values()].sort((a, b) => b.createdAt - a.createdAt)
  }
}
