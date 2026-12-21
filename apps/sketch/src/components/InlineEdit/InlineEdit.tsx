import * as React from 'react'
import { toast } from 'sonner'

import { cn } from 'tailwind-variants'
import { tx } from '@/lib/i18n'

type InlineEditProps = {
  value: string
  onCommit(next: string): Promise<void> | void
  editing?: boolean
  onEditingChange?(editing: boolean): void
  maxLength?: number
  'aria-label': string
  className?: string
  'data-testid'?: string
}

export function InlineEdit({
  value,
  onCommit,
  editing,
  onEditingChange,
  maxLength = 80,
  className,
  'aria-label': label,
  'data-testid': testId,
}: InlineEditProps) {
  const [localEditing, setLocalEditing] = React.useState(false)
  const [draft, setDraft] = React.useState(value)
  const [optimistic, setOptimistic] = React.useState<string | null>(null)
  const active = editing ?? localEditing
  const input = React.useRef<HTMLInputElement>(null)
  const finished = React.useRef(false)
  const pending = React.useRef(false)
  const changeEditing = (next: boolean) => {
    setLocalEditing(next)
    onEditingChange?.(next)
  }
  // Opening the editor (or a new value while open) starts the draft from the value.
  const [synced, setSynced] = React.useState({ active, value })
  if (synced.active !== active || synced.value !== value) {
    setSynced({ active, value })
    if (active) setDraft(value)
  }
  React.useEffect(() => {
    if (active) {
      finished.current = false
      input.current?.focus()
      input.current?.select()
      if (input.current) input.current.scrollLeft = 0
    }
  }, [active, value])
  const commit = async () => {
    if (finished.current || pending.current) return
    finished.current = true
    const next = draft.trim()
    changeEditing(false)
    if (!next || next === value) return
    pending.current = true
    setOptimistic(next)
    try {
      await onCommit(next)
    } catch {
      toast.error(
        tx(
          'تغییر نام انجام نشد. دوباره تلاش کنید.',
          'Renaming failed. Try again.',
        ),
      )
    } finally {
      pending.current = false
      setOptimistic(null)
    }
  }
  if (!active)
    return (
      <span
        data-testid={testId}
        className={cn('truncate', className)}
        onDoubleClick={() => {
          if (!pending.current) changeEditing(true)
        }}
      >
        {optimistic ?? value}
      </span>
    )
  return (
    <input
      ref={input}
      data-testid="inline-edit-input"
      aria-label={label}
      maxLength={maxLength}
      value={draft}
      className={cn(
        '-mx-1.5 min-w-0 rounded-md bg-background px-1.5 font-[inherit] text-[length:inherit] text-foreground outline-none ring-1 ring-border focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => {
        void commit()
      }}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          finished.current = true
          setDraft(value)
          changeEditing(false)
        }
        if (event.key === 'Enter') {
          event.preventDefault()
          event.stopPropagation()
          void commit()
        }
      }}
    />
  )
}
