import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'

import ChatPage from './chat/ChatPage'
import { AppFrame } from './frame/app-frame'
import { NotFound, RouteError } from './frame/RouteError'
import MetricsPage from './metrics/MetricsPage'

const rootRoute = createRootRoute({
  component: AppFrame,
  errorComponent: RouteError,
  notFoundComponent: NotFound,
})

// One layout for the start screen and every chat, so switching chats keeps ChatPage mounted.
const chatRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'chat',
  component: ChatPage,
})
const startRoute = createRoute({
  getParentRoute: () => chatRoute,
  path: '/',
  component: Outlet,
})
const chatIdRoute = createRoute({
  getParentRoute: () => chatRoute,
  path: 'c/$id',
  component: Outlet,
})
const metricsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'metrics',
  component: MetricsPage,
})
const metricsIdRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'metrics/$id',
  component: MetricsPage,
})

const router = createRouter({
  routeTree: rootRoute.addChildren([
    chatRoute.addChildren([startRoute, chatIdRoute]),
    metricsRoute,
    metricsIdRoute,
  ]),
})

export default function App() {
  return <RouterProvider router={router} />
}
