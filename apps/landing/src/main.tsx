import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  RouterProvider,
  Link,
} from '@tanstack/react-router'

import { loadArticle } from './docs/article'
import {
  DOCS_LANGUAGES,
  languageInPath,
  loadDocs,
  toLanguage,
} from './docs/language'
import { I18nProvider } from './i18n/context'
import {
  detectInitialLanguage,
  loadCopy,
  type LanguageCode,
} from './i18n/languages'
import { landingRoutes } from './landing-routes'
import './styles.css'

// An address without a language opens in the visitor's. The others are what they say.
const inPath = languageInPath(location.pathname)
const initialCode = inPath ?? detectInitialLanguage()
if (!inPath && initialCode !== 'en') {
  const search = new URLSearchParams(location.search)
  search.delete('lang')
  history.replaceState(
    history.state,
    '',
    toLanguage(initialCode, location.pathname) +
      (search.size ? '?' + search : '') +
      location.hash,
  )
}

const root = createRootRoute()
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
    ...landingRoutes(root),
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
  // Hidden by the script in index.html while the page was in another language.
  document.documentElement.style.visibility = ''
  const rootEl = document.getElementById('root')!
  const app = (
    <StrictMode>
      <I18nProvider initialCode={initialCode}>
        <RouterProvider router={router} />
      </I18nProvider>
    </StrictMode>
  )
  const currentPath = location.pathname.replace(/\/+$/, '') || '/'
  if (rootEl.hasChildNodes() && rootEl.dataset.prerendered === currentPath) {
    // Match the SSR match tree (no extra root Suspense wrapper in Matches).
    router.ssr = { manifest: undefined }
    hydrateRoot(rootEl, app)
  } else {
    createRoot(rootEl).render(app)
  }
})
