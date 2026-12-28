import { showModal } from '@bonyad/ravand/dialog'
import { Alert, AlertDescription } from '@bonyad/ui/alert'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import {
  IconBookmark,
  IconCalendarClock,
  IconDotsVertical,
  IconLock,
  IconStar,
  IconTrash,
  IconUsers,
  IconX,
} from '@tabler/icons-react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { useOrdersMessages } from '../../messages'
import {
  ORDER_DATE_PRESETS,
  type OrderDatePreset,
  type OrdersSearch,
  ordersSearch,
} from '../../schemas'
import {
  deleteOrderView,
  orderViewsQuery,
  type SavedOrderView,
  updateOrderView,
} from '../../viewsApi'
import { SaveViewDialog } from './SaveViewDialog'

/** URL keys that belong to a saved view (paging and view-id itself are excluded). */
const VIEW_KEYS = [
  'q',
  'status',
  'createdAt',
  'datePreset',
  'sort',
  'cols',
] as const

type ViewParams = Partial<Pick<OrdersSearch, (typeof VIEW_KEYS)[number]>>

function pickViewParams(search: OrdersSearch): ViewParams {
  const out: ViewParams = {}
  if (search.q) out.q = search.q
  if (search.status?.length) out.status = [...search.status].sort()
  if (search.createdAt) out.createdAt = search.createdAt
  if (search.datePreset) out.datePreset = search.datePreset
  if (search.sort && search.sort !== '-createdAt') out.sort = search.sort
  if (search.cols) out.cols = search.cols
  return out
}

function normalizeViewParams(raw: Record<string, unknown>): {
  params: ViewParams
  dropped: boolean
} {
  const parsed = ordersSearch.safeParse(raw)
  const valid = parsed.success ? pickViewParams(parsed.data) : {}
  const allowed = new Set<string>(VIEW_KEYS)
  let dropped = !parsed.success

  for (const [key, value] of Object.entries(raw)) {
    if (value === undefined || value === null) continue
    if (!allowed.has(key)) {
      dropped = true
      continue
    }
    const next = valid[key as keyof ViewParams]
    if (Array.isArray(value)) {
      const nextArr = Array.isArray(next) ? next : []
      if (nextArr.length !== value.length) dropped = true
    } else if (key === 'sort' && value === '-createdAt') {
      continue
    } else if (next !== value) {
      dropped = true
    }
  }

  return { params: valid, dropped }
}

function sameParams(a: ViewParams, b: ViewParams): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

interface OrderSavedViewsProps {
  search: OrdersSearch
  onApply: (next: Partial<OrdersSearch>) => void
}

/**
 * Saved views bar for a list: the URL stays the single source of truth, and each saved view is a
 * named set of URL parameters (filters, sort, relative date preset and visible columns) stored on
 * the backend.
 */
