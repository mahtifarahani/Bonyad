"use client"

import { useDirection } from "@/components/bonyad/direction"
import { createPortal } from "react-dom"
import { useToastLayer } from "@/components/bonyad/shared/toast-layer"
import { useUiStrings } from "@/lib/ui-strings"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  IconCheck,
  IconExclamationMark,
  IconInfoSmall,
  IconLoader,
  IconX,
} from "@tabler/icons-react"

const Toaster = ({ toastOptions, ...props }: ToasterProps) => {
  const direction = useDirection()
  const strings = useUiStrings()
  const { theme = "system" } = useTheme()

  const layer = useToastLayer()

  if (typeof document === "undefined") return null

  return createPortal(
    <div
      ref={layer}
      data-bonyad-toast-layer=""
      popover="manual"
      className="pointer-events-none fixed inset-0 m-0 block size-full max-h-none max-w-none overflow-visible border-0 bg-transparent [&_[data-sonner-toast]]:pointer-events-auto"
    >
      <Sonner
        dir={direction}
        containerAriaLabel={strings.Notifications}
        theme={theme as ToasterProps["theme"]}
        className="toaster group"
        icons={{
          success: <IconCheck className="size-4 text-success" stroke={2.5} />,
          info: <IconInfoSmall className="size-6 text-info" stroke={2} />,
          warning: <IconExclamationMark className="size-4 text-warning" stroke={2.5} />,
          error: <IconX className="size-4 text-destructive" stroke={2.5} />,
          loading: <IconLoader className="size-4 animate-spin text-muted-foreground" />,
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
