"use client"

import { useDirection } from "@/components/bonyad/direction"
import { createPortal } from "react-dom"
import { useRef, useEffect } from "react"
import { bindPersistentLayer } from "@ui-sdk/core"
import { useUiStrings } from "@/lib/ui-strings"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  IconAlertOctagon,
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
  IconLoader,
} from "@tabler/icons-react"

const Toaster = ({ toastOptions, ...props }: ToasterProps) => {
  const direction = useDirection()
  const strings = useUiStrings()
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
        containerAriaLabel={strings.Notifications}
        theme={theme as ToasterProps["theme"]}
        className="toaster group"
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
            "--normal-text": "var(--popover-foreground)",
            "--normal-border": "var(--border)",
            "--border-radius": "var(--radius)",
          } as React.CSSProperties
        }
        toastOptions={{
          closeButtonAriaLabel: strings.Close,
          classNames: {
            toast: "cn-toast",
          },
          ...toastOptions,
        }}
        {...props}
      />
    </div>,
    document.body
  )
}

export { Toaster }

export type { ToasterProps }
