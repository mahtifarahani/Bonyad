import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconBox } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { routeTitle } from '@/modules/Panel/i18n'
import { ProductsListPage } from '@/modules/Products/ListPage'
import { productsSearch } from '@/modules/Products/schemas'

export const Route = createFileRoute('/(app)/products/')({
  staticData: {
    get title() {
      return routeTitle('products')
    },
    icon: IconBox,
    permission: 'products.read',
    menu: { order: 4 },
    hotkey: ['G', 'P'],
  },
  validateSearch: productsSearch,
  search: { middlewares: tableSearchMiddlewares(productsSearch) },
  component: ProductsListPage,
})
