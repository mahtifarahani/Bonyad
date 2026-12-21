import type { AnyRoute } from '@tanstack/react-router'

// One route per page, as apps/demo's route files but code-based. Each one hangs under the panel:
//
//   import { panelRoute } from '../../../preview/mini-panel';
//   import { OrdersListPage } from '@/modules/Orders/ListPage';
//
//   const orders = createRoute({
//     getParentRoute: () => panelRoute,
//     path: '/orders',
//     staticData: { title: 'سفارش‌ها', icon: IconPackage, menu: { order: 1 } },
//     component: OrdersListPage,
//   });
//
// staticData also takes description, permission, tab, hotkey and menu.bottom (the mobile bar).
// Route options only: no hooks, components or fetching here (ravand check).
export const routes: AnyRoute[] = []
