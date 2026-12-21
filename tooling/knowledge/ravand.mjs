// Builds the @bonyad/ravand knowledge manifest: every public export with its TSDoc and signature,
// resolved through the module's index.ts, plus the recipes (real demo files).
import { existsSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  findDeclaration,
  matchBracket,
  moduleAugmentations,
  objectEntries,
  pascal,
  read,
  reExports,
  resolveImport,
} from './source.mjs'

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
  'A module has `schemas.ts` (zod search/form schemas), `api.ts` (query options + mutations; the only file that calls the HTTP client), `constants.ts`, `<Role>Page.tsx` exporting `<Feature><Role>Page` (e.g. `ListPage.tsx` → `OrdersListPage`) and `components/<Name>/<Name>.tsx`.',
  'Cross-module imports go through the `@/` alias (`@/modules/Panel/...`), never `../../`.',
  'List state is the URL: declare it with `tableSearch(...)`, use it in `validateSearch` with `search: { middlewares: tableSearchMiddlewares(schema) }`, read it with `useTableSearch(route, schema)` (`getRouteApi(...)` + the same schema), spread it into `useAppTable`.',
  'Forms use `useAppForm` and `form.AppField` with `field.<Input>`; never wire `@bonyad/ui` inputs to TanStack Form by hand.',
  'Dialogs are opened from code: `createModal(Component)` + `showModal(Modal, props)`, `showConfirm({...})` or `ConfirmButton`; FormDialog for a form in a dialog.',
  'Permissions come from route `staticData.permission`; `guard()` once on the protected layout; `useCan()` in components.',
  "Errors: mutations show a toast through the app's `ErrorsAdapter`; set `meta: { errorMessage }` instead of try/catch.",
  'Anything that breaks a rule is marked `// ravand-escape: <reason>` so `ravand check` can count it.',
]

/** Keys of a named object-literal const in a file (`const x = { a, b: c }` → ['a', 'b']). */
function objectConstKeys(text, name) {
  const at = new RegExp(`const\\s+${name}\\s*=\\s*\\{`).exec(text)
  if (!at) return []
  const open = at.index + at[0].length - 1
  return objectEntries(text.slice(open + 1, matchBracket(text, open)))
    .map((entry) => entry.key)
    .filter((key) => !key.startsWith('...'))
}

/** Each object member's key: `a.X, a.Y` for a prefix `a`. */
const members = (prefix, keys) =>
  keys.map((key) => `${prefix}.${key}`).join(', ')

/**
 * What the hook factories put on their instances, read from the options Ravand passes them, so
 * `useAppTable`, `useAppForm` and friends document `table.*`, `cell.*`, `field.*`, `form.*`.
 */
