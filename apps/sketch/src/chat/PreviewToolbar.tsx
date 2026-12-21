import type { useBeforeSlot } from './use-before-slot'
import type { ComponentProps } from 'react'

import { faNumber } from '@/lib/fa'
import { Button, buttonVariants } from '@bonyad/ui/button'
import { Dot } from '@/components/Dot/Dot'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { Icon } from '@/components/Icon/Icon'
import { Input } from '@bonyad/ui/input'
import { Spinner } from '@bonyad/ui/spinner'
import { ToggleGroup, ToggleGroupItem } from '@bonyad/ui/toggle-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'

import { displayRoute } from './preview-route'

type Preset = 'panel' | 1280 | 1440

export function PreviewToolbar({
  visible,
  url,
  route,
  slot,
  running,
  selecting,
  canSelect,
  compareDisabled,
  flash,
  real,
  preset,
  checking,
  statusParts,
  statusDanger,
  onReload,
  onToggleFlash,
  onCheck,
  onPreset,
  onToggleReal,
  onToggleSelecting,
  onRestore,
}: {
  visible: boolean
  url: string
  route: string
  slot: Pick<
    ReturnType<typeof useBeforeSlot>,
    'shown' | 'busy' | 'show' | 'hide'
  >
  running: boolean
  selecting: boolean
  canSelect: boolean
  compareDisabled: boolean
  flash: boolean
  real: boolean
  preset: Preset
  checking: boolean
  statusParts: string[]
  statusDanger: boolean
  onReload(): void
  onToggleFlash(): void
  onCheck(): void
  onPreset(preset: Preset): void
  onToggleReal(): void
  onToggleSelecting(): void
  onRestore?: (turn: number) => void
}) {
  const { shown } = slot
  return (
    <>
      <div
        className="@container flex h-10 shrink-0 items-center gap-1 bg-transparent px-3"
        data-testid="preview-toolbar"
      >
        <div className="flex shrink-0 items-center gap-1">
          <WebPreviewNavigationButton
            tooltip="بارگذاری دوباره"
            onClick={onReload}
          >
            <Icon name="reload" size={18} />
          </WebPreviewNavigationButton>
          <WebPreviewNavigationButton
            tooltip="نمایش تغییرها"
            aria-pressed={flash}
            onClick={onToggleFlash}
            className={flash ? 'bg-accent' : ''}
          >
            <Icon name="flash" size={18} />
          </WebPreviewNavigationButton>
          <WebPreviewNavigationButton
            tooltip={checking ? 'در حال بررسی…' : 'بررسی دوباره'}
            disabled={!visible || checking}
            onClick={onCheck}
          >
            {checking ? (
              <Spinner aria-hidden="true" />
            ) : (
              <Icon name="inspect" size={18} />
            )}
          </WebPreviewNavigationButton>
        </div>
        {visible && (
          <Input
            aria-label="مسیر صفحه"
            dir="ltr"
            readOnly
            value={displayRoute(route)}
            className="h-7 flex-1 rounded-(--radius-sm) border-0 bg-muted text-sm text-muted-foreground hidden @min-[560px]:block"
          />
        )}
        <div className="ms-auto flex shrink-0 items-center gap-1">
          {visible && (
            <ToggleGroup
              aria-label="مقایسهٔ نسخه‌ها"
              value={[shown?.mode === 'compare' ? 'before' : 'live']}
              onValueChange={(values) => {
                if (values.includes('live') && shown?.mode === 'compare')
                  void slot.hide()
              }}
              className="h-7"
            >
              <ToggleGroupItem
                value="live"
                disabled={shown?.mode === 'view' || slot.busy}
                className="h-6 px-2 data-pressed:ring-0"
              >
                نسخهٔ فعلی
              </ToggleGroupItem>
              <ToggleGroupItem
                value="before"
                aria-label="قبل/بعد"
                onClick={() =>
                  void (shown?.mode === 'compare'
                    ? slot.hide()
                    : slot.show('compare'))
                }
                disabled={compareDisabled}
                className="h-6 px-2 data-pressed:ring-0"
              >
                قبل/بعد
              </ToggleGroupItem>
            </ToggleGroup>
          )}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="انتخاب"
                  aria-pressed={selecting}
                  disabled={!canSelect}
                  onClick={onToggleSelecting}
                  className={
                    selecting
                      ? 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground'
                      : ''
                  }
                >
                  <Icon name="select" />
                  انتخاب
                </Button>
              }
            />
            <TooltipContent>انتخاب بخش‌های صفحه · کلید V</TooltipContent>
          </Tooltip>
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger
                render={
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="عرض پیش‌نمایش"
                      >
                        <Icon name="width" size={18} />
                      </Button>
                    }
                  />
                }
              />
              <TooltipContent>عرض پیش‌نمایش</TooltipContent>
            </Tooltip>
            <DropdownMenuContent>
              <DropdownMenuRadioGroup
                aria-label="عرض پیش‌نمایش"
                value={String(preset)}
                onValueChange={(value) =>
                  onPreset(
                    value === 'panel'
                      ? 'panel'
                      : (Number(value) as 1280 | 1440),
                  )
                }
              >
                <DropdownMenuRadioItem value="panel" closeOnClick>
                  عرض پنل
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="1280" closeOnClick>
                  ۱۲۸۰
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="1440" closeOnClick>
                  ۱۴۴۰
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <WebPreviewNavigationButton
            tooltip={real ? 'جاگیری در قاب' : 'اندازهٔ واقعی'}
            aria-pressed={real}
            disabled={preset === 'panel'}
            onClick={onToggleReal}
            className={real ? 'bg-accent' : ''}
          >
            <Icon name="real-size" size={18} />
          </WebPreviewNavigationButton>
          {visible && (
            <>
              <span aria-hidden className="mx-1 h-4 w-px bg-border" />
              <Tooltip>
                <TooltipTrigger
                  render={
                    <a
                      className={buttonVariants({
                        variant: 'ghost',
                        size: 'icon-sm',
                      })}
                      aria-label="باز کردن در زبانهٔ تازه"
                      href={url + route}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Icon name="external" size={18} />
                    </a>
                  }
                />
                <TooltipContent>باز کردن در زبانهٔ تازه</TooltipContent>
              </Tooltip>
            </>
          )}
        </div>
      </div>
      {statusParts.length > 0 && (
        <output
          className={`flex min-h-8 shrink-0 items-center border-b border-border px-3 text-xs ${statusDanger ? 'text-destructive' : 'text-muted-foreground'}`}
        >
          {statusParts.map((part, index) => (
            <span key={index}>
              {index > 0 && <Dot />}
              <bdi>{part}</bdi>
            </span>
          ))}
        </output>
      )}
      {shown && (
        <div
          data-testid="version-banner"
          className="flex h-10 shrink-0 items-center gap-3 border-b border-border bg-muted px-3 text-sm text-foreground"
        >
          <Icon
            name="info"
            size={16}
            className="shrink-0 text-muted-foreground"
          />
          {shown.mode === 'compare' ? (
            <>
              <span>
                <bdi>نسخهٔ قبل</bdi>
                <Dot />
                <bdi>نوبت {faNumber(shown.turn)}</bdi>
              </span>
              <span className="text-muted-foreground">
                فقط برای مقایسه؛ انتخاب و ویرایش بسته است.
              </span>
            </>
          ) : (
            <>
              <span>
                <bdi>در حال دیدن نسخهٔ {faNumber(shown.turn)}</bdi>
                <Dot />
                <bdi>فقط خواندنی</bdi>
              </span>
              <div className="ms-auto flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={running || !onRestore}
                  onClick={() => onRestore?.(shown.turn)}
                >
                  بازگردانی این نسخه
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={slot.busy}
                  onClick={() => void slot.hide()}
                >
                  بازگشت به نسخهٔ فعلی
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}

function WebPreviewNavigationButton({
  tooltip,
  ...props
}: ComponentProps<typeof Button> & { tooltip: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={tooltip}
            {...props}
          />
        }
      />
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  )
}
