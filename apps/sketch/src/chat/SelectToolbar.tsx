import { useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'

import { faNumber } from '@/lib/fa'
import { Icon } from '@/components/Icon/Icon'
import { EASE } from '@/lib/motion'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'

function Tool({
  label,
  pressed,
  onClick,
  icon,
}: {
  label: string
  pressed?: boolean
  onClick?(): void
  icon: 'select' | 'eye' | 'trash'
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label={label}
            aria-pressed={pressed}
            onClick={onClick}
            className="press flex size-8 items-center justify-center rounded-full text-current hover:bg-current/10 aria-pressed:bg-current/15"
          />
        }
      >
        <Icon name={icon} size={16} />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export function SelectToolbar({
  count,
  pinsHidden,
  sendDisabled,
  onTogglePins,
  onClear,
  onSend,
  onClose,
}: {
  count: number
  pinsHidden: boolean
  sendDisabled: boolean
  onTogglePins(): void
  onClear(): void
  onSend(): void
  onClose(): void
}) {
  const reduced = useReducedMotion()
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center">
      <m.div
        data-testid="select-toolbar"
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.2, ease: EASE.out },
        }}
        exit={{
          opacity: 0,
          ...(reduced ? {} : { y: 8 }),
          transition: { duration: 0.14, ease: EASE.out },
        }}
        className="pointer-events-auto flex h-10 max-w-[calc(100%-16px)] items-center gap-0.5 rounded-full bg-foreground p-1 text-background shadow-float dark:border dark:border-border dark:bg-[#262626] dark:text-white"
      >
        <span className="flex min-w-0 items-center gap-2 px-2.5 text-sm opacity-80">
          {count ? (
            <>
              <span className="truncate">در حال انتخاب</span>
              <span
                aria-hidden
                className="h-3.5 w-px shrink-0 bg-current opacity-40"
              />
              <span>{faNumber(count)}</span>
            </>
          ) : (
            <span className="truncate">
              روی هر بخش کلیک کنید؛ ↑ ↓ برای بخش بزرگ‌تر
            </span>
          )}
        </span>
        <span
          aria-hidden
          className="mx-0.5 h-5 w-px shrink-0 bg-current opacity-20"
        />
        <Tool label="انتخاب بخش" icon="select" pressed />
        <Tool
          label={pinsHidden ? 'نمایش نشانه‌ها' : 'پنهان کردن نشانه‌ها'}
          icon="eye"
          pressed={pinsHidden}
          onClick={onTogglePins}
        />
        <Tool label="پاک کردن همه" icon="trash" onClick={onClear} />
        <button
          type="button"
          disabled={sendDisabled}
          onClick={onSend}
          className="press mx-1 h-7 shrink-0 rounded-full bg-background px-3 text-sm font-medium text-foreground disabled:opacity-40"
        >
          ارسال
        </button>
        <button
          type="button"
          aria-label="بستن حالت انتخاب"
          onClick={onClose}
          className="press flex size-8 shrink-0 items-center justify-center rounded-full text-current hover:bg-current/10"
        >
          <Icon name="x" size={16} />
        </button>
      </m.div>
    </div>
  )
}
