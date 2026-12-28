import type {
  AgentConnection,
  Answers,
  ApproveResult,
  ChatLocale,
  Effort,
  ManualEditResult,
  PreviewReport,
  SelectionRef,
  SendBody,
  SendResult,
  SessionSummary,
} from '../../shared/protocol.ts'
import type { ConnectedModels, SketchAgent } from '../agent/agent.ts'
import type { MetricsStore } from '../metrics/store.ts'
import type { PreviewView } from '../preview/report.ts'
import type { QuestionBroker } from '../tools/ask-user.ts'
import type { ToolDeps } from '../tools/sdk-tools.ts'
import type { PartialUsage } from './sdk-events.ts'
import type { ChatStore } from './store.ts'

import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'

import { plainTitle } from '../../shared/plain-title.ts'
import { hasVision } from '../agent/models.ts'
import { cannotResume } from '../agent/sdk.ts'
import { hideBefore } from '../agreement/before.ts'
import * as demoFiles from '../demo-files.ts'
import { PLAN_RECORDED, ToolError } from '../errors.ts'
import { lintDemo } from '../lint/lint.ts'
import { acceptWaiver, applyWaivers } from '../lint/waivers.ts'
import {
  assertSessionId,
  chatDir,
  demoDir,
  REPO_ROOT,
  SCAFFOLD_DIR,
  shotsDir,
  snapshotDir,
} from '../paths.ts'
import * as browser from '../preview/browser.ts'
import { reportErrorLines } from '../preview/report.ts'
import { planPointer } from '../tools/policy.ts'
import { askGate } from '../tools/ask-user.ts'
import { afterTurn, agreementSummary, applyManualEdit } from './agreement.ts'
import { ChatRun } from './chat-run.ts'
import {
  afterInputsTurn,
  attachmentLabels,
  inputsSummary,
  inputToolDeps,
} from './inputs.ts'
import { attachShots, hasPendingSnaps } from './pending-snaps.ts'
import { composePrompt, itemEditBudget } from './prompt.ts'
import {
  foldPartialUsage,
  mapSdkMessage,
  newTurnMapState,
  observeUsage,
  reconcileResultUsage,
  replayUuid,
  sdkResult,
} from './sdk-events.ts'
import { writeApprovalSummary } from './summary.ts'

export class RunnerError extends Error {
  readonly code: 'not_found' | 'busy' | 'no_snapshot' | 'invalid_effort'
  constructor(code: RunnerError['code'], message?: string) {
    super(message ?? code)
    this.code = code
  }
}
type DemoFiles = Pick<
  typeof demoFiles,
  'snapshotTurn' | 'restoreSnapshot' | 'listDemoFiles'
>
type PreviewBrowser = Pick<
  typeof browser,
  'checkPreview' | 'sweepPreview' | 'capturePreview' | 'screenshotPreview'
