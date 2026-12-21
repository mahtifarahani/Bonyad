// Builds the @bonyad/ravand knowledge manifest: every public export with its TSDoc and signature,
// resolved through the module's index.ts, plus the recipes (real demo files).
import { existsSync } from 'node:fs'
import { join, relative } from 'node:path'

import { findDeclaration, read, reExports, resolveImport } from './source.mjs'

const MODULE_SUMMARIES = {
  app: 'One-time panel setup: RavandProvider (RTL, tooltips, modals, toasts, error adapter) and createQueryClient.',
  router:
    'Typed route staticData (title, icon, menu, permission), guard(), useCan, useMenu, useBreadcrumbs and the default pages.',
  table:
    'TanStack Table v9 via createTableHook, shadcn data-table parts, cells, and list state in the URL (tableSearch → useTableSearch).',
  form: 'TanStack Form via createFormHook with every @bonyad/ui input bound as field.<Name>, Form, FormActions, SubmitButton, useLeaveGuard.',
  layouts:
    'MainLayout (sidebar from useMenu), PageLayout (title + breadcrumbs + actions), TabLayout, MainLayoutError.',
  dialog:
    'Modals opened from code (createModal/showModal), showConfirm, ConfirmButton and FormDialog (Dialog on desktop, Drawer on mobile).',
}

export const RAVAND_RULES = [
  'Import from module subpaths only: `@bonyad/ravand/{app,router,table,form,layouts,dialog}`. Components come from `@bonyad/ui/<name>`.',
  'Route files are thin: `createFileRoute` with staticData, validateSearch, loader and `component: <Feature><Role>Page`. Logic lives in `src/modules/<Feature>/`.',
  'A module has `schemas.ts` (zod search/form schemas), `api.ts` (query options + mutations; the only file that calls the HTTP client), `constants.ts`, `<Feature><Role>Page.tsx` and `components/<Name>/<Name>.tsx`.',
  'Cross-module imports go through the `@/` alias (`@/modules/Panel/...`), never `../../`.',
  'List state is the URL: declare it with `tableSearch(...)`, use it in `validateSearch` with `search: { middlewares: tableSearchMiddlewares(schema) }`, read it with `useTableSearch(Route)`, pass it to `useAppTable`.',
  'Forms use `useAppForm` and `form.AppField` with `field.<Input>`; never wire `@bonyad/ui` inputs to TanStack Form by hand.',
  'Dialogs are opened from code: `createModal(Component)` + `showModal(Modal, props)`, `showConfirm({...})` or `ConfirmButton`; FormDialog for a form in a dialog.',
  'Permissions come from route `staticData.permission`; `guard()` once on the protected layout; `useCan()` in components.',
  "Errors: mutations show a toast through the app's `ErrorsAdapter`; set `meta: { errorMessage }` instead of try/catch.",
  'Anything that breaks a rule is marked `// ravand-escape: <reason>` so `ravand check` can count it.',
]

function exportsOf(srcDir, moduleName) {
  const indexFile = join(srcDir, moduleName, 'index.ts')
  const index = read(indexFile)
  const header = /^\/\/ (.*(?:\n\/\/ .*)*)/
    .exec(index)?.[1]
    ?.replace(/\n\/\/ /g, ' ')
  const exports = []
  for (const statement of reExports(index)) {
    let file = resolveImport(indexFile, statement.from)
    let text = file ? read(file) : ''
    for (const { local, exported, isType } of statement.names) {
      let declaration = text ? findDeclaration(text, local) : undefined
      let declaredIn = file
      // Re-exported again (e.g. form re-exports FormActionsTarget from dialog): follow one level.
      if (!declaration && text) {
        for (const inner of reExports(text)) {
          if (inner.names.some((name) => name.exported === local)) {
            const innerFile = resolveImport(file, inner.from)
            if (innerFile) {
              declaration = findDeclaration(read(innerFile), local)
              declaredIn = innerFile
            }
          }
        }
      }
      exports.push({
        name: exported,
        module: moduleName,
        kind: declaration?.kind ?? (isType ? 'type' : 'value'),
        typeOnly: isType,
        description: declaration?.jsdoc?.description ?? '',
        examples: declaration?.jsdoc?.examples ?? [],
        tags: declaration?.jsdoc?.tags ?? {},
        signature: declaration?.source,
        file: declaredIn ? relative(join(srcDir, '..'), declaredIn) : undefined,
      })
    }
  }
  return { header, exports }
}

function recipes(root) {
  const demoSrc = join(root, 'apps/demo/src')
  const data = JSON.parse(read(join(root, 'apps/demo/recipes.json')))
  return data.recipes.map((recipe) => ({
    ...recipe,
    files: recipe.files.map((path) => {
      const file = join(demoSrc, path)
      if (!existsSync(file))
        throw new Error(
          `recipes.json: ${recipe.slug} lists a missing file ${path}`,
        )
      return { path: `src/${path}`, code: read(file) }
    }),
  }))
}

export function buildRavandManifest(root) {
  const pkg = JSON.parse(read(join(root, 'packages/ravand/package.json')))
  const srcDir = join(root, 'packages/ravand/src')
  const modules = Object.keys(pkg.exports)
    .filter(
      (key) =>
        typeof pkg.exports[key] === 'object' &&
        pkg.exports[key]['ravand-source']?.endsWith('/index.ts'),
    )
    .map((key) => key.slice(2))
  return {
    package: pkg.name,
    version: pkg.version,
    description: pkg.description,
    rules: RAVAND_RULES,
    peerDependencies: pkg.peerDependencies ?? {},
    modules: modules.map((name) => {
      const { header, exports } = exportsOf(srcDir, name)
      return {
        name,
        importPath: `${pkg.name}/${name}`,
        summary: MODULE_SUMMARIES[name] ?? header ?? '',
        exports,
      }
    }),
    recipes: recipes(root),
    guidelines: read(join(root, 'docs/ravand-guidelines.md')),
    readme: read(join(root, 'packages/ravand/README.md')),
  }
}
