import type { Effort, ModelsResponse } from '../../shared/protocol'

import { useState } from 'react'

import { effortLabel, modelLabel } from '@/lib/labels'
import { matchesQuery } from '@/lib/search'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@bonyad/ui/command'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { Icon } from '@/components/Icon/Icon'
import { InputGroupButton } from '@bonyad/ui/input-group'
import { Popover, PopoverContent, PopoverTrigger } from '@bonyad/ui/popover'
import { Skeleton } from '@bonyad/ui/skeleton'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'
import { DIR, tx } from '@/lib/i18n'

export function ModelPicker({
  models,
  value,
  onChange,
  disabled,
}: {
  models: ModelsResponse['models'] | null
  value: string
  onChange?(id: string): void
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const label = modelLabel(models?.find((model) => model.id === value) ?? value)
  // shadcn's combobox: a Popover around Command, so a long model list can be searched.
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <InputGroupButton
            size="sm"
            aria-label={`${tx('مدل:', 'Model:')} ${label}`}
            data-testid="model-picker"
            disabled={disabled || !models?.length}
            className="h-7 gap-1 rounded-full px-2 text-sm text-muted-foreground"
          />
        }
      >
        {label}
        <Icon name="chevron-down" size={12} />
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="start"
        className="w-[240px] gap-0 p-0"
      >
        <Command
          dir={DIR}
          loop
          filter={(itemValue, search, keywords) =>
            matchesQuery([itemValue, ...(keywords ?? [])].join(' '), search)
              ? 1
              : 0
          }
        >
          <CommandInput
            aria-label={tx('جستجوی مدل', 'Search models')}
            placeholder={tx('جستجوی مدل…', 'Search models…')}
          />
          <CommandList>
            <CommandEmpty>
              {tx('مدلی پیدا نشد.', 'No model found.')}
            </CommandEmpty>
            <CommandGroup heading={tx('مدل', 'Model')}>
              {models?.map((model) => (
                <CommandItem
                  key={model.id}
                  value={model.id}
                  keywords={[modelLabel(model)]}
                  data-checked={model.id === value}
                  onSelect={() => {
                    setOpen(false)
                    onChange?.(model.id)
                  }}
                  className="text-sm"
                >
                  <span dir="ltr" className="truncate">
                    {modelLabel(model)}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export function EffortPicker({
  model,
  value,
  onChange,
  disabled,
}: {
  model: ModelsResponse['models'][number] | undefined
  value: Effort | ''
  onChange?(effort: Effort): void
  disabled?: boolean
}) {
  if (!model?.efforts.length) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <InputGroupButton
            size="sm"
            data-testid="effort-picker"
            disabled={disabled}
            className="h-7 gap-1 rounded-full px-2 text-sm text-muted-foreground"
          />
        }
      >
        {tx('استدلال:', 'Reasoning:')} {value ? effortLabel(value) : ''}
        <Icon name="chevron-down" size={12} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        aria-label={tx('میزان استدلال', 'Reasoning effort')}
        side="bottom"
        align="start"
        className="w-[220px]"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            {tx('میزان استدلال', 'Reasoning effort')}
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={value}
            onValueChange={(effort) => {
              const selected = model.efforts.find((item) => item === effort)
              if (selected) onChange?.(selected)
            }}
          >
            {model.efforts.map((effort) => (
              <DropdownMenuRadioItem
                key={effort}
                value={effort}
                closeOnClick
                className="text-sm"
              >
                {effortLabel(effort)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function ModelPickers({
  status,
  models,
  selection,
  locked,
  onChange,
}: {
  status: 'loading' | 'ready' | 'error'
  models: ModelsResponse['models'] | null
  selection: { model: string; effort?: Effort } | undefined
  locked: boolean
  onChange(next: { model: string; effort?: Effort }): void
}) {
  if (status === 'loading') return <Skeleton className="h-3 w-[72px]" />
  if (status === 'error')
    return (
      <Tooltip>
        <TooltipTrigger
          render={<span className="px-2 text-sm text-muted-foreground" />}
        >
          {tx('مدل پیش‌فرض', 'Default model')}
        </TooltipTrigger>
        <TooltipContent>
          {tx('لیست مدل‌ها دریافت نشد.', 'Could not load the models.')}
        </TooltipContent>
      </Tooltip>
    )
  return (
    <Tooltip>
      <TooltipTrigger
        render={<span className="inline-flex items-center gap-1" />}
      >
        <ModelPicker
          models={models}
          value={selection?.model ?? ''}
          disabled={locked}
          onChange={(model) =>
            onChange({
              model,
              effort: models?.find((m) => m.id === model)?.defaultEffort,
            })
          }
        />
        <EffortPicker
          model={models?.find((model) => model.id === selection?.model)}
          value={selection?.effort ?? ''}
          disabled={locked}
          onChange={(effort) => onChange({ model: selection!.model, effort })}
        />
      </TooltipTrigger>
      {locked && (
        <TooltipContent>
          {tx(
            'مدل پس از افزودن پیوست ثابت می‌شود.',
            'The model is fixed once a file is attached.',
          )}
        </TooltipContent>
      )}
    </Tooltip>
  )
}
