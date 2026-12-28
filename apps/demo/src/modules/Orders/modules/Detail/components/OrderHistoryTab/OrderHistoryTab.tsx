import { useRavandStrings } from '@bonyad/ravand/app'
import { Badge } from '@bonyad/ui/badge'
import { Card, CardContent } from '@bonyad/ui/card'
import { Label } from '@bonyad/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import { Skeleton } from '@bonyad/ui/skeleton'
import { Switch } from '@bonyad/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@bonyad/ui/table'
import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { useId, useMemo, useState } from 'react'

import { orderAuditQuery } from '../../../../api'
import {
  getOrderStatusLabels,
  getPaymentMethodLabels,
} from '../../../../constants'
import { useOrdersMessages } from '../../../../messages'
import type {
  OrderAuditChange,
  OrderAuditEntry,
  OrderStatus,
  PaymentMethod,
} from '../../../../types'

const parentRoute = getRouteApi('/(app)/orders/$id')

/**
 * Record history tab: displays server-recorded field changes (who, when, field, before → after),
 * formatted through the same formatters as the record page. System events are folded by default
 * and can be expanded with a switch.
 */
export function OrderHistoryTab() {
  const { id } = parentRoute.useParams()
  const ravand = useRavandStrings()
  const { locale, t } = useOrdersMessages()
  const switchId = useId()
  const [actorId, setActorId] = useState<string>('all')
  const [showSystem, setShowSystem] = useState(false)

  const history = useQuery(orderAuditQuery(id))
  const entries = history.data ?? []

  const statusLabels = getOrderStatusLabels(locale)
  const paymentLabels = getPaymentMethodLabels(locale)

  const fieldLabels: Record<OrderAuditChange['field'], string> = {
    status: t.fields.status,
    total: t.fields.total,
    shippingFee: t.fields.shippingFee,
    paymentMethod: t.fields.paymentMethod,
    note: t.fields.note,
  }

  const formatFieldValue = (
    field: OrderAuditChange['field'],
    value: string | number | null,
  ): string => {
    if (value === null || value === '') return t.history.emptyValue
    if (field === 'total' || field === 'shippingFee') {
      return ravand.formatMoney(Number(value))
    }
    if (field === 'status') {
      return statusLabels[value as OrderStatus] ?? String(value)
    }
    if (field === 'paymentMethod') {
      return paymentLabels[value as PaymentMethod] ?? String(value)
    }
    return String(value)
  }

  const actors = useMemo(() => {
    const map = new Map<string, string>()
    for (const entry of history.data ?? []) {
      if (entry.actor.kind === 'user') {
        map.set(
          entry.actor.id,
          locale === 'en' ? entry.actor.nameEn : entry.actor.name,
        )
      }
    }
    return [...map.entries()]
  }, [history.data, locale])

  const systemCount = entries.filter((e) => e.actor.kind === 'system').length

  const visibleEntries = entries.filter((entry) => {
    if (!showSystem && entry.actor.kind === 'system') return false
    if (actorId !== 'all' && entry.actor.id !== actorId) return false
    return true
  })

  if (history.isPending) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true">
        <Skeleton className="h-10 w-64 rounded-lg" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Select
          value={actorId}
          onValueChange={(next) => setActorId(next ?? 'all')}
        >
          <SelectTrigger
            aria-label={t.history.actorFilter}
            className="w-full sm:w-56"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.history.allActors}</SelectItem>
            {actors.map(([key, name]) => (
              <SelectItem key={key} value={key}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {systemCount > 0 && (
          <div className="flex items-center gap-2">
            <Switch
              id={switchId}
              checked={showSystem}
              onCheckedChange={setShowSystem}
            />
            <Label htmlFor={switchId} className="cursor-pointer font-normal">
              {t.history.showSystem(ravand.formatNumber(systemCount))}
            </Label>
          </div>
        )}
      </div>

      {visibleEntries.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            {t.history.empty}
          </CardContent>
        </Card>
      ) : (
        <ol className="flex flex-col gap-3">
          {visibleEntries.map((entry: OrderAuditEntry) => (
            <li key={entry.id}>
              <Card>
                <CardContent className="flex flex-col gap-3 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">
                        {locale === 'en'
                          ? entry.actor.nameEn
                          : entry.actor.name}
                      </span>
                      {entry.actor.kind === 'system' && (
                        <Badge variant="secondary">
                          {t.history.systemBadge}
                        </Badge>
                      )}
                      <span className="text-sm text-muted-foreground">
                        {locale === 'en' ? entry.summaryEn : entry.summary}
                      </span>
                    </div>
                    <time
                      dateTime={entry.at}
                      className="text-xs text-muted-foreground tabular-nums"
                    >
                      {ravand.formatDate(entry.at, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </time>
                  </div>

                  {entry.changes.length > 0 && (
                    <div className="overflow-x-auto rounded-lg border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t.history.fieldColumn}</TableHead>
                            <TableHead>{t.history.oldValueColumn}</TableHead>
                            <TableHead>{t.history.newValueColumn}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {entry.changes.map((change) => (
                            <TableRow key={change.field}>
                              <TableCell className="font-medium">
                                {fieldLabels[change.field]}
                              </TableCell>
                              <TableCell className="text-muted-foreground line-through">
                                {formatFieldValue(
                                  change.field,
                                  change.oldValue,
                                )}
                              </TableCell>
                              <TableCell className="font-medium">
                                {formatFieldValue(
                                  change.field,
                                  change.newValue,
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
