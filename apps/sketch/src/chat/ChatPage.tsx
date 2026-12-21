// Portions derived from vercel-labs/fx0 (Apache-2.0), modified for sketch.
import type { ConfigResponse } from '../../shared/protocol.ts'
import type { ChatEntry } from './chat-state'

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  Navigate,
  useNavigate,
  useParams,
  useSearch,
} from '@tanstack/react-router'
import { toast } from 'sonner'

import { NEW_CHAT_EVENT } from '@/frame/frame'
import { api } from '@/lib/api'
import { useRegisterCommands } from '@/lib/commands'
import { effectiveDefaults, useModelDefaults } from '@/lib/prefs'
import { SHORTCUTS } from '@/lib/shortcuts'
import { useModels } from '@/lib/use-models'
import { useRefreshOnRunChange, useSessionList } from '@/lib/use-session-list'
import { EmptyState } from '@/components/EmptyState/EmptyState'
import { Skeleton } from '@bonyad/ui/skeleton'

import { AttachButton } from './AttachButton'
import { pendingQuestion, runState } from './chat-state'
import { ChatHeader } from './ChatHeader'
import { ChatSplit } from './ChatSplit'
import { createDraft, DraftComposer } from './DraftComposer'
import { ModelPickers } from './ModelChips'
import { QuestionCard } from './QuestionCard'
import { RunAnnouncer } from './RunAnnouncer'
import { SentItemsContext } from './sent-items'
import { SidePanelProvider, useSidePanel } from './side-panel-state'
import { SidePanel } from './SidePanel'
import { StartScreen } from './StartScreen'
import { Transcript } from './Transcript'
import { useAttachments } from './use-attachments'
import { useChatEvents } from './use-chat-events'
import { useTray } from './use-tray'
import { tx } from '@/lib/i18n'

export default function ChatPage() {
  const id = useParams({ strict: false }).id ?? null
  return (
    <SidePanelProvider chatId={id} available={id !== null}>
      <ChatContent id={id} />
    </SidePanelProvider>
  )
}

