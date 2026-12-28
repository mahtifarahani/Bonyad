import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import {
  defaultClientConditions,
  defaultServerConditions,
  defineConfig,
  type Connect,
} from 'vite'

const root = resolve(import.meta.dirname, '../..')
const uiSrc = resolve(root, 'packages/ui/src')
const storybookDir = resolve(root, 'apps/storybook')
// shadcn's examples: English ones for the docs, Persian ones from Storybook.
const exampleDirs = [
  resolve(import.meta.dirname, 'src/docs/examples'),
  resolve(storybookDir, 'src/examples'),
].map((dir) => dir.replaceAll('\\', '/') + '/')
const isExample = (id: string) =>
  exampleDirs.some((dir) => id.replaceAll('\\', '/').startsWith(dir))
const landingImporter = resolve(import.meta.dirname, 'src/docs/main.tsx')
const exampleFrame = resolve(import.meta.dirname, 'src/docs/example-frame.tsx')

const docsRoutes: Connect.NextHandleFunction = (req, res, next) => {
  const pathname = req.url?.split('?')[0]
  if (pathname && /\.(md|txt)$/.test(pathname))
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  if (pathname && /^\/docs(\/[\w-]+)*\/?$/.test(pathname)) {
    req.url = pathname.replace(/\/$/, '') + '/index.html'
  }
  next()
}
const generated = resolve(import.meta.dirname, 'src/docs/generated')
const pages = readdirSync(generated).flatMap<{ url: string }>(
  (file) => JSON.parse(readFileSync(resolve(generated, file), 'utf8')).pages,
)

export default defineConfig({
  plugins: [
    {
      name: 'bonyad-docs-examples',
      enforce: 'pre',
      resolveId(source, importer, options) {
        if (!importer || !isExample(importer)) return null
        if (source === './example') return exampleFrame
        // The libraries come from this app, also for Storybook's files: a deploy of the landing page
        // installs only its own dependencies.
        if (/^(?!\.|@\/|next\/)/.test(source))
          return this.resolve(source, landingImporter, options)
        return null
      },
      transform(code, id) {
        const cleanId = id.split('?')[0]
        if (!isExample(cleanId) || !cleanId.endsWith('-example.tsx'))
          return null
        const names = [...code.matchAll(/^function\s+(\w+)\s*\(/gm)].map(
          (match) => match[1],
        )
        if (names.length === 0) {
          const defaultName = code.match(
            /^export\s+default\s+function\s+(\w+)\s*\(/m,
          )?.[1]
          if (!defaultName) return null
          return { code: `${code}\nexport { ${defaultName} }\n`, map: null }
        }
        return { code: `${code}\nexport { ${names.join(', ')} }\n`, map: null }
      },
    },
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
          if (localStorage.getItem('bonyad-docs-theme') === 'dark') document.documentElement.classList.add('dark')
        } catch {}`,
          },
        ]
      },
      configureServer(server) {
        server.middlewares.use(docsRoutes)
      },
      configurePreviewServer(server) {
        server.middlewares.use(docsRoutes)
        // The prerendered landing pages: /fa, /sketch, /fa/sketch…
        server.middlewares.use((req, _res, next) => {
          const pathname = req.url?.split('?')[0]
          if (
            pathname &&
            existsSync(resolve('dist', '.' + pathname, 'index.html'))
          )
            req.url = pathname.replace(/\/$/, '') + '/index.html'
          next()
        })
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
    conditions: ['ravand-source', 'bonyad-source', ...defaultClientConditions],
    alias: [
      {
        find: '@bonyad/ui/styles.css',
        replacement: resolve(uiSrc, 'styles/index.css'),
      },
      { find: /^@\/(.*)$/, replacement: `${uiSrc}/$1` },
      {
        find: 'next/image',
        replacement: resolve(storybookDir, 'src/shims/next-image.tsx'),
      },
      {
        find: 'next/link',
        replacement: resolve(storybookDir, 'src/shims/next-link.tsx'),
      },
    ],
    dedupe: ['react', 'react-dom', '@ui-sdk/react', '@ui-sdk/core'],
  },
  // The prerender build reads the packages' source too: a deploy has no built packages.
  ssr: {
    resolve: {
      conditions: [
        'ravand-source',
        'bonyad-source',
        ...defaultServerConditions,
      ],
    },
  },
  server: { port: 5185, fs: { allow: [root] } },
  preview: { port: 5185 },
})
