import type { useBeforeSlot } from './use-before-slot'
import type { ComponentProps } from 'react'

import { formatNumber } from '@/lib/intl'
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
import { tx } from '@/lib/i18n'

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
        className="@container flex h-11 shrink-0 items-center gap-1 border-b border-border/70 bg-card/50 px-3"
        data-testid="preview-toolbar"
      >
        <div className="flex shrink-0 items-center gap-1">
          <WebPreviewNavigationButton
            tooltip={tx('بارگذاری دوباره', 'Reload')}
            onClick={onReload}
          >
            <Icon name="reload" size={18} />
          </WebPreviewNavigationButton>
          <WebPreviewNavigationButton
            tooltip={tx('نمایش تغییرها', 'Show changes')}
            aria-pressed={flash}
            onClick={onToggleFlash}
            className={flash ? 'bg-accent' : ''}
          >
            <Icon name="flash" size={18} />
          </WebPreviewNavigationButton>
          <WebPreviewNavigationButton
            tooltip={
              checking
                ? tx('در حال بررسی…', 'Checking…')
                : tx('بررسی دوباره', 'Check again')
            }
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
            aria-label={tx('مسیر صفحه', 'Page path')}
            dir="ltr"
            readOnly
            value={displayRoute(route)}
            className="hidden h-7 flex-1 rounded-md border border-border/70 bg-background/80 text-xs text-muted-foreground @min-[560px]:block"
          />
        )}
        <div className="ms-auto flex shrink-0 items-center gap-1">
          {visible && (
            <ToggleGroup
              aria-label={tx('مقایسهٔ نسخه‌ها', 'Compare versions')}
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
                {tx('نسخهٔ فعلی', 'Current version')}
              </ToggleGroupItem>
              <ToggleGroupItem
                value="before"
                aria-label={tx('قبل/بعد', 'Before/after')}
                onClick={() =>
                  void (shown?.mode === 'compare'
                    ? slot.hide()
                    : slot.show('compare'))
                }
                disabled={compareDisabled}
                className="h-6 px-2 data-pressed:ring-0"
              >
                {tx('قبل/بعد', 'Before/after')}
              </ToggleGroupItem>
            </ToggleGroup>
          )}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={tx('انتخاب', 'Select')}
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
                  {tx('انتخاب', 'Select')}
                </Button>
              }
            />
            <TooltipContent>
              {tx(
                'انتخاب بخش‌های صفحه · کلید V',
                'Select parts of the page · V',
              )}
            </TooltipContent>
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
                        aria-label={tx('عرض پیش‌نمایش', 'Preview width')}
                      >
                        <Icon name="width" size={18} />
                      </Button>
                    }
                  />
                }
              />
              <TooltipContent>
                {tx('عرض پیش‌نمایش', 'Preview width')}
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent>
              <DropdownMenuRadioGroup
                aria-label={tx('عرض پیش‌نمایش', 'Preview width')}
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
                  {tx('عرض پنل', 'Panel width')}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="1280" closeOnClick>
                  {tx('۱۲۸۰', '1280')}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="1440" closeOnClick>
                  {tx('۱۴۴۰', '1440')}
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <WebPreviewNavigationButton
            tooltip={
              real
                ? tx('جاگیری در قاب', 'Fit to frame')
                : tx('اندازهٔ واقعی', 'Actual size')
            }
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
                      aria-label={tx(
                        'باز کردن در زبانهٔ تازه',
                        'Open in a new tab',
                      )}
                      href={url + route}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Icon name="external" size={18} />
                    </a>
                  }
                />
                <TooltipContent>
                  {tx('باز کردن در زبانهٔ تازه', 'Open in a new tab')}
                </TooltipContent>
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
                <bdi>{tx('نسخهٔ قبل', 'Previous version')}</bdi>
                <Dot />
                <bdi>
                  {tx('نوبت', 'Turn')} {formatNumber(shown.turn)}
                </bdi>
              </span>
              <span className="text-muted-foreground">
                {tx(
                  'فقط برای مقایسه؛ انتخاب و ویرایش بسته است.',
                  'For comparison only; selecting and editing are off.',
                )}
              </span>
            </>
          ) : (
            <>
              <span>
                <bdi>
                  {tx('در حال دیدن نسخهٔ', 'Viewing version')}{' '}
                  {formatNumber(shown.turn)}
                </bdi>
                <Dot />
                <bdi>{tx('فقط خواندنی', 'Read only')}</bdi>
              </span>
              <div className="ms-auto flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={running || !onRestore}
                  onClick={() => onRestore?.(shown.turn)}
                >
                  {tx('بازگردانی این نسخه', 'Restore this version')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={slot.busy}
                  onClick={() => void slot.hide()}
                >
                  {tx('بازگشت به نسخهٔ فعلی', 'Back to the current version')}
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
