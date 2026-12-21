import type { ReactNode } from 'react'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useDefaultLayout, usePanelRef } from 'react-resizable-panels'

import { readPref, writePref } from '@/lib/prefs'
import { cn } from 'tailwind-variants'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@bonyad/ui/resizable'

import { useSidePanel } from './side-panel-state'
import { IS_FA, DIR, tx } from '@/lib/i18n'

const DEFAULT_CHAT_WIDTH = 420
const panelIds = ['side', 'main']
const storage = { getItem: readPref, setItem: writePref }

export function ChatSplit({
  main,
  panel,
}: {
  main: ReactNode
  panel: ReactNode
}) {
  const { open, instant, setOpen } = useSidePanel()
  const sideRef = usePanelRef()
  const mainRef = usePanelRef()
  const [collapsed, setCollapsed] = useState(!open)
  const [dragging, setDragging] = useState(false)
  const resetting = useRef(false)
  const openRef = useRef(open)
  useLayoutEffect(() => {
    openRef.current = open
  })
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: 'sketch.split',
    storage,
    panelIds,
    onlySaveAfterUserInteractions: true,
  })

  const [collapsedFor, setCollapsedFor] = useState(open)
  if (collapsedFor !== open) {
    setCollapsedFor(open)
    setCollapsed(!open)
  }
  useLayoutEffect(() => {
    if (open) sideRef.current?.expand()
    else sideRef.current?.collapse()
  }, [open, sideRef])

  useEffect(() => {
    if (!dragging) return
    const stop = () => setDragging(false)
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
    window.addEventListener('blur', stop)
    return () => {
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('pointercancel', stop)
      window.removeEventListener('blur', stop)
    }
  }, [dragging])

  return (
    <ResizablePanelGroup
      orientation="horizontal"
      dir="ltr"
      defaultLayout={defaultLayout}
      onLayoutChanged={(layout, meta) => {
        onLayoutChanged(
          layout,
          resetting.current ? { ...meta, isUserInteraction: true } : meta,
        )
        resetting.current = false
      }}
      className={
        dragging || collapsed ? '[&_iframe]:pointer-events-none' : undefined
      }
    >
      {IS_FA ? (
        <>
          <ResizablePanel
            id="side"
            panelRef={sideRef}
            minSize="400px"
            collapsible
            collapsedSize="0%"
            onResize={(size) => {
              if (!openRef.current && size.asPercentage > 0) {
                sideRef.current?.collapse()
                return
              }
              setCollapsed(size.asPercentage === 0)
              if (size.asPercentage === 0 && dragging)
                setOpen(false, { instant: true })
            }}
          >
            <div
              dir={DIR}
              data-slot="split-pane"
              inert={collapsed}
              className={cn(
                'h-full min-w-0',
                open && !instant && 'animate-in fade-in duration-150',
              )}
              style={{ visibility: collapsed ? 'hidden' : 'visible' }}
            >
              {panel}
            </div>
          </ResizablePanel>
          <ResizableHandle
            aria-label={tx('تغییر اندازهٔ پیش‌نمایش', 'Resize the preview')}
            data-testid="split-handle"
            disabled={collapsed}
            disableDoubleClick
            className={collapsed ? 'invisible w-0' : 'z-10'}
            onPointerDownCapture={() => setDragging(true)}
            onDoubleClick={() => {
              if (
                !mainRef.current ||
                Math.abs(
                  mainRef.current.getSize().inPixels - DEFAULT_CHAT_WIDTH,
                ) < 0.5
              )
                return
              // The imperative resize is still a user-driven reset.
              resetting.current = true
              mainRef.current.resize(`${DEFAULT_CHAT_WIDTH}px`)
            }}
          />
          <ResizablePanel
            id="main"
            panelRef={mainRef}
            defaultSize={`${DEFAULT_CHAT_WIDTH}px`}
            minSize="360px"
            groupResizeBehavior="preserve-pixel-size"
          >
            <div
              dir={DIR}
              data-side-panel={open ? 'open' : 'closed'}
              className="h-full w-full min-w-0"
            >
              {main}
            </div>
          </ResizablePanel>
        </>
      ) : (
        <>
          <ResizablePanel
            id="main"
            panelRef={mainRef}
            defaultSize={`${DEFAULT_CHAT_WIDTH}px`}
            minSize="360px"
            groupResizeBehavior="preserve-pixel-size"
          >
            <div
              dir={DIR}
              data-side-panel={open ? 'open' : 'closed'}
              className="h-full w-full min-w-0"
            >
              {main}
            </div>
          </ResizablePanel>
          <ResizableHandle
            aria-label={tx('تغییر اندازهٔ پیش‌نمایش', 'Resize the preview')}
            data-testid="split-handle"
            disabled={collapsed}
            disableDoubleClick
            className={collapsed ? 'invisible w-0' : 'z-10'}
            onPointerDownCapture={() => setDragging(true)}
            onDoubleClick={() => {
              if (
                !mainRef.current ||
                Math.abs(
                  mainRef.current.getSize().inPixels - DEFAULT_CHAT_WIDTH,
                ) < 0.5
              )
                return
              // The imperative resize is still a user-driven reset.
              resetting.current = true
              mainRef.current.resize(`${DEFAULT_CHAT_WIDTH}px`)
            }}
          />
          <ResizablePanel
            id="side"
            panelRef={sideRef}
            minSize="400px"
            collapsible
            collapsedSize="0%"
            onResize={(size) => {
              if (!openRef.current && size.asPercentage > 0) {
                sideRef.current?.collapse()
                return
              }
              setCollapsed(size.asPercentage === 0)
              if (size.asPercentage === 0 && dragging)
                setOpen(false, { instant: true })
            }}
          >
            <div
              dir={DIR}
              data-slot="split-pane"
              inert={collapsed}
              className={cn(
                'h-full min-w-0',
                open && !instant && 'animate-in fade-in duration-150',
              )}
              style={{ visibility: collapsed ? 'hidden' : 'visible' }}
            >
              {panel}
            </div>
          </ResizablePanel>
        </>
      )}
    </ResizablePanelGroup>
  )
}
