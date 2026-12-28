import type { useBeforeSlot } from './use-before-slot'
import type { ComponentProps } from 'react'

import { formatNumber } from '@/lib/intl'
import { Button } from '@bonyad/ui/button'
import { Dot } from '@/components/Dot/Dot'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { Icon } from '@/components/Icon/Icon'
import { Input } from '@bonyad/ui/input'
import { ToggleGroup, ToggleGroupItem } from '@bonyad/ui/toggle-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'

import { displayRoute } from './preview-route'
import { tx } from '@/lib/i18n'

export type Device = 'desktop' | 'tablet' | 'mobile'
export type DesktopWidth = 'panel' | 1280 | 1440

const DEVICES: { value: Device; label: string }[] = [
  { value: 'desktop', label: tx('دسکتاپ', 'Desktop') },
  { value: 'tablet', label: tx('تبلت', 'Tablet') },
  { value: 'mobile', label: tx('موبایل', 'Mobile') },
]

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
  device,
  desktopWidth,
  checking,
  statusParts,
  statusDanger,
  onReload,
  onToggleFlash,
  onCheck,
  onDevice,
  onDesktopWidth,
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
  device: Device
  desktopWidth: DesktopWidth
  checking: boolean
  statusParts: string[]
  statusDanger: boolean
  onReload(): void
  onToggleFlash(): void
  onCheck(): void
  onDevice(device: Device): void
  onDesktopWidth(width: DesktopWidth): void
  onToggleReal(): void
  onToggleSelecting(): void
  onRestore?: (turn: number) => void
}) {
  const { shown } = slot
  return (
    <>
      <div
        className="flex h-11 shrink-0 items-center gap-2 border-b border-border/70 bg-card/50 px-3"
        data-testid="preview-toolbar"
      >
        <IconButton
          tooltip={tx('بارگذاری دوباره', 'Reload')}
          onClick={onReload}
        >
          <Icon name="reload" size={18} />
        </IconButton>
        {visible && (
          <Input
            aria-label={tx('مسیر صفحه', 'Page path')}
            dir="ltr"
            readOnly
            value={displayRoute(route)}
            className="h-7 min-w-0 flex-1 rounded-md border border-border/70 bg-background/80 text-xs text-muted-foreground"
          />
        )}
        <div className="ms-auto flex shrink-0 items-center gap-2">
          <ToggleGroup
            aria-label={tx('اندازهٔ صفحه', 'Screen size')}
            value={[device]}
            deselectable={false}
            onValueChange={([next]) => onDevice(next as Device)}
            spacing={0}
            className="h-8 rounded-lg bg-muted p-0.5"
          >
            {DEVICES.map(({ value, label }) => (
              <Tooltip key={value}>
                <TooltipTrigger
                  render={
                    <ToggleGroupItem
                      value={value}
                      aria-label={label}
                      className="size-7 min-w-7 rounded-md p-0 text-muted-foreground data-pressed:bg-background data-pressed:text-foreground data-pressed:shadow-xs"
                    />
                  }
                >
                  <Icon name={value} size={18} />
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            ))}
          </ToggleGroup>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant={selecting ? 'default' : 'outline'}
                  size="sm"
                  aria-label={tx('انتخاب', 'Select')}
                  aria-pressed={selecting}
                  disabled={!canSelect}
                  onClick={onToggleSelecting}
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
                        aria-label={tx('گزینه‌های پیش‌نمایش', 'Preview options')}
                      >
                        <Icon name="more" size={18} />
                      </Button>
                    }
                  />
                }
              />
              <TooltipContent>
                {tx('گزینه‌های پیش‌نمایش', 'Preview options')}
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent align="end" className="min-w-60">
              <DropdownMenuItem
                disabled={!visible}
                render={
                  <a href={url + route} target="_blank" rel="noreferrer">
                    <Icon name="external" />
                    {tx('باز کردن در زبانهٔ تازه', 'Open in a new tab')}
                  </a>
                }
              />
              <DropdownMenuItem
                disabled={!visible || checking}
                onSelect={onCheck}
              >
                <Icon name="inspect" />
                {tx('بررسی دوباره', 'Check again')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={shown?.mode === 'compare'}
                disabled={compareDisabled}
                closeOnSelect
                onCheckedChange={(on) =>
                  void (on ? slot.show('compare') : slot.hide())
                }
              >
                {tx('دیدن نسخهٔ قبل', 'Show the previous version')}
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={flash}
                onCheckedChange={onToggleFlash}
              >
                {tx('نمایش تغییرها', 'Highlight changes')}
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={real}
                disabled={device !== 'desktop' || desktopWidth === 'panel'}
                onCheckedChange={onToggleReal}
              >
                {tx('اندازهٔ واقعی', 'Actual size')}
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup
                value={String(desktopWidth)}
                onValueChange={(value) =>
                  onDesktopWidth(
                    value === 'panel'
                      ? 'panel'
                      : (Number(value) as 1280 | 1440),
                  )
                }
              >
                <DropdownMenuLabel>
                  {tx('عرض دسکتاپ', 'Desktop width')}
                </DropdownMenuLabel>
                <DropdownMenuRadioItem value="1440" closeOnSelect>
                  {tx('۱۴۴۰', '1440')}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="1280" closeOnSelect>
                  {tx('۱۲۸۰', '1280')}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="panel" closeOnSelect>
                  {tx('هم‌عرض پنل', 'Fit the panel')}
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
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
              <div className="ms-auto">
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

function IconButton({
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
