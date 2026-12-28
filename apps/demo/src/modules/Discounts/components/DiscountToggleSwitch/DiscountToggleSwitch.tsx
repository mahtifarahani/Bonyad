import { useCan } from '@bonyad/ravand/router'
import { toISODate } from '@bonyad/ui/lib/locale'
import { Switch } from '@bonyad/ui/switch'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { useDemoLocale } from '@/modules/Panel/i18n'

import {
  discountKeys,
  type DiscountsListResponse,
  toggleDiscount,
} from '../../api'
import { getDiscountsMessages } from '../../messages'
import type { Discount, DiscountStatus } from '../../types'

function optimisticStatus(
  discount: Discount,
  enabled: boolean,
): DiscountStatus {
  const today = toISODate(new Date())
  if (discount.endsAt < today) return 'ended'
  if (!enabled) return 'off'
  if (discount.startsAt > today) return 'scheduled'
  return 'active'
}

export function DiscountToggleSwitch({ discount }: { discount: Discount }) {
  const { locale } = useDemoLocale()
  const t = getDiscountsMessages(locale).columns
  const can = useCan()
  const queryClient = useQueryClient()

  const toggle = useMutation({
    ...toggleDiscount(),
    onMutate: async ({ id, enabled }) => {
      await queryClient.cancelQueries({ queryKey: discountKeys.lists() })
      const snapshots = queryClient.getQueriesData<DiscountsListResponse>({
        queryKey: discountKeys.lists(),
      })
      queryClient.setQueriesData<DiscountsListResponse>(
        { queryKey: discountKeys.lists() },
        (current) => {
          if (!current) return current
          return {
            ...current,
            items: current.items.map((item) =>
              item.id === id
                ? {
                    ...item,
                    enabled,
                    status: optimisticStatus(item, enabled),
                  }
                : item,
            ),
          }
        },
      )
      return { snapshots }
    },
    onError: (_error, _variables, context) => {
      for (const [key, data] of context?.snapshots ?? []) {
        queryClient.setQueryData(key, data)
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: discountKeys.lists() })
    },
  })

  const disabled = !can('discounts.write') || discount.status === 'ended'

  return (
    <Switch
      size="sm"
      checked={discount.enabled}
      disabled={disabled}
      aria-label={t.toggleAria(discount.code)}
      onCheckedChange={(checked) =>
        toggle.mutate({ id: discount.id, enabled: checked })
      }
    />
  )
}
