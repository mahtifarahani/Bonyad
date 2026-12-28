"use client"

import { useDirection } from "@/components/bonyad/direction"
import { createPortal } from "react-dom"
import { useRef, useEffect } from "react"
import { bindPersistentLayer } from "@ui-sdk/core"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  IconAlertOctagon,
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
  IconLoader,
} from "@tabler/icons-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const direction = useDirection()
  const { theme = "system" } = useTheme()

  const layer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = layer.current
    if (!element) return
    element.showPopover?.()
    return bindPersistentLayer(element)
  }, [])

  if (typeof document === "undefined") return null

  return createPortal(
    <div
      ref={layer}
      data-bonyad-toast-layer=""
      popover="manual"
      className="pointer-events-none fixed inset-0 m-0 size-full max-h-none max-w-none overflow-visible border-0 bg-transparent [&_[data-sonner-toast]]:pointer-events-auto"
    >
      <Sonner
        dir={direction}
        theme={theme as ToasterProps["theme"]}
        className="toaster group font-sans!"
        closeButton
        icons={{
          success: <IconCircleCheck className="size-4" />,
          info: <IconInfoCircle className="size-4" />,
          warning: <IconAlertTriangle className="size-4" />,
          error: <IconAlertOctagon className="size-4" />,
          loading: <IconLoader className="size-4 animate-spin" />,
        }}
        style={
          {
            "--normal-bg": "var(--popover)",
            "--normal-text": "var(--muted-foreground)",
            "--normal-border": "var(--border)",
            "--border-radius": "var(--radius-2xl)",
          } as React.CSSProperties
        }
        toastOptions={{
          classNames: {toast:"gap-3! p-4! shadow-lg!",title:"text-subtitle-s! font-strong!",description:"text-caption-m! font-regular! text-muted-foreground!",actionButton:"h-7! rounded-sm! bg-transparent! px-2.5! text-caption-m! font-strong! text-outline-foreground! inset-ring inset-ring-outline-foreground hover:bg-intent-surface-3-hover!",closeButton:"static! order-last! self-center! size-7! shrink-0 transform-none! rounded-sm! border-0! bg-transparent! text-foreground! hover:bg-intent-surface-4-hover! [&_svg]:size-4!"},
        }}
        {...props}
      />
    </div>,
    document.body
  )
}

export { Toaster }
