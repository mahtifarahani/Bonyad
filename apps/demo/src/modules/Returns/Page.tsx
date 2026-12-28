import { useCallback, useState } from 'react'

import { outsideOverlay } from '@bonyad/ravand/app'
import { showModal } from '@bonyad/ravand/dialog'
import { CreateButton, PageLayout } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { useIsMobile } from '@bonyad/ui/hooks/use-mobile'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@bonyad/ui/resizable'
import { useHotkey } from '@tanstack/react-hotkeys'
import { useQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'

import { useDemoRole } from '@/modules/Panel/auth'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { returnsQuery } from './api'
import { ApproveReturnDialog } from './components/ApproveReturnDialog'
import { RejectReturnDialog } from './components/RejectReturnDialog'
import { ReturnContextPane } from './components/ReturnContextPane'
import { ReturnDetailPane } from './components/ReturnDetailPane'
import { ReturnQueuePane } from './components/ReturnQueuePane'
import { getReturnsMessages } from './messages'
import type { ReturnRequest } from './types'

const route = getRouteApi('/(app)/returns/')
const EMPTY_RETURNS: ReturnRequest[] = []

/** Three-pane work queue for return requests: oldest-first queue, open request, and customer/order context. */
export function ReturnsPage() {
  const { locale } = useDemoLocale()
  const t = getReturnsMessages(locale)
  useDemoRole()
  const can = useCan()
  const canWrite = can('returns.write')
  const isMobile = useIsMobile()

  const search = route.useSearch()
  const navigate = route.useNavigate()
  const tab = search.tab ?? 'queue'
  const [mobileShowContext, setMobileShowContext] = useState(false)

  const query = useQuery(returnsQuery(tab))
  const items = query.data?.items ?? EMPTY_RETURNS

  // On desktop, auto-pick the oldest waiting item if the URL has no `id`.
  // On a phone, empty `id` shows the queue screen.
  const selectedItem = search.id
    ? (items.find((item) => item.id === search.id) ??
      (isMobile ? undefined : items[0]))
    : isMobile
      ? undefined
      : items[0]

  const selectId = useCallback(
    (id: string | undefined) => {
      setMobileShowContext(false)
      void navigate({
        search: (prev) => ({ ...prev, id }),
        replace: true,
      })
    },
    [navigate],
  )

  const handleTabChange = useCallback(
    (next: 'queue' | 'done') => {
      setMobileShowContext(false)
      void navigate({
        search: () => ({ tab: next === 'queue' ? undefined : next }),
        replace: true,
      })
    },
    [navigate],
  )

  const moveBy = useCallback(
    (delta: number) => {
      if (items.length === 0) return
      const currentIndex = selectedItem
        ? items.findIndex((item) => item.id === selectedItem.id)
        : -1
      const nextIndex =
        currentIndex === -1
          ? 0
          : Math.min(items.length - 1, Math.max(0, currentIndex + delta))
      selectId(items[nextIndex].id)
    },
    [items, selectedItem, selectId],
  )

  const advanceAfterAction = useCallback(
    (actedId: string) => {
      const idx = items.findIndex((item) => item.id === actedId)
      const remaining = items.filter((item) => item.id !== actedId)
      const next = remaining[idx] ?? remaining[idx - 1]
      selectId(next?.id)
    },
    [items, selectId],
  )

  const openApprove = useCallback(
    (item: ReturnRequest) => {
      void showModal(ApproveReturnDialog, {
        request: item,
        onDone: () => advanceAfterAction(item.id),
      })
    },
    [advanceAfterAction],
  )

  const openReject = useCallback(
    (item: ReturnRequest) => {
      void showModal(RejectReturnDialog, {
        request: item,
        onDone: () => advanceAfterAction(item.id),
      })
    },
    [advanceAfterAction],
  )

  useHotkey('J', () => moveBy(1), {
    enabled: () => items.length > 0 && outsideOverlay(),
    meta: { name: t.hotkeys.next },
  })
  useHotkey('K', () => moveBy(-1), {
    enabled: () => items.length > 0 && outsideOverlay(),
    meta: { name: t.hotkeys.prev },
  })
  useHotkey(
    'A',
    () => {
      if (selectedItem && selectedItem.status === 'pending') {
        openApprove(selectedItem)
      }
    },
    {
      enabled: () =>
        canWrite && selectedItem?.status === 'pending' && outsideOverlay(),
      meta: { name: t.hotkeys.approve },
    },
  )
  useHotkey(
    'R',
    () => {
      if (selectedItem && selectedItem.status === 'pending') {
        openReject(selectedItem)
      }
    },
    {
      enabled: () =>
        canWrite && selectedItem?.status === 'pending' && outsideOverlay(),
      meta: { name: t.hotkeys.reject },
    },
  )

  const newReturn = canWrite && (
    <CreateButton render={<Link to="/returns/new" />}>
      {t.newReturn}
    </CreateButton>
  )

  if (isMobile) {
    return (
      <PageLayout description={t.description} actions={newReturn}>
        <div className="flex h-[calc(100dvh-16rem)] min-h-[460px] flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
          {!selectedItem ? (
            <ReturnQueuePane
              tab={tab}
              onTabChange={handleTabChange}
              counts={query.data?.counts}
              items={items}
              selectedId={search.id}
              onSelect={(id) => selectId(id)}
              isPending={query.isPending}
              isError={query.isError}
              error={query.error}
              onRetry={() => void query.refetch()}
            />
          ) : mobileShowContext ? (
            <ReturnContextPane
              request={selectedItem}
              isPending={query.isPending}
              onMobileBack={() => setMobileShowContext(false)}
            />
          ) : (
            <ReturnDetailPane
              request={selectedItem}
              isPending={query.isPending}
              canWrite={canWrite}
              onApprove={openApprove}
              onReject={openReject}
              onMobileBack={() => selectId(undefined)}
              onMobileShowContext={() => setMobileShowContext(true)}
            />
          )}
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout description={t.description} actions={newReturn}>
      <div className="h-[calc(100dvh-13.5rem)] min-h-[540px] overflow-hidden rounded-xl border bg-card shadow-sm">
        <ResizablePanelGroup orientation="horizontal" aria-label={t.panes}>
          <ResizablePanel defaultSize="28%" minSize="20%">
            <ReturnQueuePane
              tab={tab}
              onTabChange={handleTabChange}
              counts={query.data?.counts}
              items={items}
              selectedId={selectedItem?.id}
              onSelect={(id) => selectId(id)}
              isPending={query.isPending}
              isError={query.isError}
              error={query.error}
              onRetry={() => void query.refetch()}
            />
          </ResizablePanel>
          <ResizableHandle withHandle aria-label={t.resizeQueue} />
          <ResizablePanel defaultSize="44%" minSize="30%">
            <ReturnDetailPane
              request={selectedItem}
              isPending={query.isPending}
              canWrite={canWrite}
              onApprove={openApprove}
              onReject={openReject}
            />
          </ResizablePanel>
          <ResizableHandle withHandle aria-label={t.resizeContext} />
          <ResizablePanel defaultSize="28%" minSize="20%">
            <ReturnContextPane
              request={selectedItem}
              isPending={query.isPending}
            />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </PageLayout>
  )
}
