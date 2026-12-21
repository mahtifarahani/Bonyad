import {
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'

import { SiteShell } from './components/SiteShell'
import { BrandbookPage } from './pages/BrandbookPage'
import { ComponentsPage } from './pages/ComponentsPage'
import { ConfigsPage } from './pages/ConfigsPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RavandPage } from './pages/RavandPage'
import { WikiArticlePage } from './pages/WikiArticlePage'
import { WikiPage } from './pages/WikiPage'

const root = createRootRoute({
  component: SiteShell,
  notFoundComponent: NotFoundPage,
})
const parent = () => root

const routeTree = root.addChildren([
  createRoute({ getParentRoute: parent, path: '/', component: HomePage }),
  createRoute({
    getParentRoute: parent,
    path: 'components',
    component: ComponentsPage,
  }),
  createRoute({
    getParentRoute: parent,
    path: 'ravand',
    component: RavandPage,
  }),
  createRoute({
    getParentRoute: parent,
    path: 'brandbook',
    component: BrandbookPage,
  }),
  createRoute({
    getParentRoute: parent,
    path: 'configs',
    component: ConfigsPage,
  }),
  createRoute({ getParentRoute: parent, path: 'wiki', component: WikiPage }),
  createRoute({
    getParentRoute: parent,
    path: 'wiki/$slug',
    component: WikiArticlePage,
  }),
])

export const router = createRouter({
  routeTree,
  scrollRestoration: true,
  defaultPreload: 'intent',
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
