import type { InlineConfig } from 'vite'

import { existsSync, realpathSync } from 'node:fs'
import { isAbsolute, join, resolve, sep } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defaultClientConditions } from 'vite'

import {
  APP_ROOT,
  DEMOS_DIR,
  PANEL_ROOT,
  RAVAND_DIR,
  REPO_ROOT,
  UI_DIR,
} from '../server/paths.ts'
import { previewDependencies } from './dependencies.ts'
import { jsxSourcePlugin } from './selector/jsx-shim.ts'

const uiSrc = join(UI_DIR, 'src')
// Vite reports importers by real path, which differs when the demos dir sits behind a symlink.
const demoRoots = () => [
  ...new Set([
    DEMOS_DIR,
    existsSync(DEMOS_DIR) ? realpathSync(DEMOS_DIR) : DEMOS_DIR,
  ]),
]

export function previewConfig({
  port,
  cacheDir,
}: {
  port: number
  cacheDir?: string
}): InlineConfig {
  return {
    configFile: false,
    // Parallel preview servers must not replace each other's optimizer generations.
    cacheDir: cacheDir ?? join(APP_ROOT, `node_modules/.vite-preview-${port}`),
    root: join(APP_ROOT, 'preview'),
    plugins: [
      {
        name: 'sketch-selector',
        transformIndexHtml() {
          return [
            {
              tag: 'script',
              attrs: { type: 'module', src: '/selector/client.ts' },
              injectTo: 'head',
            },
            {
              tag: 'script',
              attrs: { type: 'module', src: '/live/client.ts' },
              injectTo: 'head',
            },
          ]
        },
      },
      {
        // `@/` means two things, resolved by importer as in apps/demo: inside @bonyad/ui's source
        // it is shadcn's alias for packages/ui/src; inside a demo it is that demo's files/ folder.
        name: 'sketch-at-alias',
        enforce: 'pre',
        resolveId(source, importer, options) {
          if (!source.startsWith('@/') || !importer) return null
          const file = importer.split('?')[0]!
          let base: string | undefined
          if (file.startsWith(uiSrc + sep)) base = uiSrc
          for (const demos of demoRoots()) {
            if (!file.startsWith(demos + sep)) continue
            const id = file.slice(demos.length + 1).split(sep)[0]!
            base = join(demos, id, 'files')
          }
          if (!base) return null
          return this.resolve(join(base, source.slice(2)), importer, {
            ...options,
            skipSelf: true,
          })
        },
      },
      // Before the packages resolver below, which would send a demo's JSX to React's own runtime.
      jsxSourcePlugin(DEMOS_DIR),
      {
        // SKETCH_DEMOS_DIR can point outside the repository (Docker: /data/demos), where no
        // node_modules folder is a parent: a demo's packages resolve as the preview's own.
        name: 'sketch-demo-packages',
        enforce: 'pre',
        resolveId(source, importer, options) {
          if (!importer || !/^(?:@[^/]+\/)?[a-z]/i.test(source)) return null
          const file = importer.split('?')[0]!
          if (!demoRoots().some((demos) => file.startsWith(demos + sep)))
            return null
          return this.resolve(source, join(APP_ROOT, 'preview/main.tsx'), {
            ...options,
            skipSelf: true,
          })
        },
      },
      {
        // preview.css names the demos folder with a placeholder; it moves with SKETCH_DEMOS_DIR.
        name: 'sketch-demos-source',
        enforce: 'pre',
        transform(code, id) {
          if (!id.split('?')[0]!.endsWith('/preview/preview.css')) return null
          const demos = existsSync(DEMOS_DIR)
            ? realpathSync(DEMOS_DIR)
            : DEMOS_DIR
          return code.replace('__SKETCH_DEMOS_DIR__', demos)
        },
      },
      react(),
      tailwindcss(),
      {
        name: 'sketch-watch-demos',
        configureServer(server) {
          server.watcher.add(DEMOS_DIR)
          server.middlewares.use((req, _res, next) => {
            if (
              req.url?.startsWith('/demo/') &&
              req.headers.accept?.includes('text/html')
            ) {
              // Snapshot copies finish before the watcher necessarily invalidates transforms.
              // A new document must read the current demo, including its glob entry.
              for (const module of server.moduleGraph.idToModuleMap.values()) {
                if (
                  module.file?.startsWith(DEMOS_DIR + sep) ||
                  module.file === join(APP_ROOT, 'preview/demo-route.tsx')
                ) {
                  server.moduleGraph.invalidateModule(module)
                }
              }
            }
            next()
          })
        },
      },
    ],
    resolve: {
      // Run @bonyad/ravand's and @bonyad/ui's TypeScript source, as apps/demo does.
      conditions: [
        'ravand-source',
        'bonyad-source',
        ...defaultClientConditions,
      ],
      alias: [
        { find: '@sketch-demos', replacement: DEMOS_DIR },
        // Demos keep this scaffold import even when their directory is overridden.
        {
          find: /^(?:\.\.\/)+preview\//,
          replacement: join(APP_ROOT, 'preview') + '/',
        },
        // CSS @import ignores export conditions; point the two stylesheets at the sources too.
        {
          find: '@bonyad/ui/styles.css',
          replacement: join(uiSrc, 'styles/index.css'),
        },
        {
          find: '@bonyad/ravand/styles.css',
          replacement: join(RAVAND_DIR, 'src/styles.css'),
        },
      ],
      dedupe: [
        'react',
        'react-dom',
        '@ui-sdk/react',
        '@ui-sdk/core',
        'sonner',
        '@tanstack/react-hotkeys',
        '@tanstack/react-query',
        '@tanstack/react-router',
      ],
    },
    server: {
      port,
      strictPort: true,
      host: process.env.SKETCH_HOST ?? '127.0.0.1',
      fs: { allow: [APP_ROOT, REPO_ROOT, PANEL_ROOT, DEMOS_DIR] },
    },
    optimizeDeps: {
      entries: ['main.tsx'],
      include: previewDependencies,
      // New demo imports may need CommonJS interop, so keep runtime discovery available.
      noDiscovery: false,
      rolldownOptions: {
        plugins: [
          {
            name: 'sketch-scan-without-demos',
            resolveId(source, importer) {
              const file = isAbsolute(source)
                ? source
                : source.startsWith('.') && importer
                  ? resolve(importer, '..', source)
                  : ''
              // import.meta.glob expands demo imports even when main.tsx is the only entry.
              if (file.startsWith(DEMOS_DIR + sep))
                return { id: file, external: true }
              return null
            },
          },
        ],
      },
    },
    appType: 'spa',
  }
}
