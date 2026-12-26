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
import { DOCS_LANGUAGES, loadDocs, toDocs } from './docs/language'
import { I18nProvider } from './i18n/context'
import {
  detectInitialLanguage,
  loadCopy,
  type LanguageCode,
} from './i18n/languages'
import './styles.css'

const initialCode = detectInitialLanguage()
// A docs address without a language opens in the visitor's, as the landing page does.
if (/^\/docs(\/|$)/.test(location.pathname)) {
  const isEnglish = toDocs('en', location.pathname) === location.pathname
  if (isEnglish)
    history.replaceState(
      history.state,
      '',
      toDocs(initialCode, location.pathname) + location.search + location.hash,
    )
}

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
const docsShell = lazyRouteComponent(() => import('./docs/main'), 'DocsShell')
const article = lazyRouteComponent(() => import('./docs/main'), 'Article')
const docsRoutes = (lang: LanguageCode) => {
  const path = lang === 'en' ? 'docs' : 'docs/' + lang
  const docs = createRoute({
    getParentRoute: () => root,
    path,
    loader: () => loadDocs(lang),
    component: docsShell,
  })
  const overview = createRoute({
    getParentRoute: () => docs,
    path: '/',
    loader: ({ abortController }) =>
      loadArticle('/' + path, abortController.signal),
    component: article,
  })
  const page = createRoute({
    getParentRoute: () => docs,
    path: '$',
    loader: ({ location, abortController }) =>
      loadArticle(location.pathname, abortController.signal),
    component: article,
  })
  return docs.addChildren([overview, page])
}
const router = createRouter({
  routeTree: root.addChildren([
    landing,
    sketch,
    ...DOCS_LANGUAGES.map(({ code }) => docsRoutes(code)),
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

void Promise.all([
  router.load(),
  // A language that fails to load must not leave the page blank: English shows instead.
  loadCopy(initialCode).catch(() => undefined),
]).then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <I18nProvider initialCode={initialCode}>
        <RouterProvider router={router} />
      </I18nProvider>
    </StrictMode>,
  )
})
