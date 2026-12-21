import type { Effort, ModelsResponse } from '../../shared/protocol'

import { effortLabel, modelLabel } from '@/lib/labels'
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
import { Skeleton } from '@bonyad/ui/skeleton'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'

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
  const label = modelLabel(models?.find((model) => model.id === value) ?? value)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <InputGroupButton
            size="sm"
            aria-label={`مدل: ${label}`}
            data-testid="model-picker"
            disabled={disabled || !models?.length}
            className="h-7 gap-1 rounded-full px-2 text-sm text-muted-foreground"
          />
        }
      >
        {label}
        <Icon name="chevron-down" size={12} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        aria-label="مدل"
        side="bottom"
        align="start"
        className="w-[220px]"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>مدل</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={value}
            onValueChange={(id) => onChange?.(id)}
          >
            {models?.map((model) => (
              <DropdownMenuRadioItem
                key={model.id}
                value={model.id}
                closeOnClick
                className="text-sm"
              >
                {modelLabel(model)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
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
        استدلال: {value ? effortLabel(value) : ''}
        <Icon name="chevron-down" size={12} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        aria-label="میزان استدلال"
        side="bottom"
        align="start"
        className="w-[220px]"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>میزان استدلال</DropdownMenuLabel>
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
          مدل پیش‌فرض
        </TooltipTrigger>
        <TooltipContent>لیست مدل‌ها دریافت نشد.</TooltipContent>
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
        <TooltipContent>مدل پس از افزودن پیوست ثابت می‌شود.</TooltipContent>
      )}
    </Tooltip>
  )
}
