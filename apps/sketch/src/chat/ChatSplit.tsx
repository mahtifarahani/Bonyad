import type { ReactNode } from 'react'

import { createResizableController } from '@ui-sdk/react/resizable'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { readPref, writePref } from '@/lib/prefs'
import { cn } from 'tailwind-variants'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@bonyad/ui/resizable'

import { useSidePanel } from './side-panel-state'
import { tx } from '@/lib/i18n'

const DEFAULT_CHAT_WIDTH = 420
const WIDTH_PREF = 'sketch.chat-width'
const CHAT = 'split-chat'
const SIDE = 'split-side'

const savedWidth = () => {
  const width = Number(readPref(WIDTH_PREF))
  return width > 0 ? width : DEFAULT_CHAT_WIDTH
}

/** The chat, a pixel width the person chose, beside the side panel, which takes the rest. */
export function ChatSplit({
  main,
  panel,
}: {
  main: ReactNode
  panel: ReactNode
}) {
  const { open, instant, setOpen } = useSidePanel()
  const [split] = useState(createResizableController)
  const [initialWidth] = useState(savedWidth)
  const chatWidth = useRef(initialWidth)
  const group = useRef<HTMLDivElement>(null)
  const chat = useRef<HTMLDivElement>(null)

  const fit = useCallback(() => {
    if (open) {
      split.expand(SIDE)
      split.resize(CHAT, `${chatWidth.current}px`)
    } else split.collapse(SIDE)
  }, [open, split])
  useLayoutEffect(fit, [fit])
  // Panels keep their share of a resized window; the chat keeps its pixels instead.
  useEffect(() => {
    const observer = new ResizeObserver(fit)
    observer.observe(group.current!)
    return () => observer.disconnect()
  }, [fit])

  const saveWidth = (width: number) => {
    chatWidth.current = width
    writePref(WIDTH_PREF, String(width))
  }

  return (
    <ResizablePanelGroup
      ref={group}
      controller={split}
      onLayoutChange={([, side], details) => {
        if (details.reason === 'imperative' || details.reason === 'resize')
          return
        // Dragged or stepped shut: it stays shut until it is opened again.
        if (!open) details.cancel()
        else if (side === 0) setOpen(false, { instant: true })
      }}
      onLayoutCommit={([, side]) => {
        if (open && side > 0)
          saveWidth(chat.current!.getBoundingClientRect().width)
      }}
      className={open ? undefined : '[&_iframe]:pointer-events-none'}
    >
      <ResizablePanel
        id={CHAT}
        defaultSize={`${initialWidth}px`}
        minSize="360px"
      >
        <div
          ref={chat}
          data-side-panel={open ? 'open' : 'closed'}
          className="h-full w-full min-w-0"
        >
          {main}
        </div>
      </ResizablePanel>
      <ResizableHandle
        aria-label={tx('تغییر اندازهٔ پیش‌نمایش', 'Resize the preview')}
        data-testid="split-handle"
        disabled={!open}
        className={open ? 'z-10' : 'invisible w-0'}
        onDoubleClick={(event) => {
          // A double-click resets the width; UI SDK's own would close the panel.
          event.preventDefault()
          saveWidth(DEFAULT_CHAT_WIDTH)
          fit()
        }}
      />
      <ResizablePanel id={SIDE} minSize="400px" collapsible>
        <div
          data-slot="split-pane"
          inert={!open}
          className={cn(
            'h-full min-w-0',
            open && !instant && 'animate-in fade-in duration-150',
          )}
          style={{ visibility: open ? 'visible' : 'hidden' }}
        >
          {panel}
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