function ChatContent({ id }: { id: string | null }) {
  const navigate = useNavigate()
  const legacyId = useSearch({
    strict: false,
    select: (search) => (search as { s?: unknown }).s,
  })
  const sessionList = useSessionList()
  const { all: sessions, status, refresh, patch } = sessionList
  const models = useModels()
  const defaults = useModelDefaults()
  const [chosen, setChosen] = useState<ReturnType<typeof effectiveDefaults>>()
  const selection =
    chosen ??
    (models.models && models.defaultId
      ? effectiveDefaults(models.models, models.defaultId, defaults)
      : undefined)
  const [config, setConfig] = useState<ConfigResponse>()
  const [notice, setNotice] = useState('')
  // The draft lives outside this component so a keystroke re-renders only the composer.
  const [draftStore] = useState(createDraft)
  const setDraft = draftStore.set
  const hasDraft = useSyncExternalStore(
    draftStore.subscribe,
    () => draftStore.get().trim() !== '',
  )
  const [draftId, setDraftId] = useState<string | null>(null)
  const savedDraftId = useRef<string | null>(null)
  const creating = useRef<Promise<string> | null>(null)
  const [isCreating, setCreating] = useState(false)
  const generation = useRef(0)
  const section = useRef<HTMLDivElement>(null)
  const events = useChatEvents(id)
  const current = sessions.find((s) => s.id === id)
  const panel = useSidePanel()
  const running = events.activeTurn !== null
  const state = runState(
    events.lastSeq === 0 ? { ...events, connected: true } : events,
  )
  const timing = events.timing
  const startedAt =
    events.activeTurn !== null
      ? (timing.get(events.activeTurn)?.startedAt ?? null)
      : null
  const lastRunAt =
    Array.from(timing.values()).findLast((turn) => turn.endedAt !== null)
      ?.endedAt ??
    current?.lastRunAt ??
    null
  const lastEnd = events.entries.findLast((entry) => entry.type === 'divider')
  const rename = async (next: string) => {
    if (!id || !current) return
    patch(id, { title: next })
    try {
      patch(id, await api.rename(id, next))
    } catch {
      patch(id, { title: current.title })
      toast.error(
        tx(
          'تغییر نام انجام نشد. دوباره تلاش کنید.',
          'Renaming failed. Try again.',
        ),
        {
          duration: 6000,
          closeButton: true,
        },
      )
    }
  }
  const tray = useTray(id, { running, headTurn: events.headTurn, events })
  const ensureSession = (): Promise<string> => {
    if (id) return Promise.resolve(id)
    if (savedDraftId.current) return Promise.resolve(savedDraftId.current)
    if (!creating.current) {
      const version = generation.current
      setCreating(true)
      creating.current = api
        .create(selection?.model, selection?.effort)
        .then((session) => {
          if (version !== generation.current) throw new Error('draft abandoned')
          savedDraftId.current = session.id
          setDraftId(session.id)
          return session.id
        })
        .catch((error) => {
          if (version === generation.current)
            setNotice(
              tx(
                'ساخت گفتگو انجام نشد. دوباره تلاش کنید.',
                'Could not create the chat. Try again.',
              ),
            )
          throw error
        })
        .finally(() => {
          if (version === generation.current) {
            creating.current = null
            setCreating(false)
          }
        })
    }
    return creating.current
  }
  const hidden = useMemo(
    () =>
      new Set(
        [
          ...tray.items,
          ...events.entries.flatMap((entry) =>
            entry.type === 'user' ? (entry.items ?? []) : [],
          ),
        ].flatMap((item) => item.shot?.attachment ?? []),
      ),
    [tray.items, events.entries],
  )
  const files = useAttachments(id ?? draftId, {
    running,
    ensureId: ensureSession,
    hidden,
  })
  const tiles = [
    ...tray.chips.map((chip) =>
      chip.onOpen
        ? {
            ...chip,
            onOpen: () => {
              panel.show('preview')
              chip.onOpen!()
            },
          }
        : chip,
    ),
    ...files.chips,
  ]
  const pending = pendingQuestion(events.entries)
  const blockedReason = pending
    ? tx('ابتدا به پرسش بالا پاسخ دهید.', 'Answer the question above first.')
    : undefined
  useRefreshOnRunChange({
    activeTurn: events.activeTurn,
    endedTurns: events.endedTurns.length,
    approved: events.approved,
    restored: events.restored,
  })
  useEffect(() => {
    void api
      .config()
      .then(setConfig)
      .catch(() => {})
  }, [])
  // A chat that is not in the list gets one fresh look before it counts as missing.
  const [checked, setChecked] = useState<{ id: string; at: number } | null>(
    null,
  )
  if (id && !current && status === 'ready' && checked?.id !== id)
    setChecked({ id, at: sessionList.updatedAt })
  useEffect(() => {
    if (checked) refresh()
  }, [checked, refresh])
  const landing = useRef<{ id: string; resolve(): void } | null>(null)
  useLayoutEffect(() => {
    if (id && landing.current?.id === id) {
      landing.current.resolve()
      landing.current = null
    }
  }, [id])
  const focus = () => section.current?.querySelector('textarea')?.focus()
  const resetDraft = useCallback(() => {
    generation.current++
    creating.current = null
    savedDraftId.current = null
    setDraftId(null)
    setCreating(false)
    setDraft('')
  }, [setDraft])
  // Another chat drops the notice.
  const [noticeFor, setNoticeFor] = useState(id)
  if (noticeFor !== id) {
    setNoticeFor(id)
    setNotice('')
  }
  useEffect(() => {
    if (id !== savedDraftId.current) resetDraft()
    if (!id) focus()
  }, [id, resetDraft])
  useEffect(() => {
    const reset = () => {
      resetDraft()
      setNotice('')
      setChosen(undefined)
      focus()
    }
    window.addEventListener(NEW_CHAT_EVENT, reset)
    return () => window.removeEventListener(NEW_CHAT_EVENT, reset)
  }, [resetDraft])
  useRegisterCommands(
    id && panel.canSelect
      ? [
          {
            id: 'selectMode',
            group: 'actions',
            label: tray.selecting
              ? tx('پایان حالت انتخاب', 'Exit selection mode')
              : tx('حالت انتخاب', 'Selection mode'),
            icon: 'select',
            shortcut: SHORTCUTS.selectMode,
            run: () => tray.setSelecting(!tray.selecting),
          },
        ]
      : [],
  )
  const action = (promise: Promise<unknown>) => {
    void promise.catch(() =>
      setNotice(
        tx(
          'عملیات انجام نشد. دوباره تلاش کنید.',
          'The action failed. Try again.',
        ),
      ),
    )
  }
  // Typing re-renders this page; stable props let the memoized transcript skip it.
  const latest = useRef({ panel, tray, entries: events.entries })
  useLayoutEffect(() => {
    latest.current = { panel, tray, entries: events.entries }
  })
  const onRetry = useCallback(
    async (turn: number) => {
      const user = latest.current.entries.findLast(
        (entry): entry is Extract<ChatEntry, { type: 'user' }> =>
          entry.type === 'user' && entry.turn === turn && !entry.steered,
      )
      if (!user) throw new Error('No message to retry')
      await api.send(id!, {
        text: user.text,
        ...(user.items?.length ? { items: user.items } : {}),
      })
    },
    [id],
  )
  const onRestore = useCallback((turn: number) => api.restore(id!, turn), [id])
  const onOpenPreview = useCallback(
    () => latest.current.panel.show('preview'),
    [],
  )
  const shotUrl = useCallback((file: string) => api.url.shot(id!, file), [id])
  const sentItems = useMemo(
    () => ({
      chatId: id!,
      headTurn: events.headTurn,
      open: (...args: Parameters<typeof tray.showSent>) => {
        latest.current.panel.show('preview')
        latest.current.tray.showSent(...args)
      },
    }),
    [id, events.headTurn],
  )
  const send = async (text: string) => {
    const version = generation.current
    const submitted = draftStore.get()
    setNotice('')
    const chatId = await ensureSession()
    try {
      const items = tray.items
      const attached = files.pending
      const result = await api.send(chatId, {
        text,
        ...(items.length ? { items } : {}),
        ...(attached.length ? { attachments: attached } : {}),
      })
      files.markSent(attached)
      if (version !== generation.current) return
      if (!id) {
        refresh()
        // Hold the draft until the route commits, so the start screen never shows an empty box.
        const landed = new Promise<void>((resolve) => {
          landing.current = { id: chatId, resolve }
          setTimeout(resolve, 1000)
        })
        void navigate({ to: '/c/' + chatId })
        await landed
      }
      setDraft((value) => (value === submitted ? '' : value))
      tray.clear({ keepFiles: true })
      files.refresh()
      if (result.steered)
        toast.info(
          tx(
            'پیام به کار در جریان اضافه شد',
            'Message added to the running work',
          ),
        )
    } catch (error) {
      if (version === generation.current)
        setNotice(tx('ارسال پیام انجام نشد.', 'Sending the message failed.'))
      throw error
    }
  }
  if (id === null && typeof legacyId === 'string' && legacyId)
    return <Navigate replace to={'/c/' + legacyId} />
  const missing =
    id &&
    !current &&
    status === 'ready' &&
    checked?.id === id &&
    sessionList.updatedAt > checked.at
  if (missing)
    return (
      <div className="grid h-full place-items-center pb-[10vh]">
        <EmptyState
          title={tx('این گفتگو پیدا نشد.', 'Chat not found.')}
          action={{
            label: tx('گفتگوی تازه', 'New chat'),
            onClick: () => navigate({ to: '/' }),
          }}
        />
      </div>
    )
  const locked = draftId !== null || isCreating
  return (
    <div ref={section} className="h-full min-w-0 overflow-hidden text-sm">
      <ChatSplit
        main={
          <section
            aria-label={
              id ? tx('گفتگو', 'Chat') : tx('شروع گفتگو', 'Start a chat')
            }
            data-testid={!id ? 'start-screen' : undefined}
            className="relative flex h-full min-w-0 flex-col"
            {...files.dropProps}
          >
            <StartScreen
              active={!id}
              resource={sessionList}
              onSuggestion={(text) => {
                setDraft(text)
                const field = section.current?.querySelector('textarea')
                field?.focus()
                field?.setSelectionRange(text.length, text.length)
              }}
            >
              {id && (
                <>
                  <ChatHeader
                    key={id}
                    session={current}
                    runState={state}
                    startedAt={startedAt}
                    turns={current?.turns ?? timing.size}
                    lastRunAt={lastRunAt}
                    approved={events.approved}
                    canApprove={
                      !running &&
                      events.endedTurns.length > 0 &&
                      lastEnd?.stopReason !== 'error'
                    }
                    onApprove={() => api.approve(id).then(() => {})}
                    onRename={rename}
                  />
                  <RunAnnouncer
                    key={'announcer-' + id}
                    state={state}
                    chatId={id}
                    cancelled={lastEnd?.stopReason === 'cancelled'}
                  />
                </>
              )}
              {id && (
                <div className="relative flex min-h-0 flex-1 flex-col">
                  {!events.opened && events.lastSeq === 0 ? (
                    <div
                      className="chat-column flex w-full flex-col gap-6 py-6"
                      aria-label={tx('در حال دریافت گفتگو…', 'Loading chat…')}
                    >
                      <Skeleton className="ms-auto h-16 w-2/3" />
                      <Skeleton className="h-24 w-5/6" />
                      <Skeleton className="h-12 w-1/2" />
                    </div>
                  ) : (
                    <SentItemsContext value={sentItems}>
                      <Transcript
                        chatId={id}
                        state={events}
                        onRestore={onRestore}
                        onRetry={onRetry}
                        onOpenPreview={onOpenPreview}
                        shotUrl={shotUrl}
                      />
                    </SentItemsContext>
                  )}
                </div>
              )}
              {notice && (
                <div
                  role="alert"
                  className="px-4 pb-2 text-sm text-destructive"
                >
                  {notice}
                </div>
              )}
              {id && pending && (
                <div className="overflow-x-hidden [scrollbar-gutter:stable_both-edges]">
                  <div className="chat-column w-full pt-2">
                    <QuestionCard
                      key={pending.qid}
                      entry={pending}
                      onAnswer={(qid, answers) => api.answer(id, qid, answers)}
                    />
                  </div>
                </div>
              )}
              <DraftComposer
                store={draftStore}
                variant={id ? 'docked' : 'start'}
                dragging={files.dragging}
                running={running}
                chips={tiles}
                allowEmpty={tray.items.length > 0 || files.pending.length > 0}
                blockedReason={blockedReason}
                toolbar={<AttachButton onFiles={files.onFiles} />}
                onPaste={files.onPaste}
                pickers={
                  <ModelPickers
                    status={models.status}
                    models={models.models}
                    selection={selection}
                    locked={locked}
                    onChange={setChosen}
                  />
                }
                select={{
                  pressed: tray.selecting,
                  disabled: !panel.canSelect,
                  onToggle: () => tray.setSelecting(!tray.selecting),
                }}
                onSend={send}
                onStop={id ? () => action(api.cancel(id)) : undefined}
              />
            </StartScreen>
          </section>
        }
        panel={
          id && (
            <SidePanel
              chatId={id}
              running={running}
              events={events}
              tray={tray}
              onCheck={() => api.check(id)}
              sender={{
                disabled:
                  !hasDraft && !tray.items.length && !files.pending.length,
                run: () => void send(draftStore.get()).catch(() => {}),
              }}
              url={`${config?.previewOrigin || ''}/demo/${encodeURIComponent(id)}`}
              visible={running || events.endedTurns.length > 0}
            />
          )
        }
      />
    </div>
  )
}