>
interface RunnerDeps {
  store: ChatStore
  metrics: MetricsStore
  questions: QuestionBroker
  agent: () => SketchAgent
  previewOrigin: string
  maxActive?: number
  stallMs?: number
  debugInit?: boolean
  // The demo folder, the preview browser and the design lint; the real modules unless a test passes fakes.
  files?: DemoFiles
  preview?: PreviewBrowser
  lint?: typeof lintDemo
}
export class Runner {
  private readonly deps: RunnerDeps
  private readonly files: DemoFiles
  private readonly preview: PreviewBrowser
  private readonly lint: typeof lintDemo
  private readonly chats = new Map<string, ChatRun>()
  // A person's own AI endpoint per chat, from their browser: in memory only. A chat without one
  // (or after a restart) runs on the server's endpoint.
  private readonly connections = new Map<
    string,
    { connection: AgentConnection; models: ConnectedModels['models'] }
  >()
  // The concurrency semaphore is shared by every chat.
  private slots = 0
  private readonly slotWaiters = new Map<string, (acquired: boolean) => void>()
  private closed = false
  constructor(deps: RunnerDeps) {
    this.deps = deps
    const files = (this.files = deps.files ?? demoFiles)
    this.preview = deps.preview ?? browser
    this.lint = deps.lint ?? lintDemo
    for (const meta of deps.store.list()) {
      const events = deps.store.events(meta.id)
      const open = events.filter(
        (e) =>
          e.type === 'turn_start' &&
          !events.some((end) => end.type === 'turn_end' && end.turn === e.turn),
      )
      if (open.length) {
        this.chat(meta.id).phase = 'finalizing'
        const recovery = (async () => {
          for (const event of open) {
            if (event.type !== 'turn_start') continue
            const { turn } = event
            if (!existsSync(snapshotDir(meta.id, turn)))
              await files.snapshotTurn(
                demoDir(meta.id),
                snapshotDir(meta.id, turn),
              )
            if (!deps.metrics.get(meta.id)?.turns.some((t) => t.turn === turn))
              deps.metrics.record(meta.id, {
                kind: 'turn_start',
                turn,
                at: event.at,
              })
            deps.metrics.record(meta.id, {
              kind: 'turn_end',
              turn,
              at: Date.now(),
              stopReason: 'interrupted',
              steps: null,
            })
            deps.store.append(meta.id, {
              type: 'turn_end',
              turn,
              stopReason: 'interrupted',
              previewOk: null,
            })
            if (this.meta(meta.id).turns < turn)
              deps.store.update(meta.id, { turns: turn })
          }
        })().finally(() => {
          const chat = this.chat(meta.id)
          chat.active = undefined
          chat.phase = undefined
          this.startQueued(meta.id)
        })
        this.chat(meta.id).active = recovery
      } else if (meta.pendingMessages.length) {
        const recovery = Promise.resolve().then(() => {
          this.chat(meta.id).active = undefined
          this.startQueued(meta.id)
        })
        this.chat(meta.id).active = recovery
      }
    }
  }
  private chat(id: string): ChatRun {
    let chat = this.chats.get(id)
    if (!chat) this.chats.set(id, (chat = new ChatRun()))
    return chat
  }
  private meta(id: string) {
    const meta = this.deps.store.get(id)
    if (!meta) throw new RunnerError('not_found')
    return meta
  }
  private url(id: string) {
    return `${this.deps.previewOrigin}/demo/${id}`
  }
  private unapprove(id: string) {
    if (this.meta(id).approvedAt !== null) {
      this.deps.store.update(id, { approvedAt: null })
      this.deps.store.append(id, { type: 'unapproved' })
      this.deps.metrics.record(id, { kind: 'unapproved' })
    }
  }
  answer(id: string, qid: string, answers: Answers): boolean {
    return this.deps.questions.answer(id, qid, answers)
  }
  toolDeps(): ToolDeps {
    return {
      repoRoot: REPO_ROOT,
      demoOf: demoDir,
      turnOf: (id) => this.meta(id).turns,
      extraEditsOf: (id) => this.chat(id).extraEdits ?? {},
      compactionsOf: (id) => this.chat(id).compactions,
      wrote: (id) => this.chat(id).writes++,
      lastReportOf: (id) => this.chat(id).report,
      briefOf: (id) =>
        this.deps.store.events(id).find((event) => event.type === 'user')
          ?.text ?? '',
      planOf: (id) => {
        const recorded = this.chat(id).plan
        return recorded?.turn === this.meta(id).turns
          ? recorded.plan
          : undefined
      },
      recordPlan: (id, plan) => {
        const turn = this.meta(id).turns
        const chat = this.chat(id)
        if (chat.plan?.turn === turn) throw new ToolError(PLAN_RECORDED)
        chat.plan = { turn, plan }
      },
      check: (id, opts) => this.check(id, opts),
      waive: (id, error, quote) => {
        const said = this.deps.store
          .events(id)
          .flatMap((event) =>
            event.type === 'user' && !event.auto ? [event.text] : [],
          )
        const waivers = acceptWaiver(
          error,
          quote,
          said,
          this.meta(id).waivers ?? [],
        )
        this.deps.store.update(id, { waivers })
        this.chat(id).sweep = undefined
      },
      shoot: async (id, { lint, ...capture } = {}) => {
        const n = ++this.chat(id).shots
        const dir = shotsDir(id)
        await mkdir(dir, { recursive: true })
        const shot = await this.preview.capturePreview(
          this.url(id),
          join(dir, `${this.meta(id).turns}-${n}.png`),
          capture,
        )
        return {
          ...shot,
          report: lint ? await this.withLint(id, shot.report) : shot.report,
          files: shot.files.map((file) => relative(dir, file)),
        }
      },
      vision: (id) =>
        hasVision(
          this.connections.get(id)?.models ?? this.deps.agent().models,
          this.meta(id).model,
        ),
      questions: this.deps.questions,
      askGate: (id) => askGate(this.deps.store.events(id)),
      ...inputToolDeps(),
    }
  }
  /** The models of a person's own endpoint, or the server's. */
  async models(connection?: AgentConnection): Promise<ConnectedModels> {
    return connection
      ? this.deps.agent().connect(connection)
      : this.deps.agent()
  }
  /** Runs this chat on the person's own endpoint from now on. */
  async connect(id: string, connection: AgentConnection) {
    this.meta(id)
    const { models } = await this.deps.agent().connect(connection)
    this.connections.set(id, { connection, models })
  }
  async create(
    model?: string,
    effort?: Effort,
    connection?: AgentConnection,
    locale: ChatLocale = 'fa',
  ): Promise<SessionSummary> {
    const available = connection
      ? await this.deps.agent().connect(connection)
      : this.deps.agent()
    model ??= available.defaultModel
    const info = available.models.find((m) => m.id === model)
    if (!info) throw new RunnerError('not_found')
    if (effort !== undefined && !(info.efforts ?? []).includes(effort))
      throw new RunnerError('invalid_effort')
    effort ??= info.defaultEffort
    const id = assertSessionId(randomUUID())
    await cp(SCAFFOLD_DIR, demoDir(id), { recursive: true })
    // An English demo is a left-to-right panel with English validation messages.
    if (locale === 'en')
      await writeFile(
        join(demoDir(id), 'example.tsx'),
        (await readFile(join(demoDir(id), 'example.tsx'), 'utf8')).replace(
          '<MiniPanel routes={routes}',
          '<MiniPanel locale="en" routes={routes}',
        ),
      )
    const createdAt = Date.now()
    if (connection)
      this.connections.set(id, { connection, models: available.models })
    this.deps.store.create({
      id,
      model,
      createdAt,
      ...(effort ? { effort } : {}),
      ...(locale === 'en' ? { locale } : {}),
    })
    this.deps.metrics.record(id, {
      kind: 'created',
      sessionId: id,
      model,
      at: createdAt,
    })
    return this.summary(id)
  }
  summary(id: string): SessionSummary {
    const {
      title,
      customTitle,
      lastRunAt,
      model,
      effort,
      locale,
      createdAt,
      approvedAt,
      turns,
    } = this.meta(id)
    return {
      id,
      title: customTitle ?? plainTitle(title),
      lastRunAt: lastRunAt ?? null,
      model,
      ...(effort ? { effort } : {}),
      ...(locale ? { locale } : {}),
      createdAt,
      approvedAt,
      turns,
      running: this.running(id),
    }
  }
  list() {
    return this.deps.store.list().map((m) => this.summary(m.id))
  }
  running(id: string) {
    this.meta(id)
    return this.chat(id).active !== undefined
  }
  async idle(id: string) {
    this.meta(id)
    const chat = this.chat(id)
    while (chat.active) await chat.active
  }
  async send(id: string, input: string | SendBody): Promise<SendResult> {
    const body: SendBody = typeof input === 'string' ? { text: input } : input
    this.meta(id)
    const chat = this.chat(id)
    if (chat.reserved) throw new RunnerError('busy')
    this.unapprove(id)
    if (this.meta(id).queueHeld)
      this.deps.store.update(id, { queueHeld: false })
    if (chat.active) {
      const q = chat.query
      if (
        chat.phase === 'model' &&
        q &&
        !this.meta(id).pendingMessages.length &&
        !chat.cancelled &&
        // A screenshot still in flight cannot reach a live query in time; the queue waits for it.
        !hasPendingSnaps(id, body.items)
      ) {
        const turn = this.meta(id).turns
        const rich = !!(body.items?.length || body.attachments?.length)
        const pushed = rich
          ? composePrompt({
              id,
              turn,
              body,
              note: null,
              auto: false,
              store: this.deps.store,
            })
          : body.text
        const uuid = q.push(pushed)
        chat.state!.pending.add(uuid)
        chat.steers.set(uuid, body)
        if (body.items?.length) {
          const budget = { ...chat.extraEdits }
          for (const [file, n] of Object.entries(
            itemEditBudget(demoDir(id), body.items),
          ))
            budget[file] = (budget[file] ?? 0) + n
          chat.extraEdits = budget
        }
        const attachments = body.attachments?.length
          ? attachmentLabels(id, body.attachments)
          : undefined
        this.deps.store.append(id, {
          type: 'user',
          turn,
          text: body.text,
          steered: true,
          ...(body.items?.length ? { items: body.items } : {}),
          ...(attachments ? { attachments } : {}),
        })
        this.deps.metrics.record(id, { kind: 'user', at: Date.now() })
        return { turn, steered: true }
      }
      return this.enqueue(id, body)
    }
    if (this.meta(id).pendingMessages.length) {
      const queued = this.enqueue(id, body)
      this.startQueued(id)
      return queued
    }
    return this.start(id, body, false)
  }
  private enqueue(id: string, body: SendBody) {
    const queue = [...this.meta(id).pendingMessages, body]
    this.deps.store.update(id, { pendingMessages: queue })
    return { turn: this.meta(id).turns + queue.length, steered: false }
  }
  private startQueued(id: string) {
    const body = this.meta(id).pendingMessages[0]
    if (body === undefined || this.closed || this.meta(id).queueHeld)
      return false
    this.start(id, body, false, true)
    return true
  }
  private start(
    id: string,
    input: string | SendBody,
    auto: boolean,
    queued = false,
  ) {
    const body: SendBody = typeof input === 'string' ? { text: input } : input
    const text = body.text
    const meta = this.meta(id),
      turn = meta.turns + 1
    const compose = (b: SendBody) =>
      composePrompt({
        id,
        turn,
        body: b,
        note: meta.pendingNote,
        auto,
        store: this.deps.store,
      })
    const prompt = compose(body)
    const waitForShots = !auto && !!body.items?.some((item) => !item.shot)
    const chat = this.chat(id)
    chat.beginTurn(itemEditBudget(demoDir(id), body.items))
    const attachments = body.attachments?.length
      ? attachmentLabels(id, body.attachments)
      : undefined
    this.deps.store.update(id, {
      turns: turn,
      lastRunAt: Date.now(),
      restoredTurn: null,
      pendingNote: null,
      ...(meta.turns === 0
        ? {
            title: plainTitle(
              text || body.items?.[0]?.note || attachments?.[0]?.name || '',
            ),
          }
        : {}),
      ...(body.items?.length ? { tray: [] } : {}),
      ...(queued ? { pendingMessages: meta.pendingMessages.slice(1) } : {}),
    })
    this.deps.store.append(id, {
      type: 'turn_start',
      turn,
      model: meta.model,
      base: meta.restoredTurn ?? meta.turns,
      ...(meta.effort ? { effort: meta.effort } : {}),
    })
    const shown = queued ? chat.shownSteers : 0
    if (shown) chat.shownSteers = shown - 1
    else
      this.deps.store.append(id, {
        type: 'user',
        turn,
        text,
        steered: false,
        ...(auto ? { auto: true as const } : {}),
        ...(body.items?.length ? { items: body.items } : {}),
        ...(attachments ? { attachments } : {}),
      })
    void hideBefore(id).catch(console.error)
    this.deps.metrics.record(id, {
      kind: 'turn_start',
      turn,
      at: Date.now(),
      effort: meta.effort ?? null,
    })
    if (!auto && !shown)
      this.deps.metrics.record(id, { kind: 'user', at: Date.now() })
    const launch = (first: string) =>
      void this.run(id, first, auto).catch((error) =>
        console.error('Chat runner failed', error),
      )
    if (!waitForShots) launch(prompt)
    else
      // The message is already in the transcript; the prompt waits for the screenshots it names.
      void attachShots(id, body.items).then(({ items, shots }) => {
        if (shots.length)
          this.deps.store.append(id, { type: 'user_shots', turn, shots })
        launch(compose({ ...body, items }))
      })
    return { turn, steered: false }
  }
  private async run(id: string, first: string, auto: boolean) {
    const turn = this.meta(id).turns
    const chat = this.chat(id)
    const state = newTurnMapState(turn, demoDir(id))
    chat.state = state
    const stallMs = this.deps.stallMs ?? 180_000
    const partialUsage: PartialUsage = new Map()
    let messageId = ''
    let result = {
      stopReason: 'error',
      error: { name: 'Error', message: 'Model stream ended before a result' },
    } as ReturnType<typeof sdkResult>
    let acquiredSlot = false
    try {
      if (this.slots >= (this.deps.maxActive ?? 3)) {
        this.deps.store.append(id, { type: 'waiting', turn })
        const acquired = await new Promise<boolean>((resolve) =>
          this.slotWaiters.set(id, resolve),
        )
        if (!acquired) throw new Error('Chat cancelled while waiting')
      } else this.slots++
      acquiredSlot = true
      let sessionId = this.meta(id).sdkSessionId ?? id
      let resume = this.meta(id).sdkSessionId !== null
      let prompt = first
      for (
        let attempt = 0;
        attempt < 2 && !chat.cancelled && !this.closed;
        attempt++
      ) {
        let resumeError = false
        let timer: ReturnType<typeof setTimeout> | undefined
        let toolsRunning = false
        let failStall!: (error: Error) => void
        const stalled = new Promise<never>((_, reject) => {
          failStall = reject
        })
        const progress = (busy = toolsRunning) => {
          toolsRunning = busy
          clearTimeout(timer)
          if (!busy)
            timer = setTimeout(() => {
              if (chat.cancelled || this.closed || chat.phase !== 'model')
                return
              const message = `Model stalled: no SDK progress for ${stallMs} ms`
              chat.modelError = message
              chat.phase = 'finalizing'
              this.deps.questions.cancelAll(id)
              failStall(new Error(message))
            }, stallMs)
        }
        try {
          const connected = this.connections.get(id)
          const q = this.deps.agent().open({
            ...(connected
              ? {
                  connection: connected.connection,
                  models: connected.models,
                }
              : {}),
            chatId: id,
            model: this.meta(id).model,
            effort: this.meta(id).effort,
            locale: this.meta(id).locale ?? 'fa',
            first: prompt,
            resume,
            sdkSessionId: sessionId,
            deps: this.toolDeps(),
            gate: (chatId) => {
              const gated = this.chat(chatId)
              return this.closed
                ? 'Tool gate: runner closed'
                : gated.cancelled || gated.modelError !== undefined
                  ? 'Tool gate: chat cancelled'
                  : gated.phase !== 'model'
                    ? 'Tool gate: turn has ended'
                    : null
            },
          })
          chat.query = q
          state.pending.add(q.firstUuid)
          q.onProgress = progress
          progress()
          const messages = q.messages()[Symbol.asyncIterator]()
          while (true) {
            const next = await Promise.race([messages.next(), stalled])
            if (next.done) break
            const m = next.value
            progress()
            if (!('parent_tool_use_id' in m && m.parent_tool_use_id)) {
              if (m.type === 'stream_event') {
                if (m.event.type === 'message_start') {
                  state.blocks.clear()
                  messageId = m.event.message.id
                  observeUsage(partialUsage, messageId, m.event.message.usage)
                } else if (m.event.type === 'message_delta') {
                  observeUsage(partialUsage, messageId, m.event.usage)
                }
              } else if (m.type === 'assistant') {
                observeUsage(partialUsage, m.message.id, m.message.usage)
              }
            }
            if (m.type === 'system' && m.subtype === 'init') {
              this.deps.store.update(id, { sdkSessionId: m.session_id })
              this.deps.metrics.record(id, {
                kind: 'cli',
                version: m.claude_code_version,
              })
              if (m.plugin_errors?.length)
                console.warn('SDK plugin errors', m.plugin_errors)
              // Without its docs the agent guesses, and nothing on the page says so.
              const down = m.mcp_servers?.filter(
                ({ status }) => status !== 'connected' && status !== 'pending',
              )
              if (down?.length) console.error('MCP servers not connected', down)
              if (this.deps.debugInit)
                console.log(
                  'sdk init',
                  JSON.stringify({
                    chat: id,
                    version: m.claude_code_version,
                    plugins: m.plugins,
                    mcp_servers: m.mcp_servers,
                    tools: m.tools,
                  }),
                )
            }
            if (m.type === 'system' && m.subtype === 'compact_boundary')
              chat.compactions++
            if (
              m.type === 'system' &&
              m.subtype === 'api_retry' &&
              m.error_status != null &&
              m.error_status >= 400 &&
              m.error_status < 500 &&
              m.error_status !== 408 &&
              m.error_status !== 429
            ) {
              chat.modelError = `Model request failed (HTTP ${m.error_status})`
              chat.phase = 'finalizing'
              this.deps.questions.cancelAll(id)
              await q.interrupt(2000)
              break
            }
            const events = mapSdkMessage(m, state)
            if (m.type === 'result')
              reconcileResultUsage(state, partialUsage, m.usage)
            const replay = replayUuid(m)
            if (replay) chat.steers.delete(replay)
            for (const e of events) {
              if (e.type === 'turn_end') {
                chat.phase = 'finalizing'
                result = sdkResult(m)
                break
              }
              this.deps.store.append(id, e)
              if (e.type === 'tool_end')
                this.deps.metrics.record(id, {
                  kind: 'tool',
                  turn,
                  name: e.name,
                })
            }
            if (m.type === 'result' && sdkResult(m).stopReason === 'error') {
              result = sdkResult(m)
              chat.phase = 'finalizing'
              break
            }
            if (events.some((e) => e.type === 'turn_end')) break
          }
          await messages.return?.()
          resumeError =
            q.resumeFailed || cannotResume(result.error?.message ?? '')
        } catch (error) {
          resumeError =
            chat.query?.resumeFailed === true ||
            cannotResume(error instanceof Error ? error.message : String(error))
          if (!resume || !resumeError || state.steps > 0) throw error
        } finally {
          clearTimeout(timer)
          if (chat.query) chat.query.onProgress = undefined
        }
        if (
          !resume ||
          !resumeError ||
          state.steps > 0 ||
          chat.cancelled ||
          this.closed
        )
          break
        await chat.query?.close().catch(() => {})
        chat.query = undefined
        sessionId = randomUUID()
        this.deps.store.update(id, { sdkSessionId: sessionId })
        resume = false
        prompt = `[note] the previous conversation is gone; the files in your folder are the current state\n\n${first}`
        state.pending.clear()
      }
    } catch (error) {
      result = {
        stopReason: 'error',
        error: {
          name: 'Error',
          message: error instanceof Error ? error.message : String(error),
        },
      }
    }
    foldPartialUsage(state, partialUsage)
    await this.finalize(
      id,
      turn,
      {
        ...result,
        usage: {
          inputTokens: state.inputTokens,
          outputTokens: state.outputTokens,
        },
        steps: state.steps,
      },
      auto,
      acquiredSlot,
    )
  }
  async close() {
    this.closed = true
    await Promise.allSettled(
      [...this.chats]
        .filter(([, chat]) => chat.active)
        .map(([id]) => this.cancel(id, false)),
    )
    for (const wake of this.slotWaiters.values()) wake(false)
    this.slotWaiters.clear()
  }
  /** Deletes a chat for good: stops its run, then removes its history, demo, snapshots and metrics. */
  async remove(id: string) {
    this.meta(id)
    const chat = this.chat(id)
    if (chat.active) {
      await this.cancel(id, false)
      await this.idle(id)
    }
    this.deps.store.remove(id)
    this.deps.metrics.remove(id)
    this.chats.delete(id)
    this.connections.delete(id)
    await Promise.all(
      [demoDir(id), dirname(snapshotDir(id, 0))].map((dir) =>
        rm(dir, { recursive: true, force: true }),
      ),
    )
  }
  async cancel(id: string, holdQueue = true) {
    this.meta(id)
    const chat = this.chat(id)
    chat.cancelled = true
    if (holdQueue) this.deps.store.update(id, { queueHeld: true })
    this.deps.questions.cancelAll(id)
    await chat.query?.interrupt(2000).catch(() => {})
    this.slotWaiters.get(id)?.(false)
    this.slotWaiters.delete(id)
  }
  private async finalize(
    id: string,
    turn: number,
    result: ReturnType<typeof sdkResult> & {
      usage?: { inputTokens: number; outputTokens: number }
      steps?: number
    },
    auto: boolean,
    acquiredSlot = false,
  ) {
    const { store, metrics } = this.deps
    const chat = this.chat(id)
    chat.phase = 'finalizing'
    const modelError = chat.modelError
    let follow: string | undefined
    try {
      if (modelError)
        result = {
          ...result,
          stopReason: 'error',
          error: { name: 'Error', message: modelError },
        }
      try {
        await this.files.snapshotTurn(demoDir(id), snapshotDir(id, turn))
      } catch (error) {
        result = {
          ...result,
          stopReason: 'error',
          error: {
            name: 'Error',
            message: error instanceof Error ? error.message : String(error),
          },
        }
      }
      try {
        const ctx = {
          id,
          turn,
          ok: result.stopReason === 'end_turn' && !chat.cancelled,
          store,
        }
        for (const e of await afterTurn(ctx)) store.append(id, e)
        await afterInputsTurn(ctx)
      } catch (error) {
        console.error('Turn hooks failed', error)
      }
      let checked: PreviewReport | undefined
      try {
        if (!chat.cancelled && result.stopReason === 'end_turn') {
          // A turn ends green only when every route is green: sweep again if anything was written
          // after the last sweep, or if the last report was red.
          const writes = chat.writes
          const sweep = chat.sweep
          if (sweep?.writes === writes && sweep.report.ok)
            checked = sweep.report
          else if (writes > 0 || chat.report?.ok === false)
            checked = await this.check(id, { sweep: true })
          if (!auto) {
            // Some models end a turn with «next, the list page» and no page: finish the plan.
            const plan = await planPointer(id, this.toolDeps())
            if (plan.startsWith('plan: next file'))
              follow = `The turn ended before the plan was finished. ${plan}.\nWrite the remaining files and mount every page in files/routes.tsx, then call mcp__sketch__check_preview and summarise.`
            else if (checked && !checked.ok)
              follow = `The preview still has errors:\n${reportErrorLines(
                checked,
              )
                .map((e) => '- ' + e)
                .join(
                  '\n',
                )}\nFix them, then call mcp__sketch__check_preview again.`
          }
        }
      } catch (error) {
        result = {
          ...result,
          stopReason: 'error',
          error: {
            name: 'Error',
            message: error instanceof Error ? error.message : String(error),
          },
        }
      }
      if (chat.cancelled && !modelError)
        result = { ...result, stopReason: 'cancelled', error: undefined }
      metrics.record(id, {
        kind: 'turn_end',
        turn,
        at: Date.now(),
        usage: result.usage,
        steps: result.steps ?? null,
        stopReason: result.stopReason,
      })
      store.append(id, {
        type: 'turn_end',
        turn,
        stopReason: result.stopReason,
        ...(result.error ? { error: result.error.message } : {}),
        previewOk: checked ? checked.ok : (chat.report?.ok ?? null),
      })
    } finally {
      try {
        const unconsumed = [...chat.steers.values()]
        if (unconsumed.length) {
          chat.shownSteers += unconsumed.length
          store.update(id, {
            pendingMessages: [...unconsumed, ...this.meta(id).pendingMessages],
          })
        }
      } finally {
        chat.steers.clear()
        chat.state = undefined
        await chat.query?.close().catch(() => {})
        chat.query = undefined
        if (acquiredSlot) {
          const next = this.slotWaiters.entries().next().value
          if (next) {
            this.slotWaiters.delete(next[0])
            next[1](true)
          } else this.slots--
        }
        chat.settle()
      }
    }
    if (this.meta(id).queueHeld && this.meta(id).pendingMessages.length)
      store.append(id, { type: 'waiting', turn: turn + 1 })
    if (this.startQueued(id)) return
    if (follow && !chat.cancelled) this.start(id, follow, true)
  }
  private async withLint<R extends PreviewReport>(
    id: string,
    report: R,
  ): Promise<R> {
    const design = await this.lint(demoDir(id))
    const linted = design.length
      ? {
          ...report,
          ok: false,
          buildErrors: [...report.buildErrors, ...design],
        }
      : report
    return applyWaivers(linted, this.meta(id).waivers ?? [])
  }
  // Checks of one chat run one at a time, so the last report stored is the last one that finished.
  async check(
    id: string,
    opts?: {
      view?: boolean
      route?: string
      sweep?: boolean
      static?: boolean
    },
  ) {
    this.meta(id)
    const chat = this.chat(id)
    const run = (chat.checks ?? Promise.resolve())
      .catch(() => {})
      .then(() => this.runCheck(id, opts))
    chat.checks = run
    try {
      return await run
    } finally {
      if (chat.checks === run) chat.checks = undefined
    }
  }
  private async runCheck(
    id: string,
    opts?: {
      view?: boolean
      route?: string
      sweep?: boolean
      static?: boolean
    },
  ) {
    const chat = this.chat(id)
    const writes = chat.writes
    let report: PreviewReport & { view?: PreviewView }
    try {
      if (opts?.static)
        report = {
          ok: true,
          empty: false,
          timedOut: false,
          buildErrors: [],
          consoleErrors: [],
          runtimeErrors: [],
        }
      else
        report = opts?.sweep
          ? await this.preview.sweepPreview(this.url(id), { view: opts.view })
          : await this.preview.checkPreview(this.url(id), opts)
    } catch (error) {
      report = {
        ok: false,
        empty: false,
        timedOut: false,
        buildErrors: [],
        consoleErrors: [],
        runtimeErrors: [
          `Preview check failed: ${error instanceof Error ? error.message : String(error)}`,
        ],
      }
    }
    report = await this.withLint(id, report)
    if (opts?.sweep) chat.sweep = { writes, report }
    // A write that landed while the page loaded makes this report describe files that are gone.
    // A lint-only report says nothing about the page, so it never replaces the last browser one.
    if (!opts?.static && chat.writes === writes) chat.report = report
    this.deps.metrics.record(id, {
      kind: 'preview',
      at: Date.now(),
      report,
      step: chat.state?.steps ?? null,
    })
    return report
  }
  async restore(id: string, turn: number) {
    if (this.running(id) || this.chat(id).reserved)
      throw new RunnerError('busy')
    this.chat(id).reserved = true
    try {
      if (!existsSync(snapshotDir(id, turn)))
        throw new RunnerError('no_snapshot')
      await this.files.restoreSnapshot(snapshotDir(id, turn), demoDir(id))
      this.deps.store.update(id, {
        restoredTurn: turn,
        pendingNote: `restored to turn ${turn}; continue from these files`,
      })
      this.chat(id).report = undefined
      this.deps.store.append(id, { type: 'restored', turn })
      this.unapprove(id)
    } finally {
      this.chat(id).reserved = false
    }
  }
  async manualEdit(
    id: string,
    e: { selection: SelectionRef; oldText: string; newText: string },
  ): Promise<ManualEditResult> {
    if (this.running(id) || this.chat(id).reserved)
      throw new RunnerError('busy')
    this.chat(id).reserved = true
    try {
      const result = await applyManualEdit({ demo: demoDir(id), ...e })
      if (!result.patched) return result
      const meta = this.meta(id),
        turn = meta.turns + 1
      await this.files.snapshotTurn(demoDir(id), snapshotDir(id, turn))
      this.deps.store.update(id, {
        turns: turn,
        restoredTurn: null,
      })
      this.chat(id).report = undefined
      this.deps.store.append(id, {
        type: 'manual_edit',
        turn,
        file: result.file,
        oldText: e.oldText,
        newText: e.newText,
      })
      this.unapprove(id)
      return { patched: true, file: result.file, turn }
    } finally {
      this.chat(id).reserved = false
    }
  }
  async approve(id: string): Promise<ApproveResult> {
    if (this.running(id) || this.chat(id).reserved)
      throw new RunnerError('busy')
    this.chat(id).reserved = true
    try {
      const meta = this.meta(id),
        shots = join(chatDir(id), 'shots')
      await mkdir(shots, { recursive: true })
      await this.preview.screenshotPreview(
        this.url(id),
        join(shots, 'final.png'),
      )
      const events = this.deps.store.events(id)
      const { summaryPath, approvedAt } = await writeApprovalSummary({
        demo: demoDir(id),
        events,
        meta,
        screenshot: relative(demoDir(id), join(shots, 'final.png')),
        listFiles: this.files.listDemoFiles,
        sections: (sources) =>
          [agreementSummary(events), inputsSummary(id, sources)].filter(
            Boolean,
          ),
      })
      this.deps.store.update(id, { approvedAt })
      this.deps.store.append(id, { type: 'approved' })
      this.deps.metrics.record(id, { kind: 'approved', at: approvedAt })
      return { summaryPath }
    } finally {
      this.chat(id).reserved = false
    }
  }
}
