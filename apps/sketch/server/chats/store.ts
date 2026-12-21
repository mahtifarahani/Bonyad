import type {
  ChatEvent,
  ChatEventBody,
  ChatLocale,
  Effort,
  SendBody,
  TrayItem,
} from '../../shared/protocol.ts'
import type { Waiver } from '../lint/waivers.ts'

import {
  appendFileSync,
  mkdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { assertSessionId } from '../paths.ts'

export interface ChatMeta {
  id: string
  title: string
  customTitle?: string | null
  lastRunAt?: number
  model: string
  effort?: Effort
  locale?: ChatLocale
  createdAt: number
  turns: number
  approvedAt: number | null
  restoredTurn?: number | null
  pendingNote: string | null
  pendingMessages: SendBody[]
  tray?: TrayItem[]
  queueHeld?: boolean
  waivers?: Waiver[]
  sdkSessionId: string | null
}

export class ChatStore {
  private chatsDir: string
  private metas = new Map<string, ChatMeta>()
  private history = new Map<string, ChatEvent[]>()
  private listeners = new Map<string, Set<(event: ChatEvent) => void>>()

  constructor(chatsDir: string) {
    this.chatsDir = chatsDir
  }

  async load(): Promise<void> {
    const entries = await readdir(this.chatsDir, { withFileTypes: true }).catch(
      (error) => {
        if (error.code === 'ENOENT') return []
        throw error
      },
    )
    const metas = new Map<string, ChatMeta>()
    const history = new Map<string, ChatEvent[]>()
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      const id = assertSessionId(entry.name)
      const dir = join(this.chatsDir, id)
      const raw = await readFile(join(dir, 'meta.json'), 'utf8').catch(
        (error) => {
          // A folder without meta.json (e.g. leftover state) is not a chat; don't fail startup.
          if (error.code === 'ENOENT') return null
          throw error
        },
      )
      if (raw === null) continue
      const meta: ChatMeta = JSON.parse(raw)
      if (meta.id !== id) throw new Error('chat id mismatch')
      const source = await readFile(join(dir, 'events.ndjson'), 'utf8').catch(
        (error) => {
          if (error.code === 'ENOENT') return ''
          throw error
        },
      )
      meta.pendingMessages = (meta.pendingMessages ?? []).map((m) =>
        typeof m === 'string' ? { text: m } : m,
      )
      meta.sdkSessionId ??= null
      for (const key of ['streamCursor', 'streamTurns', 'submitted'])
        delete (meta as unknown as Record<string, unknown>)[key]
      metas.set(id, meta)
      const lines = source.split('\n')
      const last = lines.findLastIndex((line) => line.trim())
      const events: ChatEvent[] = []
      let discardedTail = false
      for (let index = 0; index <= last; index++) {
        const line = lines[index]!
        if (!line.trim()) continue
        try {
          events.push(JSON.parse(line))
        } catch (error) {
          if (index !== last) throw error
          discardedTail = true
          console.warn('Discarded corrupt trailing chat event')
          writeFileSync(
            join(dir, 'events.ndjson'),
            lines.slice(0, index).join('\n') + (index ? '\n' : ''),
          )
        }
      }
      if (source && !source.endsWith('\n') && !discardedTail) {
        appendFileSync(join(dir, 'events.ndjson'), '\n')
      }
      history.set(id, events)
    }
    this.metas = metas
    this.history = history
  }

  create(init: {
    id: string
    model: string
    effort?: Effort
    locale?: ChatLocale
    createdAt: number
  }): ChatMeta {
    const id = assertSessionId(init.id)
    if (this.metas.has(id)) throw new Error('chat already exists')
    mkdirSync(this.chatsDir, { recursive: true })
    mkdirSync(join(this.chatsDir, id))
    const meta: ChatMeta = {
      ...init,
      title: '',
      turns: 0,
      approvedAt: null,
      pendingMessages: [],
      sdkSessionId: null,
      pendingNote: null,
    }
    this.persist(meta)
    this.metas.set(id, meta)
    this.history.set(id, [])
    return structuredClone(meta)
  }

  get(id: string): ChatMeta | undefined {
    const meta = this.metas.get(id)
    return meta ? structuredClone(meta) : undefined
  }

  list(): ChatMeta[] {
    return [...this.metas.values()]
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((meta) => structuredClone(meta))
  }

  update(id: string, patch: Partial<Omit<ChatMeta, 'id'>>): ChatMeta {
    const meta = structuredClone({ ...this.require(id), ...patch, id })
    this.persist(meta)
    this.metas.set(id, meta)
    return structuredClone(meta)
  }

  /** Forgets the chat and deletes its folder (meta, events, attachments, shots). */
  remove(id: string): void {
    this.require(id)
    this.metas.delete(id)
    this.history.delete(id)
    this.listeners.delete(id)
    rmSync(join(this.chatsDir, id), { recursive: true, force: true })
  }

  append(id: string, body: ChatEventBody): ChatEvent {
    this.require(id)
    const events = this.history.get(id)!
    const event: ChatEvent = {
      ...body,
      seq: (events.at(-1)?.seq ?? 0) + 1,
      at: Date.now(),
    }
    appendFileSync(
      join(this.chatsDir, id, 'events.ndjson'),
      JSON.stringify(event) + '\n',
    )
    events.push(event)
    for (const listener of this.listeners.get(id) ?? []) {
      try {
        listener(structuredClone(event))
      } catch {
        console.error('Chat event subscriber failed')
      }
    }
    return structuredClone(event)
  }

  events(id: string, after = 0): ChatEvent[] {
    this.require(id)
    return structuredClone(
      this.history.get(id)!.filter((event) => event.seq > after),
    )
  }

  subscribe(id: string, fn: (event: ChatEvent) => void): () => void {
    this.require(id)
    let listeners = this.listeners.get(id)
    if (!listeners) {
      listeners = new Set()
      this.listeners.set(id, listeners)
    }
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  }

  private require(id: string): ChatMeta {
    const meta = this.metas.get(assertSessionId(id))
    if (!meta) throw new Error('chat not found')
    return meta
  }

  private persist(meta: ChatMeta): void {
    const path = join(this.chatsDir, meta.id, 'meta.json')
    writeFileSync(path + '.tmp', JSON.stringify(meta) + '\n')
    renameSync(path + '.tmp', path)
  }
}
