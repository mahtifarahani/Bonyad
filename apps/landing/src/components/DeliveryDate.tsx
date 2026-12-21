import { useRef, useState } from 'react'
import { Button } from '@bonyad/ui/button'
import { Calendar } from '@bonyad/ui/calendar'
import { DatePicker } from '@bonyad/ui/date-picker'
import { parseISODate, toISODate } from '@bonyad/ui/lib/persian'
import { Popover, PopoverContent, PopoverTrigger } from '@bonyad/ui/popover'
import { IconCalendar } from '@tabler/icons-react'

interface DeliveryDateProps {
  locale: 'fa' | 'en'
  id: string
  value: string | null
  onValueChange: (date: string | null) => void
}

export function DeliveryDate({ locale, ...props }: DeliveryDateProps) {
  if (locale === 'fa') return <DatePicker {...props} className="w-full" />
  return <GregorianDate {...props} />
}

function GregorianDate({
  id,
  value,
  onValueChange,
}: Omit<DeliveryDateProps, 'locale'>) {
  const [open, setOpen] = useState(false)
  const content = useRef<HTMLDivElement>(null)
  const selected = value ? parseISODate(value) : undefined
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            data-empty={!selected || undefined}
            className="w-full justify-start border-input bg-(--field-surface) px-2.5 font-normal hover:bg-(--field-surface) data-empty:text-muted-foreground dark:hover:bg-(--field-surface)"
          />
        }
      >
        <IconCalendar data-icon="inline-start" />
        {selected
          ? selected.toLocaleDateString('en-US', { dateStyle: 'medium' })
          : 'Select date'}
      </PopoverTrigger>
      <PopoverContent
        ref={content}
        className="w-auto p-0"
        align="start"
        aria-label="Delivery date"
        initialFocus={() =>
          content.current?.querySelector<HTMLButtonElement>(
            '[role="grid"] button[tabindex="0"]',
          ) ?? true
        }
      >
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          onSelect={(date) => {
            onValueChange(date ? toISODate(date) : null)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
