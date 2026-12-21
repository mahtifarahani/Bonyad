import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defaultClientConditions, defineConfig, type Connect } from 'vite'

const root = resolve(import.meta.dirname, '../..')
const uiSrc = resolve(root, 'packages/ui/src')

const docsRoutes: Connect.NextHandleFunction = (req, _res, next) => {
  const pathname = req.url?.split('?')[0]
  if (pathname && /^\/docs(\/[\w-]+)*\/?$/.test(pathname)) {
    req.url = pathname.replace(/\/$/, '') + '/index.html'
  }
  next()
}
const pages: { url: string }[] = JSON.parse(
  readFileSync(resolve(import.meta.dirname, 'src/docs/generated.json'), 'utf8'),
)

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'bonyad-docs',
      transformIndexHtml() {
        return [
          {
            tag: 'script',
            injectTo: 'head-prepend',
            children: `try {
          if (localStorage.getItem('bonyad-docs-theme') === 'light') document.documentElement.classList.remove('dark')
        } catch {}`,
          },
        ]
      },
      configureServer(server) {
        server.middlewares.use(docsRoutes)
      },
      configurePreviewServer(server) {
        server.middlewares.use(docsRoutes)
      },
    },
  ],
  build: {
    rolldownOptions: {
      input: [
        'index.html',
        ...pages.map((page) => '.' + page.url + '/index.html'),
      ],
    },
  },
  resolve: {
    conditions: ['bonyad-source', ...defaultClientConditions],
    alias: [
      {
        find: '@bonyad/ui/styles.css',
        replacement: resolve(uiSrc, 'styles/index.css'),
      },
      { find: /^@\/(.*)$/, replacement: `${uiSrc}/$1` },
    ],
    dedupe: ['react', 'react-dom', '@base-ui/react'],
  },
  server: { port: 5185, fs: { allow: [root] } },
  preview: { port: 5185 },
})
