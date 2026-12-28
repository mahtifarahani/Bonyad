// Builds the @bonyad/ravand knowledge manifest: every public export with its TSDoc and signature,
// resolved through the module's index.ts, plus the recipes (real demo files).
import { existsSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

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
import { SAME_WORDS, STOP_WORDS, SYNONYMS } from './words.mjs'

const MODULE_SUMMARIES = {
  app: 'One-time panel setup: RavandProvider (locale, direction, currency, strings, theme, tooltips, modals, toasts, hotkeys, error adapter), createRavandStrings and createQueryClient.',
  router:
    'Typed route staticData (title, icon, menu, permission), guard(), useCan, useMenu, useBreadcrumbs and the default pages.',
  table:
    'TanStack Table v9 via createTableHook, shadcn data-table parts, cells, and list state in the URL (tableSearch → useTableSearch).',
  form: 'TanStack Form via createFormHook with every @bonyad/ui input bound as field.<Name>, Form, FormActions, SubmitButton, useLeaveGuard.',
  layouts:
    'MainLayout (sidebar from useMenu), PageLayout (title + breadcrumbs + actions), CreateButton (a list\'s "new" button, pressed with C), TabLayout, RecordPager, MainLayoutError.',
  dialog:
    'Modals opened from code (createModal/showModal), showConfirm, ConfirmButton and FormDialog (Dialog on desktop, Drawer on mobile).',
  agent:
    'createPanelAgent: the tools an app gives its own AI assistant to read and fill in the page a person is on. Saving stays with the person.',
}

export const RAVAND_RULES = [
  'Import from subpaths only: `@bonyad/ravand/{app,router,table,form,layouts,dialog,agent}`, `@bonyad/ui/<name>`.',
  'Keep route files thin (`createFileRoute` options only). Put pages in `src/modules/<Feature>/Page.tsx` (`<Feature>Page`), child pages in `modules/<Sub>/Page.tsx` exporting `<Feature><Sub>Page`, HTTP calls only in `api.ts`, and components in `components/<Name>/<Name>.tsx` + `index.ts`.',
  'Across modules use `@/…`; inside one feature module (including `modules/<Sub>/`) use relative paths (`./…`, `../…`), never `@/modules/<Same>/…`.',
  'Lists: `tableSearch` → `validateSearch` + `tableSearchMiddlewares` → `useTableSearch(route, schema)` spread into `useAppTable`. Set `meta: { card: "title" | "subtitle" | "badge" }` for phone cards. The "new" button is `CreateButton`.',
  'Forms: `useAppForm` + `form.AppField` + `field.<Input>`. Short forms (≤ ~5 fields) go in `FormDialog` over the list; wrap `<form.SubmitButton />` in `<FormActions>` (`sticky` only for forms taller than the screen). Match required fields to the API.',
  "Dialogs: `createModal` + `showModal`, `showConfirm`, `ConfirmButton`, `FormDialog`. Mutations use `meta: { successMessage, invalidates }`; errors show through the app's `ErrorsAdapter`, not try/catch. Permissions live in `staticData.permission` with `guard()` once on the protected layout, and `useCan()` in components.",
  'Before finishing: `vite build`, `tsc --noEmit`, `ravand check` (exceptions: `// ravand-escape: <reason>`).',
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
    "//   header: 'Title'   (a plain string: DataTable adds the sort menu for fields in tableSearch's `sort`)",
    `//   custom JSX title: header: ({ header }) => <header.${header[0]} title={…} />, meta: { label: 'Title' }   (${members('header', header)})`,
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
  const formRefLines = [
    '// Shares the same form.* and field.* members as useAppForm (see fields.md).',
  ]
  const contextRefLines = [
    '// Inside a registered table/header/cell component: same hook family as useCellContext().',
  ]
  return {
    useAppTable: tableLines,
    createAppColumnHelper: tableLines,
    useTableContext: contextRefLines,
    useHeaderContext: contextRefLines,
    useCellContext: contextLines,
    useAppForm: formLines,
    withForm: formRefLines,
    withFieldGroup: formRefLines,
    ravandForm: formRefLines,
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

/** What a value's type does not say of its format. */
const VALUE_FORMATS = {
  ColorPicker: "'#rrggbb'",
  DateInput: "'yyyy-MM-dd'",
  DatePicker: "'yyyy-MM-dd'",
  DateRangePicker: "{ from: 'yyyy-MM-dd', to?: 'yyyy-MM-dd' }",
  TimeInput: "'HH:mm'",
}

/** Where a field and the component of the same name take different props. */
const FIELD_DIFFERENCES = {
  AsyncCombobox:
    '`field.AsyncCombobox` takes `query`, `getLabel` and `getValue` and loads the options itself; `Combobox` on its own takes loaded `items`.',
  FileDropzone:
    '`field.FileDropzone` takes `dropTitle` for the drop area’s heading, which is `title` in `FileDropzone` on its own.',
  InputOTP:
    '`field.InputOTP` takes `length` and draws the boxes; `InputOTP` on its own takes `maxLength` and `<InputOTPSlot>` children.',
  Slider:
    '`field.Slider` holds one number, and its `format` is `(value) => string`; `Slider` on its own takes `value={[40]}`, one number per thumb, and `format` is `Intl.NumberFormat` options.',
}

/** `options` is Ravand's: the component itself takes its items as children. */
function optionsDifference(name, ui, text) {
  const item = new RegExp(`<(${pascal(ui)}(?:Item|Option))\\b`).exec(text)?.[1]
  const items = new RegExp(`<Ui${pascal(ui)}\\b[\\s\\S]{0,400}?\\bitems=`).test(
    text,
  )
  return `\`field.${name}\` takes \`options\` (\`{ value: 'label' }\` or \`{ value, label, disabled }[]\`) and draws the items; \`${pascal(ui)}\` on its own has no \`options\`: it takes ${items ? '`items` and ' : ''}\`<${item}>\` children.`
}

/** Most-used form fields first so the top of `fields.md` covers typical admin forms in one read. */
const FIELD_PRIORITY = [
  'Input',
  'Textarea',
  'Select',
  'Combobox',
  'AsyncCombobox',
  'DatePicker',
  'DateRangePicker',
  'NumberInput',
  'MoneyInput',
  'Checkbox',
  'Switch',
  'RadioGroup',
  'PasswordInput',
  'NativeSelect',
  'FileDropzone',
  'TokenInput',
  'Autocomplete',
  'SegmentedControl',
  'DateInput',
  'TimeInput',
  'Slider',
  'Rating',
  'ColorPicker',
  'InputOTP',
  'Listbox',
]

const fieldRank = (name) => {
  const index = FIELD_PRIORITY.indexOf(name)
  return index === -1 ? FIELD_PRIORITY.length : index
}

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
    .sort(
      (a, b) =>
        fieldRank(a.name) - fieldRank(b.name) || a.name.localeCompare(b.name),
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
        : // `useTypedField` is `useFieldProps<string>` for a value typed part by part.
          /\buseTypedField\(/.test(text)
          ? 'string'
          : undefined
      const props = findDeclaration(text, `${name}Props`)
      const component = findDeclaration(text, name)
      const extraProps = props ? typeMembers(props.source) : []
      return {
        name,
        uiComponent: ui?.component,
        uiImport: ui ? `@bonyad/ui/${ui.component}` : undefined,
        valueType,
        valueFormat: VALUE_FORMATS[name],
        extraProps,
        difference:
          FIELD_DIFFERENCES[name] ??
          (ui && extraProps.includes('options')
            ? optionsDifference(name, ui.component, text)
            : undefined),
        description: component?.jsdoc?.description ?? '',
        examples: component?.jsdoc?.examples ?? [],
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

/** What a registered part reads from the table, header, cell or form around it, so nobody passes it. */
const CONTEXTS = [
  {
    hook: 'useCellContext',
    prefix: 'cell',
    gets: 'the value comes from the cell',
    usage: (name) =>
      `Used as \`cell: ({ cell }) => <cell.${name} />\` in a column: the value comes from the cell, so there is no \`value\` or \`row\` prop.`,
  },
  {
    hook: 'useHeaderContext',
    prefix: 'header',
    gets: 'the column comes from the header',
    usage: (name) =>
      `Used as \`header: ({ header }) => <header.${name} title={…} />\` in a column: the column comes from the header, so there is no \`column\` prop.`,
  },
  {
    hook: 'useTableContext',
    prefix: 'table',
    gets: 'the table comes from AppTable',
    usage: (name) =>
      `Used as \`<table.${name} />\` inside \`<table.AppTable>\` (\`table\` from \`useAppTable\`): the table comes from there, so there is no \`table\` prop.`,
  },
  {
    hook: 'useFormContext',
    prefix: 'form',
    gets: 'the form comes from Form',
    usage: (name) =>
      `Used as \`<form.${name}>\` inside \`<Form form={form}>\` (\`form\` from \`useAppForm\`): the form comes from there, so there is no \`form\` prop.`,
  },
]

function contextOf(name, declaration, text) {
  if (!/^[A-Z][a-z]/.test(name) || declaration?.kind !== 'function')
    return undefined
  const found = CONTEXTS.find(({ hook }) =>
    new RegExp(`= (?:Boolean\\()?${hook}\\b`).test(text),
  )
  // `Form` is what the others read the form from.
  if (new RegExp(`\\{\\s*${found?.prefix}\\b`).test(declaration.source))
    return undefined
  return (
    found && {
      prefix: found.prefix,
      gets: found.gets,
      usage: found.usage(name),
    }
  )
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
        context: contextOf(
          exported,
          declaration,
          declaredIn ? read(declaredIn) : '',
        ),
        signature: shapes[local]
          ? [declaration?.source, ...shapes[local]].filter(Boolean).join('\n')
          : declaration?.source,
        file: declaredIn ? relative(join(srcDir, '..'), declaredIn) : undefined,
      })
    }
  }
  return { header, exports }
}

/** Strips JS/TS comments while preserving string and template literals. */
function stripComments(code) {
  let out = ''
  for (let i = 0; i < code.length; i++) {
    const c = code[i]
    const next = code[i + 1]
    if (c === '/' && next === '/') {
      const end = code.indexOf('\n', i + 2)
      if (end === -1) break
      out += '\n'
      i = end
      continue
    }
    if (c === '/' && next === '*') {
      const end = code.indexOf('*/', i + 2)
      if (end === -1) break
      i = end + 1
      continue
    }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1
      while (j < code.length) {
        if (code[j] === '\\') j += 2
        else if (code[j] === c) break
        else j++
      }
      out += code.slice(i, j + 1)
      i = j
      continue
    }
    out += c
  }
  return out
}

/** Local import specifiers (`@/...`, `./...`, `../...`) referenced by a TS/TSX file. */
function localImportSpecifiers(code) {
  const clean = stripComments(code)
  const specs = new Set()
  const pattern =
    /\b(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g
  for (const match of clean.matchAll(pattern)) {
    const spec = match[1] ?? match[2]
    if (spec && (spec.startsWith('@/') || spec.startsWith('.'))) specs.add(spec)
  }
  return [...specs]
}

const isFile = (filePath) => existsSync(filePath) && statSync(filePath).isFile()

const GENERATED_FILES = new Set(['src/routeTree.gen.ts'])

function toImportPath(relPath) {
  if (!relPath.startsWith('src/')) return relPath
  const withoutSrc = relPath.slice(4)
  if (withoutSrc.endsWith('.css')) return `@/${withoutSrc}`
  return `@/${withoutSrc.replace(/\/index\.tsx?$/, '').replace(/\.tsx?$/, '')}`
}

/** Resolves a local specifier inside `demoRoot` to `{ path, importPath, generated? }`. */
function resolveDemoImport(demoRoot, fromRelPath, spec) {
  const demoSrc = join(demoRoot, 'src')
  const fromAbs = join(demoRoot, fromRelPath)
  const base = spec.startsWith('@/')
    ? join(demoSrc, spec.slice(2))
    : resolve(dirname(fromAbs), spec)
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.css`,
    join(base, 'index.ts'),
    join(base, 'index.tsx'),
  ]
  const found = candidates.find(isFile)
  if (found) {
    const relPath = relative(demoRoot, found).replaceAll('\\', '/')
    return {
      path: relPath,
      importPath: toImportPath(relPath),
      ...(GENERATED_FILES.has(relPath) ? { generated: true } : {}),
    }
  }
  const guessed = relative(demoRoot, `${base}.ts`).replaceAll('\\', '/')
  if (GENERATED_FILES.has(guessed)) {
    return {
      path: guessed,
      importPath: toImportPath(guessed),
      generated: true,
    }
  }
  return {
    path: relative(demoRoot, base).replaceAll('\\', '/'),
    importPath: spec,
  }
}

/**
 * Computes every recipe's cross-recipe, placeholder and generated file dependencies from its files'
 * imports, and reports any local import that is neither provided nor explicitly marked in `placeholders`.
 */
export function analyzeRecipeDependencies(
  recipeList,
  demoRoot,
  placeholders = {},
) {
  const recipeOrder = new Map(recipeList.map((r, index) => [r.slug, index]))
  const fileToRecipes = new Map()
  for (const recipe of recipeList) {
    for (const file of recipe.files) {
      if (!fileToRecipes.has(file.path)) fileToRecipes.set(file.path, [])
      fileToRecipes.get(file.path).push(recipe.slug)
    }
  }
  const placeholderMap = new Map(
    Object.entries(placeholders).map(([path, note]) => [
      path.startsWith('src/') ? path : `src/${path}`,
      note,
    ]),
  )

  const dependenciesBySlug = new Map()
  const missing = []
  const usedPlaceholders = new Set()

  for (const recipe of recipeList) {
    const own = new Set(recipe.files.map((file) => file.path))
    const seen = new Map()
    for (const file of recipe.files) {
      if (!/\.tsx?$/.test(file.path)) continue
      for (const spec of localImportSpecifiers(file.code)) {
        const resolved = resolveDemoImport(demoRoot, file.path, spec)
        if (own.has(resolved.path) || seen.has(resolved.path)) continue
        if (resolved.generated) {
          seen.set(resolved.path, {
            importPath: resolved.importPath,
            path: resolved.path,
            generated: true,
          })
          continue
        }
        const owners = fileToRecipes.get(resolved.path)
        if (owners?.length) {
          seen.set(resolved.path, {
            importPath: resolved.importPath,
            path: resolved.path,
            recipe: owners[0],
          })
          continue
        }
        const note = placeholderMap.get(resolved.path)
        if (note) {
          usedPlaceholders.add(resolved.path)
          seen.set(resolved.path, {
            importPath: resolved.importPath,
            path: resolved.path,
            note,
          })
        } else {
          seen.set(resolved.path, null)
          missing.push({
            recipe: recipe.slug,
            from: file.path,
            specifier: spec,
            resolvedPath: resolved.path,
          })
        }
      }
    }
    const deps = [...seen.values()].filter(Boolean).sort((a, b) => {
      const rank = (d) => (d.recipe ? 0 : d.note ? 1 : 2)
      if (rank(a) !== rank(b)) return rank(a) - rank(b)
      const orderA = recipeOrder.get(a.recipe) ?? Infinity
      const orderB = recipeOrder.get(b.recipe) ?? Infinity
      if (orderA !== orderB) return orderA - orderB
      return a.importPath.localeCompare(b.importPath)
    })
    dependenciesBySlug.set(recipe.slug, deps)
  }

  return { dependenciesBySlug, missing, usedPlaceholders }
}

/**
 * `docs/page-ideas.md` by section: `## Work queue` → `{ slug: 'work-queue', title, summary, body }`,
 * where the summary is the section's first paragraph.
 */
export function pageIdeas(markdown) {
  return markdown
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const [title, ...rest] = section.split('\n')
      const body = rest.join('\n').trim()
      return {
        slug: title
          .trim()
          .toLowerCase()
          .replaceAll(/[^a-z0-9]+/g, '-'),
        title: title.trim(),
        summary: body.split('\n\n')[0].replaceAll('\n', ' '),
        body,
      }
    })
}

export function recipePlaceholders(root) {
  const data = JSON.parse(read(join(root, 'apps/demo/recipes.json')))
  return data.placeholders ?? {}
}

const DEMO_I18N_FILES = new Set([
  'src/modules/Panel/i18n.ts',
  'src/modules/Orders/messages.ts',
])

export const SINGLE_LANGUAGE_NOTE =
  "One-language panel: drop the demo's i18n/messages (`routeTitle`, `use*Messages`, `*_BY_LOCALE`, `getLocale`) and use plain strings instead (e.g. `staticData: { title: 'Orders' }` and one `STATUS_LABELS` constant)."

function recipes(root) {
  const demoRoot = join(root, 'apps/demo')
  const demoSrc = join(demoRoot, 'src')
  const data = JSON.parse(read(join(demoRoot, 'recipes.json')))
  const loaded = data.recipes.map((recipe) => ({
    ...recipe,
    files: recipe.files.map((path) => {
      const file = resolve(demoSrc, path)
      if (!existsSync(file))
        throw new Error(
          `recipes.json: ${recipe.slug} lists a missing file ${path}`,
        )
      return {
        path: relative(demoRoot, file).replaceAll('\\', '/'),
        code: read(file),
      }
    }),
  }))
  const { dependenciesBySlug } = analyzeRecipeDependencies(
    loaded,
    demoRoot,
    data.placeholders ?? {},
  )
  return loaded.map((recipe) => {
    const dependencies = dependenciesBySlug.get(recipe.slug)
    const usesDemoI18n = dependencies?.some((dep) =>
      DEMO_I18N_FILES.has(dep.path),
    )
    const points = usesDemoI18n
      ? [...recipe.points, SINGLE_LANGUAGE_NOTE]
      : recipe.points
    return dependencies?.length
      ? { ...recipe, points, dependencies }
      : { ...recipe, points }
  })
}

/**
 * The types the signatures mention without a public export (`DateRangeOptions`), so that
 * `ravand_get_api` can answer for every name it shows.
 */
function otherTypes(srcDir, modules) {
  const exports = modules.flatMap((module) => module.exports)
  const known = new Set(exports.map((entry) => entry.name))
  const usedBy = new Map()
  for (const entry of exports)
    for (const [name] of (entry.signature ?? '').matchAll(/\b[A-Z]\w+/g))
      if (!known.has(name))
        usedBy.set(name, (usedBy.get(name) ?? new Set()).add(entry.name))
  const files = readdirSync(srcDir, { recursive: true })
    .filter((file) => /\.tsx?$/.test(file) && !file.includes('.test.'))
    .sort()
    .map((file) => read(join(srcDir, file)))
  return [...usedBy].flatMap(([name, users]) => {
    const declared = new RegExp(
      `^(?:export )?(?:type|interface) ${name}\\b`,
      'm',
    )
    const text = files.find((file) => declared.test(file))
    if (!text) return []
    const { jsdoc, source } = findDeclaration(text, name)
    return {
      name,
      description: jsdoc?.description ?? '',
      signature: source.trim(),
      usedBy: [...users],
    }
  })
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
  const moduleList = modules.map((name) => {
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
  })
  return {
    package: pkg.name,
    version: pkg.version,
    description: pkg.description,
    rules: RAVAND_RULES,
    words: { same: SAME_WORDS, stop: STOP_WORDS },
    // So ravand_find can point at a @bonyad/ui component instead of finding nothing.
    uiNames: SYNONYMS,
    peerDependencies: pkg.peerDependencies ?? {},
    modules: moduleList,
    types: otherTypes(srcDir, moduleList),
    fields: ravandFields(root),
    staticData: staticData(srcDir),
    recipes: recipeList,
    pageIdeas: pageIdeas(read(join(root, 'docs/page-ideas.md'))),
    guidelines: read(join(root, 'docs/ravand-guidelines.md')),
    readme: read(join(root, 'packages/ravand/README.md')),
  }
}
