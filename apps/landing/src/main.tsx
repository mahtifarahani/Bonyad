import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  RouterProvider,
  Link,
} from '@tanstack/react-router'
import { loadArticle } from './docs/article'
import './styles.css'

const root = createRootRoute()
const landing = createRoute({
  getParentRoute: () => root,
  path: '/',
  component: lazyRouteComponent(() => import('./App'), 'App'),
})
const sketch = createRoute({
  getParentRoute: () => root,
  path: 'sketch',
  component: lazyRouteComponent(() => import('./SketchPage'), 'SketchPage'),
})
const docs = createRoute({
  getParentRoute: () => root,
  path: 'docs',
  component: lazyRouteComponent(() => import('./docs/main'), 'DocsShell'),
})
const article = lazyRouteComponent(() => import('./docs/main'), 'Article')
const overview = createRoute({
  getParentRoute: () => docs,
  path: '/',
  loader: ({ abortController }) => loadArticle('/docs', abortController.signal),
  component: article,
})
const page = createRoute({
  getParentRoute: () => docs,
  path: '$',
  loader: ({ location, abortController }) =>
    loadArticle(location.pathname, abortController.signal),
  component: article,
})
const router = createRouter({
  routeTree: root.addChildren([
    landing,
    sketch,
    docs.addChildren([overview, page]),
  ]),
  defaultPreload: 'intent',
  defaultStaleTime: Infinity,
  defaultGcTime: 120_000,
  scrollRestoration: true,
  defaultErrorComponent: () => (
    <main className="p-8">
      Could not load this page. <a href={location.href}>Retry</a> or{' '}
      <Link to="/docs">open documentation</Link>.
    </main>
  ),
})

void router.load().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
})