export function OrderSavedViews({ search, onApply }: OrderSavedViewsProps) {
  const { locale, t } = useOrdersMessages()
  const viewsQuery = useQuery(orderViewsQuery())
  const update = useMutation(updateOrderView())
  const remove = useMutation(deleteOrderView())
  const [droppedWarning, setDroppedWarning] = useState(false)

  const views = viewsQuery.data ?? []
  const activeView = views.find((v) => v.id === search.savedView)
  const currentParams = pickViewParams(search)
  const activeParams = activeView
    ? normalizeViewParams(activeView.params).params
    : null
  const isModified = Boolean(
    activeView && activeParams && !sameParams(currentParams, activeParams),
  )
  const hasAnyParam = Object.keys(currentParams).length > 0

  const labelOf = (view: SavedOrderView) =>
    locale === 'en' && view.nameEn ? view.nameEn : view.name

  const applyView = (view: SavedOrderView) => {
    const { params, dropped } = normalizeViewParams(view.params)
    setDroppedWarning(dropped)
    onApply({
      q: params.q,
      status: params.status,
      createdAt: params.createdAt,
      datePreset: params.datePreset,
      sort: params.sort ?? '-createdAt',
      cols: params.cols,
      savedView: view.id,
      page: undefined,
    })
  }

  const clearView = () => {
    setDroppedWarning(false)
    onApply({
      q: undefined,
      status: undefined,
      createdAt: undefined,
      datePreset: undefined,
      sort: '-createdAt',
      cols: undefined,
      savedView: undefined,
      page: undefined,
    })
  }

  const setDatePreset = (preset: OrderDatePreset | undefined) => {
    onApply({
      datePreset: preset,
      createdAt: undefined,
      page: undefined,
    })
  }

  const openSaveDialog = () =>
    void showModal(SaveViewDialog, {
      params: currentParams as Record<string, unknown>,
      onSaved: (saved) => {
        setDroppedWarning(false)
        onApply({ savedView: saved.id })
      },
    })

  return (
    <div className="flex flex-col gap-2">
      <section
        aria-label={t.views.label}
        className="flex flex-wrap items-center gap-1.5"
      >
        <Button
          type="button"
          size="sm"
          variant={!activeView ? 'secondary' : 'ghost'}
          onClick={clearView}
        >
          {t.views.all}
        </Button>

        {views.map((view) => {
          const selected = activeView?.id === view.id
          return (
            <div key={view.id} className="inline-flex items-center">
              <Button
                type="button"
                size="sm"
                variant={selected ? 'secondary' : 'ghost'}
                className="gap-1.5"
                onClick={() => applyView(view)}
              >
                {view.isDefault ? (
                  <IconStar className="size-3.5 text-warning" aria-hidden />
                ) : view.scope === 'shared' ? (
                  <IconUsers
                    className="size-3.5 text-muted-foreground"
                    aria-hidden
                  />
                ) : (
                  <IconLock
                    className="size-3.5 text-muted-foreground"
                    aria-hidden
                  />
                )}
                <span>{labelOf(view)}</span>
              </Button>
              {selected && (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label={t.views.viewActions(labelOf(view))}
                      >
                        <IconDotsVertical className="size-3.5" />
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="start">
                    {!view.isDefault && (
                      <DropdownMenuItem
                        onSelect={() =>
                          update.mutate({ id: view.id, isDefault: true })
                        }
                      >
                        <IconStar />
                        {t.views.setDefault}
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() => {
                        remove.mutate(view.id, {
                          onSuccess: () => clearView(),
                        })
                      }}
                    >
                      <IconTrash />
                      {t.views.deleteView}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          )
        })}

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                size="sm"
                variant={search.datePreset ? 'secondary' : 'outline'}
                className="gap-1.5 border-dashed"
              >
                <IconCalendarClock className="size-3.5" aria-hidden />
                <span>
                  {search.datePreset
                    ? t.views.presets[search.datePreset]
                    : t.views.relativeDate}
                </span>
              </Button>
            }
          />
          <DropdownMenuContent align="start">
            {ORDER_DATE_PRESETS.map((preset) => (
              <DropdownMenuItem
                key={preset}
                onSelect={() => setDatePreset(preset)}
              >
                {t.views.presets[preset]}
              </DropdownMenuItem>
            ))}
            {search.datePreset && (
              <DropdownMenuItem onSelect={() => setDatePreset(undefined)}>
                <IconX />
                {t.views.clearPreset}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {isModified && activeView && (
          <div className="ms-auto flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary" color="warning">
              {t.views.modified}
            </Badge>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={update.isPending}
              onClick={() =>
                update.mutate({
                  id: activeView.id,
                  params: currentParams as Record<string, unknown>,
                })
              }
            >
              {t.views.save}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={openSaveDialog}
            >
              {t.views.saveAsNew}
            </Button>
          </div>
        )}

        {!activeView && hasAnyParam && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="ms-auto gap-1.5"
            onClick={openSaveDialog}
          >
            <IconBookmark className="size-3.5" aria-hidden />
            {t.views.saveView}
          </Button>
        )}
      </section>

      {droppedWarning && (
        <Alert color="warning">
          <AlertDescription className="flex items-center justify-between gap-2">
            <span>{t.views.droppedFilters}</span>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label={t.views.clearPreset}
              onClick={() => setDroppedWarning(false)}
            >
              <IconX className="size-3.5" />
            </Button>
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
