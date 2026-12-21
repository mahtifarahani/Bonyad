import type { PreviewReport } from '../../shared/protocol'
import type { useChatEvents } from './use-chat-events'
import type { useTray } from './use-tray'

import { useEffect, useState } from 'react'

import { formatNumber } from '@/lib/intl'
import { Badge } from '@bonyad/ui/badge'
import { IconButton } from '@/components/IconButton/IconButton'
import { Spinner } from '@bonyad/ui/spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@bonyad/ui/tabs'

import { ActivityFeed } from './ActivityFeed'
import { PreviewPane } from './PreviewPane'
import { useSidePanel } from './side-panel-state'
import { useBeforeSlot } from './use-before-slot'
import { VersionRestoreDialog, VersionsTab } from './VersionsTab'
import { tx } from '@/lib/i18n'

type SidePanelProps = {
  chatId: string
  url: string
  visible: boolean
  running: boolean
  events: ReturnType<typeof useChatEvents>
  tray: ReturnType<typeof useTray>
  onCheck(): Promise<PreviewReport>
  sender: { disabled: boolean; run(): void }
}

export function SidePanel({
  chatId,
  url,
  visible,
  running,
  events,
  tray,
  onCheck,
  sender,
}: SidePanelProps) {
  const { open, tab, setTab, setOpen, setCanSelect } = useSidePanel()
  const active = open && tab === 'preview'
  const [restoreTurn, setRestoreTurn] = useState<number | null>(null)
  const [restoreFor, setRestoreFor] = useState(chatId)
  if (restoreFor !== chatId) {
    setRestoreFor(chatId)
    setRestoreTurn(null)
  }
  const slot = useBeforeSlot(chatId, {
    running,
    turnStart: tray.turnStart,
    restored: events.restored,
  })
  const canSelect = visible && slot.shown === null && active
  useEffect(() => {
    setCanSelect(canSelect)
    return () => setCanSelect(false)
  }, [canSelect, setCanSelect])
  const { setSelecting } = tray
  useEffect(() => {
    if (tab !== 'preview') setSelecting(false)
  }, [tab, setSelecting])
  return (
    <aside
      aria-label={tx('پنل کناری', 'Side panel')}
      data-testid="side-panel"
      className="flex h-full min-h-0 min-w-0 flex-col bg-sidebar"
    >
      <Tabs
        value={tab}
        onValueChange={(value) => {
          if (
            value === 'preview' ||
            value === 'activity' ||
            value === 'versions'
          )
            setTab(value)
        }}
        className="min-h-0 flex-1 gap-0"
      >
        <div className="flex h-(--h-header) shrink-0 items-center justify-between gap-4 border-b border-border bg-card/85 px-3 backdrop-blur-sm">
          <TabsList variant="line" aria-label={tx('پنل کناری', 'Side panel')}>
            <TabsTrigger value="preview">
              {tx('پیش‌نمایش', 'Preview')}
            </TabsTrigger>
            <TabsTrigger value="activity">
              {tx('فعالیت', 'Activity')}
              {running && <Spinner className="size-3" aria-hidden="true" />}
            </TabsTrigger>
            <TabsTrigger value="versions">
              {tx('نسخه‌ها', 'Versions')}
              {events.endedTurns.length > 0 && (
                <Badge variant="secondary">
                  {formatNumber(events.endedTurns.length)}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
          <IconButton
            icon="x"
            iconSize={18}
            size="sm"
            label={tx('بستن پنل', 'Close panel')}
            onClick={() => setOpen(false)}
          />
        </div>
        <TabsContent
          value="preview"
          keepMounted
          className="flex min-h-0 min-w-0 flex-col data-[hidden]:hidden"
        >
          <PreviewPane
            key={chatId}
            chatId={chatId}
            url={url}
            visible={visible}
            running={running}
            headTurn={events.headTurn}
            restored={events.restored}
            writes={events.writes}
            edits={events.edits}
            lastEnd={events.lastEnd}
            tray={tray}
            sender={sender}
            onCheck={onCheck}
            slot={slot}
            active={active}
            canSelect={canSelect}
            onRestore={setRestoreTurn}
          />
        </TabsContent>
        <TabsContent
          value="activity"
          keepMounted
          className="flex min-h-0 flex-col overflow-hidden data-[hidden]:hidden"
        >
          <ActivityFeed
            entries={events.entries}
            activeTurn={events.activeTurn}
          />
        </TabsContent>
        <TabsContent
          value="versions"
          keepMounted
          className="flex min-h-0 flex-col overflow-hidden data-[hidden]:hidden"
        >
          <VersionsTab
            key={chatId}
            chatId={chatId}
            running={running}
            events={events}
            slot={slot}
            onRestore={setRestoreTurn}
          />
        </TabsContent>
      </Tabs>
      <VersionRestoreDialog
        key={chatId}
        chatId={chatId}
        turn={restoreTurn}
        running={running}
        slot={slot}
        trayCount={tray.items.length}
        onClose={() => setRestoreTurn(null)}
      />
    </aside>
  )
}
