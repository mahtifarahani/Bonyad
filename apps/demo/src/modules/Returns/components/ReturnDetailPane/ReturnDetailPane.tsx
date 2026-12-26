import { HotkeyKbd, useRavandStrings } from '@bonyad/ravand/app'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@bonyad/ui/empty'
import { ScrollArea } from '@bonyad/ui/scroll-area'
import { Separator } from '@bonyad/ui/separator'
import { Skeleton } from '@bonyad/ui/skeleton'
import {
  IconArrowLeft,
  IconArrowRight,
  IconBox,
  IconCamera,
  IconCheck,
  IconCircleCheck,
  IconClock,
  IconInfoCircle,
  IconPackage,
  IconTag,
  IconUser,
  IconX,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { useDemoLocale } from '@/modules/Panel/i18n'

import {
  RETURN_REASON_LABELS,
  RETURN_STATUS_COLORS,
  RETURN_STATUS_LABELS,
} from '../../constants'
import { getReturnsMessages } from '../../messages'
import type { ReturnPhotoKind, ReturnRequest } from '../../types'
import { formatWaitDuration } from '../../utils/waitTime'

export interface ReturnDetailPaneProps {
  request?: ReturnRequest
  isPending: boolean
  canWrite: boolean
  onApprove: (request: ReturnRequest) => void
  onReject: (request: ReturnRequest) => void
  onMobileBack?: () => void
  onMobileShowContext?: () => void
}

function PhotoIcon({ kind }: { kind: ReturnPhotoKind }) {
  switch (kind) {
    case 'box':
      return <IconBox className="size-6" aria-hidden />
    case 'product':
      return <IconPackage className="size-6" aria-hidden />
    case 'label':
      return <IconTag className="size-6" aria-hidden />
    case 'defect':
      return <IconCamera className="size-6" aria-hidden />
  }
}

export function ReturnDetailPane({
  request,
  isPending,
  canWrite,
  onApprove,
  onReject,
  onMobileBack,
  onMobileShowContext,
}: ReturnDetailPaneProps) {
  const { locale, isRtl } = useDemoLocale()
  const strings = useRavandStrings()
  const t = getReturnsMessages(locale)
  const BackIcon = isRtl ? IconArrowRight : IconArrowLeft

  if (isPending) {
    return (
      <div className="flex h-full flex-col gap-4 p-5">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    )
  }

  if (!request) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconCircleCheck className="text-success" />
            </EmptyMedia>
            <EmptyTitle>{t.queue.emptyTitle}</EmptyTitle>
            <EmptyDescription>{t.detail.selectPrompt}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    )
  }

  const product = locale === 'en' ? request.productNameEn : request.productName
  const reasonText = locale === 'en' ? request.reasonEn : request.reasonFa
  const decisionNote =
    locale === 'en' ? request.decisionNoteEn : request.decisionNote
  const wait = formatWaitDuration(
    request.createdAt,
    locale,
    strings.formatNumber,
  )

  return (
    <div className="flex h-full min-h-0 flex-col bg-card">
      {/* Top header */}
      <div className="flex flex-col gap-2 border-b p-4">
        {(onMobileBack || onMobileShowContext) && (
          <div className="flex items-center justify-between gap-2 pb-1">
            {onMobileBack && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="-ms-2"
                onClick={onMobileBack}
              >
                <BackIcon data-icon="inline-start" />
                {t.detail.backToQueue}
              </Button>
            )}
            {onMobileShowContext && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onMobileShowContext}
              >
                <IconUser data-icon="inline-start" />
                {t.detail.showContext}
              </Button>
            )}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 dir="ltr" className="font-mono text-base font-semibold">
              {request.code}
            </h2>
            <Badge
              variant="secondary"
              color={RETURN_STATUS_COLORS[request.status]}
            >
              {RETURN_STATUS_LABELS[locale][request.status]}
            </Badge>
            {request.status === 'pending' && (
              <Badge
                variant="outline"
                color={wait.isOverdue ? 'warning' : undefined}
                className="gap-1"
              >
                <IconClock className="size-3" aria-hidden />
                {wait.label}
              </Badge>
            )}
          </div>
          <div className="text-end">
            <p className="text-xs text-muted-foreground">
              {t.detail.requestedAmount}
            </p>
            <p className="text-base font-semibold tabular-nums">
              {strings.formatMoney(request.amount)}
            </p>
          </div>
        </div>
      </div>

      {/* Scrollable body */}
      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-5 p-4">
          {/* Product summary */}
          <div className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 p-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <IconPackage className="size-5" aria-hidden />
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">
                  {product}
                </p>
                <p className="text-xs text-muted-foreground">
                  <span dir="ltr">{request.productSku}</span>
                  {' · '}
                  <span className="tabular-nums">
                    {t.detail.qty(strings.formatNumber(request.qty))}
                  </span>
                </p>
              </div>
            </div>
            {request.refundedAmount !== undefined && (
              <div className="shrink-0 text-end">
                <p className="text-xs text-muted-foreground">
                  {t.detail.refundedAmount}
                </p>
                <p className="text-sm font-semibold text-success tabular-nums">
                  {strings.formatMoney(request.refundedAmount)}
                </p>
              </div>
            )}
          </div>

          {/* Decision banner if done */}
          {request.status !== 'pending' && decisionNote && (
            <Alert
              variant={
                request.status === 'rejected' ? 'destructive' : 'default'
              }
              color={request.status === 'approved' ? 'success' : 'destructive'}
            >
              {request.status === 'approved' ? <IconCheck /> : <IconX />}
              <AlertTitle>{t.detail.decisionTitle}</AlertTitle>
              <AlertDescription>{decisionNote}</AlertDescription>
            </Alert>
          )}

          {/* Customer reason */}
          <section className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">{t.detail.reasonTitle}</h3>
              <Badge variant="outline">
                {RETURN_REASON_LABELS[locale][request.reasonCategory]}
              </Badge>
            </div>
            <blockquote className="rounded-xl border bg-muted/20 p-3.5 text-sm leading-relaxed text-foreground">
              {reasonText}
            </blockquote>
          </section>

          {/* Photos (only rendered when present) */}
          {request.photos.length > 0 && (
            <section className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">
                  {t.detail.photosTitle}
                </h3>
                <span className="text-xs text-muted-foreground">
                  {t.detail.photosNote}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {request.photos.map((photo) => (
                  <figure
                    key={photo.id}
                    className="flex flex-col overflow-hidden rounded-xl border bg-muted/40"
                  >
                    <div className="flex aspect-4/3 items-center justify-center bg-gradient-to-br from-muted to-muted/40 text-muted-foreground">
                      <PhotoIcon kind={photo.kind} />
                    </div>
                    <figcaption className="border-t bg-card px-2.5 py-2 text-xs text-muted-foreground">
                      {locale === 'en' ? photo.captionEn : photo.captionFa}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          <Separator />

          {/* History timeline */}
          <section className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold">{t.detail.historyTitle}</h3>
            <ol className="flex flex-col gap-3">
              {request.history.map((entry) => (
                <li key={entry.id} className="flex items-start gap-3 text-sm">
                  <span
                    aria-hidden
                    className={cn(
                      'mt-1.5 size-2 shrink-0 rounded-full',
                      entry.tone === 'success'
                        ? 'bg-success'
                        : entry.tone === 'destructive'
                          ? 'bg-destructive'
                          : entry.tone === 'warning'
                            ? 'bg-warning'
                            : 'bg-primary',
                    )}
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="text-foreground">
                      {locale === 'en' ? entry.actionEn : entry.actionFa}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <span>
                        {locale === 'en' ? entry.actorEn : entry.actorFa}
                      </span>
                      {' · '}
                      <span className="tabular-nums">
                        {strings.formatDate(entry.at, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </ScrollArea>

      {/* Always-in-view decision bar */}
      {request.status === 'pending' && (
        <div className="border-t bg-card p-3">
          {canWrite ? (
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                color="destructive"
                aria-keyshortcuts="R"
                onClick={() => onReject(request)}
              >
                <IconX data-icon="inline-start" />
                {t.detail.reject}
                <HotkeyKbd hotkey="R" aria-hidden />
              </Button>
              <Button
                type="button"
                color="success"
                aria-keyshortcuts="A"
                onClick={() => onApprove(request)}
              >
                <IconCheck data-icon="inline-start" />
                {t.detail.approve}
                <HotkeyKbd hotkey="A" aria-hidden />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <IconInfoCircle className="size-4 shrink-0" aria-hidden />
              <span>{t.detail.readOnlyNote}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
