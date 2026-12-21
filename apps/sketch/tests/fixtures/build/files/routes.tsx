import type { AnyRoute } from '@tanstack/react-router'

import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconTicket } from '@tabler/icons-react'
import { createRoute } from '@tanstack/react-router'

import { CouponsListPage } from '@/modules/Coupons/ListPage'
import { couponsSearch } from '@/modules/Coupons/schemas'

import { panelRoute } from '../../../preview/mini-panel'

const coupons = createRoute({
  getParentRoute: () => panelRoute,
  path: '/coupons',
  staticData: { title: 'کوپن‌ها', icon: IconTicket, menu: { order: 1 } },
  validateSearch: couponsSearch,
  search: { middlewares: tableSearchMiddlewares(couponsSearch) },
  component: CouponsListPage,
})

export const routes: AnyRoute[] = [coupons]