function factoryShapes(srcDir) {
  const tableHook = read(join(srcDir, 'table/tableHook.ts'))
  const options = /const\s+ravandTableOptions\s*=\s*\{/.exec(tableHook)
  const optionEntries = options
    ? objectEntries(
        tableHook.slice(
          options.index + options[0].length,
          matchBracket(tableHook, options.index + options[0].length - 1),
        ),
      )
    : []
  const nested = (key) => {
    const value = optionEntries.find((entry) => entry.key === key)?.value ?? ''
    return value.startsWith('{')
      ? objectEntries(value.slice(1, matchBracket(value, 0))).map((e) => e.key)
      : []
  }
  const table = nested('tableComponents')
  const header = nested('headerComponents')
  const cell = nested('cellComponents')

  const formHook = read(join(srcDir, 'form/formHook.ts'))
  const fields = objectConstKeys(formHook, 'ravandFieldComponents')
  const formComponents = objectConstKeys(formHook, 'ravandFormComponents')

  const tableLines = [
    '// const table = useAppTable({ ...useTableSearch(route, schema), columns, data, rowCount })',
    '// table: the TanStack Table instance (getRowModel, getSelectedRowModel, setPageIndex, …) plus',
    `//   ${members('table', table)}`,
    '// column defs (createAppColumnHelper<Row>(): col.columns([...]), col.accessor(key, {...}), col.display({...})):',
    `//   header: ({ header }) => <header.${header[0]} title="…" />   (${members('header', header)})`,
    `//   cell: ({ cell }) => <cell.${cell[0]} />   (${members('cell', cell)})`,
  ]
  const contextLines = [
    '// Inside a component registered on the table hook (table / header / cell components):',
    '// const table = useTableContext(); const header = useHeaderContext(); const cell = useCellContext()',
    '// cell.getValue(), cell.row.original, header.column.getIsSorted(), table.getState(), …',
  ]
  const formLines = [
    '// const form = useAppForm({ defaultValues, validators: { onChange: schema }, onSubmit })',
    '// form: the TanStack Form instance (handleSubmit, reset, state, …) plus',
    `//   form.AppField, form.AppForm, form.Field, form.Subscribe, ${members('form', formComponents)}`,
    '// <form.AppField name="title">{(field) => <field.Input label="…" />}</form.AppField>',
    `// field: ${members('field', fields)}`,
  ]
  const fieldContextLines = [
    '// Inside a custom field: const field = useFieldContext<TValue>() (field.state.value, field.handleChange, field.handleBlur)',
    '// Inside a form component: const form = useFormContext() (form.handleSubmit, form.state, …)',
  ]
  return {
    useAppTable: tableLines,
    createAppColumnHelper: tableLines,
    useTableContext: contextLines,
    useHeaderContext: contextLines,
    useCellContext: contextLines,
    useAppForm: formLines,
    withForm: formLines,
    withFieldGroup: formLines,
    ravandForm: formLines,
    ravandFieldComponents: [`// field: ${members('field', fields)}`],
    ravandFormComponents: [`// form: ${members('form', formComponents)}`],
    useFieldContext: fieldContextLines,
    useFormContext: fieldContextLines,
  }
}

/** Members of a type's object bodies (`{ a?: T; b: U }`), at the declaration's own level. */
function typeMembers(source) {
  const names = []
  let depth = 0
  for (let i = 0; i < source.length; i++) {
    const c = source[i]
    if (c === '{') {
      depth++
      if (depth === 1) {
        const close = matchBracket(source, i)
        const body = source.slice(i + 1, close)
        let inner = 0
        let lineStart = true
        for (let j = 0; j < body.length; j++) {
          const d = body[j]
          if (lineStart && inner === 0) {
            const member =
              /^\s*(?:readonly\s+)?['"]?([\w$-]+)['"]?\??\s*:/.exec(
                body.slice(j, j + 80),
              )
            if (member) names.push(member[1])
          }
          if ('{[(<'.includes(d)) inner++
          else if ('}])'.includes(d) || (d === '>' && body[j - 1] !== '='))
            inner--
          lineStart = d === '\n' || d === ';'
        }
        i = close
        depth--
      }
    } else if (c === '<') {
      // Skip generic arguments (`Omit<…, { … }>`): their object types are not this type's members.
      const close = matchBracket(source, i)
      if (close !== -1) i = close
    }
  }
  return [...new Set(names)]
}

const NOT_THE_CONTROL = /^(field|spinner|lib\/.*|label|button)$/

/**
 * Ravand's form fields (`form/fields/<Name>/<Name>.tsx`): the `@bonyad/ui` component each one
 * renders, the value it stores, and the props it adds on top of `FieldOptions`.
 */
export function ravandFields(root) {
  const dir = join(root, 'packages/ravand/src/form/fields')
  return readdirSync(dir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        existsSync(join(dir, entry.name, `${entry.name}.tsx`)),
    )
    .map(({ name }) => {
      const file = join(dir, name, `${name}.tsx`)
      const text = read(file)
      const uiImports = [
        ...text.matchAll(
          /import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+['"]@bonyad\/ui\/([\w/-]+)['"]/g,
        ),
      ]
        .map((match) => ({ names: match[1], component: match[2] }))
        .filter((entry) => !NOT_THE_CONTROL.test(entry.component))
      const ui =
        uiImports.find(
          (entry) =>
            pascal(entry.component).toLowerCase() === name.toLowerCase(),
        ) ??
        uiImports.find((entry) => /\bas\s+Ui\w+/.test(entry.names)) ??
        uiImports.find((entry) => name.endsWith(pascal(entry.component))) ??
        uiImports[0]
      const generic = /useFieldProps</.exec(text)
      const valueType = generic
        ? text
            .slice(
              generic.index + generic[0].length,
              matchBracket(text, generic.index + generic[0].length - 1),
            )
            .replace(/\s+/g, ' ')
            .trim()
        : undefined
      const props = findDeclaration(text, `${name}Props`)
      const component = findDeclaration(text, name)
      return {
        name,
        uiComponent: ui?.component,
        uiImport: ui ? `@bonyad/ui/${ui.component}` : undefined,
        valueType,
        extraProps: props ? typeMembers(props.source) : [],
        description: component?.jsdoc?.description ?? '',
        example: component?.jsdoc?.examples?.[0],
        file: relative(join(root, 'packages/ravand'), file),
      }
    })
}

/** Ravand's augmentation of TanStack Router's route `staticData` (`router/types.ts`). */
function staticData(srcDir) {
  const file = join(srcDir, 'router/types.ts')
  const augmentation = moduleAugmentations(read(file)).find(
    (entry) => entry.name === 'StaticDataRouteOption',
  )
  if (!augmentation) return undefined
  return {
    signature: augmentation.source,
    description:
      augmentation.jsdoc?.description ||
      "The keys Ravand adds to every route's `staticData` (a module augmentation of TanStack Router's `StaticDataRouteOption`): menus, breadcrumbs, tabs, document titles and `guard()` read them.",
    file: relative(join(srcDir, '..'), file),
  }
}

/** Ravand names a recipe file uses: imported from `@bonyad/ravand/*`, or as `table.X`, `field.X`, …. */
function ravandNamesIn(code) {
  const names = new Set()
  for (const match of code.matchAll(
    /import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+['"]@bonyad\/ravand\/[\w-]+['"]/g,
  ))
    for (const part of match[1].split(','))
      names.add(
        part
          .trim()
          .replace(/^type\s+/, '')
          .split(/\s+as\s+/)[0]
          .trim(),
      )
  for (const match of code.matchAll(
    /\b(?:table|header|cell|field|form)\.([A-Z]\w*)/g,
  ))
    names.add(match[1])
  names.delete('')
  return names
}

function exportsOf(srcDir, moduleName, shapes) {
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
        signature: shapes[local]
          ? [declaration?.source, ...shapes[local]].filter(Boolean).join('\n')
          : declaration?.source,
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
  const shapes = factoryShapes(srcDir)
  const recipeList = recipes(root)
  const recipeNames = recipeList.map((recipe) => ({
    slug: recipe.slug,
    names: ravandNamesIn(recipe.files.map((file) => file.code).join('\n')),
  }))
  return {
    package: pkg.name,
    version: pkg.version,
    description: pkg.description,
    rules: RAVAND_RULES,
    peerDependencies: pkg.peerDependencies ?? {},
    modules: modules.map((name) => {
      const { header, exports } = exportsOf(srcDir, name, shapes)
      return {
        name,
        importPath: `${pkg.name}/${name}`,
        summary: MODULE_SUMMARIES[name] ?? header ?? '',
        exports: exports.map((entry) => {
          const usedInRecipes = recipeNames
            .filter((recipe) => recipe.names.has(entry.name))
            .map((recipe) => recipe.slug)
          return usedInRecipes.length ? { ...entry, usedInRecipes } : entry
        }),
      }
    }),
    fields: ravandFields(root),
    staticData: staticData(srcDir),
    recipes: recipeList,
    guidelines: read(join(root, 'docs/ravand-guidelines.md')),
    readme: read(join(root, 'packages/ravand/README.md')),
  }
}
