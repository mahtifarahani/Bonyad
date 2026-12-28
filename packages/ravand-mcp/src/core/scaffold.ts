// `ravand add <kinds> <Feature>`: a feature's files, following the demo's recipes.
import { featureNames, type FeatureNames, singular } from './names.js'
import type { PackageManager } from './package-manager.js'
import {
  parseLocale,
  type ParsedLocale,
  scaffoldPanel,
} from './scaffold-panel.js'

export const SCAFFOLD_KINDS = [
  'panel',
  'list',
  'form',
  'dialog',
  'tabs',
] as const
export type ScaffoldKind = (typeof SCAFFOLD_KINDS)[number]

export interface ScaffoldOptions {
  /** PascalCase feature name (e.g. "Customers"). For `panel`, its name, like `title`. */
  feature?: string
  kinds: ScaffoldKind[]
  /** The list/menu title, e.g. «مشتری‌ها» (defaults to the feature name); for `panel`, the panel's name. */
  title?: string
  /** One item, e.g. «مشتری». Defaults to the item name. */
  itemTitle?: string
  /** The protected layout's route group. @default '(app)' */
  layout?: string
  /** Module that exports `request` and `toSearchParams`. @default '@/modules/API/client' */
  client?: string
  /**
   * Prefix of the paths `api.ts` passes to `request()`. Use `''` when the client's base URL
   * already ends in `/api`, or e.g. `'/v1'`.
   * @default '/api'
   */
  apiPrefix?: string
  /**
   * BCP 47 locale tag (e.g. `'fa-IR'`, `'en-US'`, `'de-DE'`, `'ar-EG'`; `'fa'` and `'en'` also work).
   * `fa*` writes Persian labels, every other language writes English labels. When omitted, `'en'`;
   * a feature with Persian letters in `title`/`itemTitle` is `'fa'`.
   */
  locale?: string
  /** File-based routes (default), or code-based ones (`createRoute`), for a panel and its features alike. */
  routing?: 'file' | 'code'
  /** Also write `mocks/handlers/<feature>.ts`, for a panel whose mocks register that folder. */
  mocks?: boolean
  /** Whose commands a panel's notes and mock error show. `scaffoldInApp` reads it from the app. @default 'pnpm' */
  packageManager?: PackageManager
}

export interface ScaffoldFile {
  /** Relative to the app's `src/`. */
  path: string
  code: string
  /** A project file the app may have already (`index.html`): never overwritten, also with `--force`. */
  keepExisting?: boolean
}

export interface ScaffoldResult {
  files: ScaffoldFile[]
  /** What the developer still has to do (permissions, API shape, menu icon). */
  notes: string[]
  /** Which of the `notes` an app on disk may have settled already (see `in-panel.ts`). */
  steps: {
    permissions?: string
    routes?: string
    client?: string
    trailingSlash?: string
    mockWorker?: string
    projectFiles?: string
    packages?: string
  }
  /** The permissions the feature's routes ask for. */
  permissions: string[]
  /** Code routing: the feature's routes, and where to import them from. */
  routes?: { name: string; from: string }
}

interface Context extends FeatureNames {
  /** `Customer` for both `Customers` and `Customer`: pages are `<Page><Role>Page`, as `ravand check` expects. */
  Page: string
  title: string
  itemTitle: string
  layout: string
  client: string
  /** `/api/customers`: the resource path `api.ts` requests. */
  endpoint: string
  kinds: Set<ScaffoldKind>
  locale: 'fa' | 'en'
}

const has = (c: Context, kind: ScaffoldKind) => c.kinds.has(kind)
/** A form exists when asked for, or when a dialog / edit tab needs it. */
const hasForm = (c: Context) => has(c, 'form') || has(c, 'dialog')
const routeId = (c: Context, rest: string) => `/${c.layout}/${c.path}${rest}`

const label = (c: Context, fa: string, en: string) =>
  c.locale === 'en' ? en : fa
const newItem = (c: Context) =>
  label(c, `${c.itemTitle} جدید`, `New ${c.itemTitle}`)
/** `saved reply` → `Saved reply`: at the start of a sentence or a title. */
const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
/** `SavedReplies` → `saved replies` */
const wordsOf = (name: string) =>
  name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase()
const quote = (value: string) =>
  "'" +
  JSON.stringify(value)
    .slice(1, -1)
    .replaceAll('\\"', '"')
    .replaceAll("'", "\\'") +
  "'"
/** Text inside a template literal. */
const jsText = (value: string) => value.replace(/[\\`$]/g, '\\$&')
const jsxText = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll('{', '&#123;')
    .replaceAll('}', '&#125;')

function types(c: Context) {
  return `// Replace with the API's types (or re-export the generated ones).
export type ${c.Item}Status = 'active' | 'inactive'

export interface ${c.Item} {
  id: string
  name: string
  status: ${c.Item}Status
  createdAt: string
}
`
}

function constants(c: Context) {
  return `import type { BadgeProps } from '@bonyad/ui/badge'

import type { ${c.Item}Status } from './types'

export const ${constName(c)}_STATUS_LABELS: Record<${c.Item}Status, string> = {
  active: '${label(c, 'فعال', 'Active')}',
  inactive: '${label(c, 'غیرفعال', 'Inactive')}',
}

/** Badge colours by meaning: success, warning, info, destructive; secondary has none. */
export const ${constName(c)}_STATUS_COLORS: Record<${c.Item}Status, BadgeProps['color']> = {
  active: 'success',
  inactive: 'secondary',
}

export const ${constName(c)}_STATUSES = Object.keys(${constName(c)}_STATUS_LABELS) as [
  ${c.Item}Status,
  ...${c.Item}Status[],
]
`
}

const constName = (c: Context) =>
  c.Item.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase()

function schemas(c: Context) {
  const C = constName(c)
  const imports = [`import * as z from 'zod'`]
  const parts: string[] = []
  const ravandTable: string[] = []
  const localTypes: string[] = []
  if (has(c, 'list')) {
    ravandTable.push('dateRange', 'tableSearch')
    parts.push(`// --- ${c.Feature} list: the URL contract (validateSearch of ${routeId(c, '/')}) ---

export const ${c.feature}Search = tableSearch({
  filters: {
    q: z.string().optional().meta({ label: '${label(c, 'جستجو', 'Search')}' }),
    status: z
      .array(z.enum(${C}_STATUSES))
      .optional()
      .meta({ label: '${label(c, 'وضعیت', 'Status')}', options: ${C}_STATUS_LABELS }),
    createdAt: dateRange().optional().meta({ label: '${label(c, 'تاریخ ثبت', 'Date created')}' }),
  },
  sort: ['name', 'createdAt'],
  defaultSort: '-createdAt',
})

export type ${c.Feature}Search = z.infer<typeof ${c.feature}Search>`)
  }
  if (hasForm(c)) {
    localTypes.push(c.Item)
    parts.push(`// --- ${c.Item} form ---

export const ${c.item}FormSchema = z.object({
  name: z.string().min(2, '${label(c, 'نام را وارد کنید', 'Enter a name')}'),
  status: z.enum(${C}_STATUSES),
})

export type ${c.Item}FormValues = z.input<typeof ${c.item}FormSchema>

export const empty${c.Item}Form: ${c.Item}FormValues = {
  name: '',
  status: 'active',
}

/** Server item → form values. */
export const to${c.Item}FormValues = ({ name, status }: ${c.Item}): ${c.Item}FormValues => ({
  name,
  status,
})`)
  }
  if (ravandTable.length)
    imports.unshift(
      `import { ${ravandTable.join(', ')} } from '@bonyad/ravand/table'`,
    )
  const local = [
    `import { ${has(c, 'list') ? `${C}_STATUS_LABELS, ` : ''}${C}_STATUSES } from './constants'`,
  ]
  if (localTypes.length)
    local.push(`import type { ${localTypes.join(', ')} } from './types'`)
  return `${imports.join('\n')}\n\n${local.join('\n')}\n\n${parts.join('\n\n')}\n`
}

function api(c: Context) {
  const ravand = has(c, 'list')
    ? `import { parseDateRange } from '@bonyad/ravand/table'\n`
    : ''
  const query = ['queryOptions']
  if (hasForm(c)) query.unshift('mutationOptions')
  const clientNames = has(c, 'list') ? 'request, toSearchParams' : 'request'
  const schemaTypes = has(c, 'list')
    ? `import type { ${c.Feature}Search } from './schemas'\n`
    : ''
  const blocks: string[] = []
  blocks.push(`export const ${c.feature}Keys = {
  all: ['${c.path}'] as const,${has(c, 'list') ? `\n  list: (search: ${c.Feature}Search) => ['${c.path}', 'list', search] as const,` : ''}
  detail: (id: string) => ['${c.path}', 'detail', id] as const,
}`)
  if (has(c, 'list')) {
    blocks.push(`/** The list's URL state → the API's parameters: the one typed place that maps them. */
export const ${c.feature}Query = (search: ${c.Feature}Search) =>
  queryOptions({
    queryKey: ${c.feature}Keys.list(search),
    queryFn: ({ signal }) => {
      const created = parseDateRange(search.createdAt)
      // '-createdAt' in the URL → 'createdAt.desc' for the API (what the mock-api recipe reads).
      const [field, dir] = search.sort?.startsWith('-')
        ? [search.sort.slice(1), 'desc']
        : [search.sort, 'asc']
      return request<{ items: ${c.Item}[]; total: number }>(
        \`${c.endpoint}?\${toSearchParams({
          page: search.page,
          size: search.pageSize,
          sort: field && \`\${field}.\${dir}\`,
          q: search.q,
          status: search.status?.join(','),
          created_from: created?.from,
          created_to: created?.to,
        })}\`,
        { signal },
      )
    },
  })`)
  }
  blocks.push(`export const ${c.item}Query = (id: string) =>
  queryOptions({
    queryKey: ${c.feature}Keys.detail(id),
    queryFn: ({ signal }) => request<${c.Item}>(\`${c.endpoint}/\${id}\`, { signal }),
  })`)
  if (hasForm(c)) {
    blocks.push(`export type ${c.Item}Input = Omit<${c.Item}, 'id' | 'createdAt'>

/** Create (no id) or update; toasts and refreshes every ${c.path} query on success. */
export const save${c.Item} = (id?: string) =>
  mutationOptions({
    mutationFn: (input: ${c.Item}Input) =>
      id
        ? request<${c.Item}>(\`${c.endpoint}/\${id}\`, { method: 'PUT', json: input })
        : request<${c.Item}>('${c.endpoint}', { method: 'POST', json: input }),
    meta: {
      successMessage: id ? ${quote(label(c, `${c.itemTitle} ویرایش شد.`, `${sentence(c.itemTitle)} updated.`))} : ${quote(label(c, `${c.itemTitle} ثبت شد.`, `${sentence(c.itemTitle)} created.`))},
      invalidates: [${c.feature}Keys.all],
    },
  })`)
  }
  return `${ravand}import { ${query.join(', ')} } from '@tanstack/react-query'

import { ${clientNames} } from ${quote(c.client)}

${schemaTypes}import type { ${c.Item} } from './types'

// The only file that touches the data source. Pages and forms use these options.

${blocks.join('\n\n')}
`
}

/** An in-memory API for the prototype: what `api.ts` requests, on made-up rows. */
function mockHandlers(c: Context) {
  const { endpoint } = c
  const missing = "HttpResponse.json({ message: 'Not found' }, { status: 404 })"
  const parts = [
    `import { toISODate } from '@bonyad/ui/lib/locale'`,
    `import { http, HttpResponse } from 'msw'`,
    `import type { ${c.Item} } from '@/modules/${c.Feature}/types'`,
    `// Made-up rows. They live until the page reloads.
const rows: ${c.Item}[] = Array.from({ length: 24 }, (_, i) => ({
  id: String(i + 1),
  name: \`${jsText(sentence(c.itemTitle))} \${${c.locale === 'fa' ? "(i + 1).toLocaleString('fa-IR')" : 'i + 1'}}\`,
  status: i % 3 === 2 ? 'inactive' : 'active',
  createdAt: toISODate(new Date(Date.now() - i * 86_400_000)),
}))`,
  ]
  const names: string[] = []
  if (has(c, 'list')) {
    names.push('list')
    parts.push(`const list = http.get('${endpoint}', ({ request }) => {
  const params = new URL(request.url).searchParams
  const page = Number(params.get('page') ?? 1)
  const size = Number(params.get('size') ?? 20)
  const [field, dir] = (params.get('sort') ?? 'createdAt.desc').split('.')
  const q = params.get('q')?.toLowerCase()
  const status = params.get('status')?.split(',')
  const from = params.get('created_from')
  const to = params.get('created_to')
  const found = rows
    .filter(
      (row) =>
        (!q || row.name.toLowerCase().includes(q)) &&
        (!status || status.includes(row.status)) &&
        (!from || row.createdAt >= from) &&
        (!to || row.createdAt <= to),
    )
    .toSorted(
      (a, b) =>
        a[field as keyof ${c.Item}].localeCompare(b[field as keyof ${c.Item}]) *
        (dir === 'desc' ? -1 : 1),
    )
  return HttpResponse.json({
    items: found.slice((page - 1) * size, page * size),
    total: found.length,
  })
})`)
  }
  names.push('detail')
  parts.push(`const detail = http.get('${endpoint}/:id', ({ params }) => {
  const row = rows.find(({ id }) => id === params.id)
  return row
    ? HttpResponse.json(row)
    : ${missing}
})`)
  if (hasForm(c)) {
    names.push('create', 'update')
    parts.push(
      `const create = http.post('${endpoint}', async ({ request }) => {
  const row: ${c.Item} = {
    ...((await request.json()) as Omit<${c.Item}, 'id' | 'createdAt'>),
    id: String(rows.length + 1),
    createdAt: toISODate(new Date()),
  }
  rows.unshift(row)
  return HttpResponse.json(row, { status: 201 })
})`,
      `const update = http.put('${endpoint}/:id', async ({ params, request }) => {
  const row = rows.find(({ id }) => id === params.id)
  if (!row)
    return ${missing}
  return HttpResponse.json(Object.assign(row, await request.json()))
})`,
    )
  }
  parts.push(`export const ${c.item}Handlers = [${names.join(', ')}]`)
  return `${parts.join('\n\n')}\n`
}

function columns(c: Context) {
  const C = constName(c)
  const linkDetail = has(c, 'tabs')
  const routerImport = linkDetail
    ? "\nimport { Link } from '@tanstack/react-router'"
    : ''
  const nameCell = linkDetail
    ? `({ row }) => (
      <Link
        to="/${c.path}/$id"
        params={{ id: row.original.id }}
        className="font-medium underline-offset-4 hover:underline"
      >
        {row.original.name}
      </Link>
    )`
    : '({ cell }) => <cell.TextCell />'
  return `import { createAppColumnHelper } from '@bonyad/ravand/table'${routerImport}

import { ${C}_STATUS_LABELS, ${C}_STATUS_COLORS } from '../../constants'
import type { ${c.Item} } from '../../types'

const col = createAppColumnHelper<${c.Item}>()

export const ${c.item}Columns = col.columns([
  col.accessor('name', {
    header: '${label(c, 'نام', 'Name')}',
    cell: ${nameCell},
    meta: { card: 'title' },
  }),
  col.accessor('status', {
    header: '${label(c, 'وضعیت', 'Status')}',
    cell: ({ cell }) => (
      <cell.StatusCell labels={${C}_STATUS_LABELS} colors={${C}_STATUS_COLORS} />
    ),
    meta: { card: 'badge' },
  }),
  col.accessor('createdAt', {
    header: '${label(c, 'تاریخ ثبت', 'Date created')}',
    cell: ({ cell }) => <cell.DateCell />,
  }),${c.locale === 'fa' ? '\n  // A phone number or a national ID, in Persian digits: cell: ({ cell }) => <cell.LtrCell digits />' : ''}
])
`
}

function listPage(c: Context) {
  // A form page is the main way to add one, so a dialog beside it is a plain button.
  const quickAdd = has(c, 'dialog') && has(c, 'form')
  const rememberList = has(c, 'tabs')
  const layoutImports = [
    hasForm(c) ? 'CreateButton' : '',
    'PageLayout',
    rememberList ? 'useRememberList' : '',
  ].filter(Boolean)
  const imports = [
    has(c, 'dialog') ? `import { showModal } from '@bonyad/ravand/dialog'` : '',
    `import { ${layoutImports.join(', ')} } from '@bonyad/ravand/layouts'`,
    quickAdd ? `import { useCan } from '@bonyad/ravand/router'` : '',
    `import { useAppTable, useTableSearch } from '@bonyad/ravand/table'`,
    quickAdd ? `import { Button } from '@bonyad/ui/button'` : '',
    `import { keepPreviousData, useQuery } from '@tanstack/react-query'`,
    `import { getRouteApi${has(c, 'form') ? ', Link' : ''} } from '@tanstack/react-router'`,
  ].filter(Boolean)
  const local = [
    `import { ${c.feature}Query } from './api'`,
    has(c, 'dialog')
      ? `import { Create${c.Item}Dialog } from './components/Create${c.Item}Dialog'`
      : '',
    `import { ${c.item}Columns } from './components/${c.Feature}Table'`,
    `import { ${c.feature}Search } from './schemas'`,
  ].filter(Boolean)
  const openDialog = `onClick={() => void showModal(Create${c.Item}Dialog)}`
  const indent = quickAdd ? '          ' : '        '
  const attributes = [
    has(c, 'form') ? `render={<Link to="/${c.path}/new" />}` : openDialog,
    `permission="${c.path}.write"`,
  ]
  const oneLine = `<CreateButton ${attributes.join(' ')}>`
  const opening =
    indent.length + oneLine.length <= 80
      ? oneLine
      : `<CreateButton\n${attributes.map((line) => `${indent}  ${line}\n`).join('')}${indent}>`
  const createButton = `${opening}
${indent}  ${jsxText(newItem(c))}
${indent}</CreateButton>`
  const actions = quickAdd
    ? `<>
          {can('${c.path}.write') && (
            <Button variant="outline" ${openDialog}>
              ${label(c, 'ثبت سریع', 'Quick add')}
            </Button>
          )}
          ${createButton}
        </>`
    : createButton
  const actionsProp = hasForm(c)
    ? `
      actions={
        ${actions}
      }
    `
    : ''
  return `${imports.join('\n')}

${local.join('\n')}

const route = getRouteApi('${routeId(c, '/')}')

export function ${c.Feature}Page() {${quickAdd ? '\n  const can = useCan()' : ''}
  const search = route.useSearch()${rememberList ? `\n  useRememberList('${c.path}', search)` : ''}
  const ${c.feature} = useQuery({
    ...${c.feature}Query(search),
    placeholderData: keepPreviousData,
  })
  const table = useAppTable({
    ...useTableSearch(route, ${c.feature}Search),
    columns: ${c.item}Columns,
    data: ${c.feature}.data?.items ?? [],
    rowCount: ${c.feature}.data?.total,
  })

  return (
    <PageLayout${actionsProp}>
      <table.AppTable>
        <div className="flex flex-col gap-4">
          <table.DataTableToolbar />
          <table.DataTable query={${c.feature}}${c.locale === 'en' ? ' emptyTitle="No items found"' : ''} />
          <table.DataTablePagination />
        </div>
      </table.AppTable>
    </PageLayout>
  )
}
`
}

function form(c: Context) {
  const C = constName(c)
  const english = c.locale === 'en'
  return `import { Form, FormActions, useAppForm, useLeaveGuard } from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { FieldGroup } from '@bonyad/ui/field'
import { useMutation } from '@tanstack/react-query'

import { save${c.Item} } from '../../api'
import { ${C}_STATUS_LABELS } from '../../constants'
import { empty${c.Item}Form, ${c.item}FormSchema, to${c.Item}FormValues } from '../../schemas'
import type { ${c.Item} } from '../../types'

interface ${c.Item}FormProps {
  /** Edit this item; omit to create one. */
  ${c.item}?: ${c.Item}
  onSuccess: () => void
  /** Shows «${label(c, 'انصراف', 'Cancel')}» next to «${label(c, 'ذخیره', 'Save')}» (pages). A \`FormDialog\` has its own. */
  onCancel?: () => void
}

/** Create/edit — only the form. The page or dialog around it is the caller's. */
export function ${c.Item}Form({ ${c.item}, onSuccess, onCancel }: ${c.Item}FormProps) {
  const save = useMutation(save${c.Item}(${c.item}?.id))
  const form = useAppForm({
    defaultValues: ${c.item} ? to${c.Item}FormValues(${c.item}) : empty${c.Item}Form,
    validators: { onChange: ${c.item}FormSchema },
    onSubmit: async ({ value }) => {
      await save.mutateAsync(${c.item}FormSchema.parse(value))
      onSuccess()
    },
  })
  useLeaveGuard(form)

  return (
    <Form form={form} className="flex flex-col gap-6">
      <FieldGroup className="grid gap-4 md:grid-cols-2">
        <form.AppField name="name">
          {(field) => <field.Input label="${label(c, 'نام', 'Name')}"${english ? ' placeholder="Enter a name"' : ''} />}
        </form.AppField>
        <form.AppField name="status">
          {(field) => <field.Select label="${label(c, 'وضعیت', 'Status')}" options={${C}_STATUS_LABELS}${english ? ' placeholder="Select a status"' : ''} />}
        </form.AppField>
      </FieldGroup>

      <FormActions>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            ${label(c, 'انصراف', 'Cancel')}
          </Button>
        )}
        ${english ? '<form.SubmitButton>Save</form.SubmitButton>' : '<form.SubmitButton />'}
      </FormActions>
    </Form>
  )
}
`
}

function createPage(c: Context) {
  return `import { PageLayout } from '@bonyad/ravand/layouts'
import { Card, CardContent } from '@bonyad/ui/card'
import { useNavigate } from '@tanstack/react-router'

import { ${c.Item}Form } from '../../components/${c.Item}Form'

export function ${c.Page}CreatePage() {
  const navigate = useNavigate()
  const back = () => navigate({ to: '/${c.path}' })

  return (
    <PageLayout width="narrow">
      <Card>
        <CardContent>
          <${c.Item}Form onSuccess={back} onCancel={back} />
        </CardContent>
      </Card>
    </PageLayout>
  )
}
`
}

function dialog(c: Context) {
  return `import { createModal, FormDialog, useModal } from '@bonyad/ravand/dialog'

import { ${c.Item}Form } from '../${c.Item}Form'

/** The same ${c.Item}Form the pages use, in a dialog. Open it with \`showModal(Create${c.Item}Dialog)\`. */
export const Create${c.Item}Dialog = createModal(() => {
  const modal = useModal()
  return (
    <FormDialog title="${jsxText(label(c, `ثبت ${c.itemTitle}`, `Create ${c.itemTitle}`))}">
      <${c.Item}Form onSuccess={() => void modal.hide()} />
    </FormDialog>
  )
})
`
}

function detailPage(c: Context) {
  if (!has(c, 'list')) {
    return `import { TabLayout } from '@bonyad/ravand/layouts'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { ${c.item}Query } from '../../api'

const route = getRouteApi('${routeId(c, '/$id')}')

/** The item page: its name as the title, and a tab per child route with \`staticData.tab\`. */
export function ${c.Page}DetailPage() {
  const { id } = route.useParams()
  const { data: ${c.item} } = useSuspenseQuery(${c.item}Query(id))
  return <TabLayout title={${c.item}.name} />
}
`
  }
  return `import { RecordPager, TabLayout, useRecordPager } from '@bonyad/ravand/layouts'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { ${c.item}Query, ${c.feature}Query } from '../../api'

const route = getRouteApi('${routeId(c, '/$id')}')

/** The item page: its name as the title, previous/next pager from the list, and a tab per child route with \`staticData.tab\`. */
export function ${c.Page}DetailPage() {
  const { id } = route.useParams()
  const navigate = route.useNavigate()
  const { data: ${c.item} } = useSuspenseQuery(${c.item}Query(id))
  const pager = useRecordPager({
    list: '${c.path}',
    query: ${c.feature}Query,
    isCurrent: (item) => item.id === id,
    onOpen: (item) =>
      void navigate({
        to: '/${c.path}/$id',
        params: { id: item.id },
        replace: true,
      }),
  })
  return (
    <TabLayout
      title={${c.item}.name}
      pager={<RecordPager {...pager} record="${jsxText(c.itemTitle)}" />}
    />
  )
}
`
}

function summary(c: Context) {
  const C = constName(c)
  return `import { Badge } from '@bonyad/ui/badge'
import { Card, CardContent } from '@bonyad/ui/card'
import { useLocale } from '@bonyad/ui/locale'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { ${c.item}Query } from '../../../../api'
import { ${C}_STATUS_LABELS, ${C}_STATUS_COLORS } from '../../../../constants'

const route = getRouteApi('${routeId(c, '/$id/')}')

/**
 * The summary tab: the record's facts. Below this card goes what people open the record for: its
 * related rows, history or notes, side by side in an \`xl:grid-cols-2\` grid (at 1024px the sidebar
 * leaves ~768px of content width, so dense cards stay stacked until \`xl\`), so the page isn't one
 * card and a blank half.
 */
export function ${c.Item}Summary() {
  const { formatDate } = useLocale()
  const { id } = route.useParams()
  const { data: ${c.item} } = useSuspenseQuery(${c.item}Query(id))
  return (
    <Card>
      <CardContent>
        {/* Put min-w-0 break-all (or <Truncate>) on email/URL/long values so 3-column grids never clip sideways. */}
        <dl className="grid gap-4 sm:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-sm text-muted-foreground">${label(c, 'نام', 'Name')}</dt>
            <dd className="min-w-0 break-words font-medium">{${c.item}.name}</dd>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-sm text-muted-foreground">${label(c, 'وضعیت', 'Status')}</dt>
            <dd>
              <Badge variant="secondary" color={${C}_STATUS_COLORS[${c.item}.status]}>
                {${C}_STATUS_LABELS[${c.item}.status]}
              </Badge>
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-sm text-muted-foreground">${label(c, 'تاریخ ثبت', 'Date created')}</dt>
            <dd className="min-w-0 font-medium">{formatDate(${c.item}.createdAt)}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  )
}
`
}

function editPage(c: Context) {
  return `import { Card, CardContent } from '@bonyad/ui/card'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, useNavigate } from '@tanstack/react-router'

import { ${c.item}Query } from '../../api'
import { ${c.Item}Form } from '../../components/${c.Item}Form'

const route = getRouteApi('${routeId(c, '/$id/edit')}')

/** The edit tab: the form in a card (the page around it is the TabLayout's). */
export function ${c.Page}EditPage() {
  const { id } = route.useParams()
  const { data: ${c.item} } = useSuspenseQuery(${c.item}Query(id))
  const navigate = useNavigate()
  const back = () => navigate({ to: '/${c.path}/$id', params: { id } })

  return (
    <Card>
      <CardContent>
        <${c.Item}Form ${c.item}={${c.item}} onSuccess={back} onCancel={back} />
      </CardContent>
    </Card>
  )
}
`
}

// ---------------------------------------------------------------- routes

function sectionRoute(c: Context) {
  return {
    imports: '',
    comment: `// The ${c.path} section: its title heads every breadcrumb below; its permission covers every page.`,
    suffix: '',
    options: `  staticData: { title: ${quote(c.title)}, permission: '${c.path}.read' },
`,
  }
}

function listRoute(c: Context) {
  return {
    imports: `import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconList } from '@tabler/icons-react'

import { ${c.Feature}Page } from '@/modules/${c.Feature}/Page'
import { ${c.feature}Search } from '@/modules/${c.Feature}/schemas'`,
    suffix: '/',
    options: `  // Add hotkey: ['G', 'X'] to jump to this list from anywhere.
  staticData: { title: ${quote(c.title)}, icon: IconList, menu: { order: 10 } },
  validateSearch: ${c.feature}Search,
  search: { middlewares: tableSearchMiddlewares(${c.feature}Search) },
  component: ${c.Feature}Page,
`,
  }
}

function newRoute(c: Context) {
  return {
    imports: `import { ${c.Page}CreatePage } from '@/modules/${c.Feature}/modules/Create/Page'`,
    suffix: '/new',
    options: `  staticData: { title: ${quote(newItem(c))}, permission: '${c.path}.write' },
  component: ${c.Page}CreatePage,
`,
  }
}

function detailRoute(c: Context) {
  return {
    imports: `import { ${c.item}Query } from '@/modules/${c.Feature}/api'
import { ${c.Page}DetailPage } from '@/modules/${c.Feature}/modules/Detail/Page'`,
    suffix: '/$id',
    options: `  staticData: { title: ${quote(sentence(c.itemTitle))} },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(${c.item}Query(params.id)),
  // The record's name in the breadcrumb and the browser tab.
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: loaderData.name }] : undefined,
  }),
  component: ${c.Page}DetailPage,
`,
  }
}

function summaryRoute(c: Context) {
  return {
    imports: `import { ${c.Item}Summary } from '@/modules/${c.Feature}/modules/Detail/components/${c.Item}Summary'`,
    suffix: '/$id/',
    options: `  staticData: { title: '${label(c, 'خلاصه', 'Summary')}', tab: { order: 1 }, hotkey: ['G', '1'] },
  component: ${c.Item}Summary,
`,
  }
}

function editRoute(c: Context) {
  return {
    imports: `import { ${c.Page}EditPage } from '@/modules/${c.Feature}/modules/Edit/Page'`,
    suffix: '/$id/edit',
    options: `  staticData: { title: '${label(c, 'ویرایش', 'Edit')}', tab: { order: 2 }, hotkey: ['G', '2'], permission: '${c.path}.write' },
  component: ${c.Page}EditPage,
`,
  }
}

interface RouteTemplate {
  imports: string
  options: string
  suffix: string
  comment?: string
}

function fileRoute(c: Context, route: RouteTemplate) {
  const routerImport =
    "import { createFileRoute } from '@tanstack/react-router'"
  const imports =
    route.suffix === '/'
      ? route.imports.replace(
          '\n\n',
          `
${routerImport}

`,
        )
      : [routerImport, route.imports].filter(Boolean).join('\n\n')
  const comment = route.comment
    ? `${route.comment}
`
    : ''
  return `${imports}

${comment}export const Route = createFileRoute(${quote(routeId(c, route.suffix))})({
${route.options}})
`
}

/** The import line of the route's own `component`, as `[, name, path]`. */
const pageImport = (route: RouteTemplate, line: string) => {
  const match = /^import \{ (\w+) \} from '([^']+)'$/.exec(line)
  return match && route.options.includes(`component: ${match[1]},`)
    ? match
    : null
}

const lazyOptions = (c: Context, route: RouteTemplate) =>
  route.imports.split('\n').reduce((options, line) => {
    const page = pageImport(route, line)
    if (!page) return options
    const path = page[2].replace(`@/modules/${c.Feature}/`, './')
    return options.replace(
      `component: ${page[1]},`,
      `component: lazyRouteComponent(() => import('${path}'), '${page[1]}'),`,
    )
  }, route.options)

function codeRoutes(
  c: Context,
  routes: { name: string; route: RouteTemplate }[],
) {
  const section = `${c.feature}Route`
  const detail = `${c.item}DetailRoute`
  const declarations = routes.map(({ name, route }) => {
    const parent = !route.suffix
      ? 'panelRoute'
      : route.suffix.startsWith('/$id/')
        ? detail
        : section
    const path = !route.suffix
      ? c.path
      : route.suffix.endsWith('/')
        ? '/'
        : route.suffix.split('/').at(-1)!
    return `const ${name} = createRoute({
  getParentRoute: () => ${parent},
  path: '${path}',
${lazyOptions(c, route)}})`
  })
  const children = routes
    .filter(({ route }) => route.suffix && !route.suffix.startsWith('/$id/'))
    .map(({ name }) => name)
  const tabs = routes
    .filter(({ route }) => route.suffix.startsWith('/$id/'))
    .map(({ name }) => name)
  if (tabs.length)
    children[children.indexOf(detail)] =
      `${detail}.addChildren([${tabs.join(', ')}])`
  const imports = [
    ...new Set(
      routes.flatMap(({ route }) =>
        route.imports
          .replaceAll(`@/modules/${c.Feature}/`, './')
          .split('\n')
          // A page is loaded when it opens (`lazyRouteComponent`).
          .filter((line) => line && !pageImport(route, line)),
      ),
    ),
  ]
  const packages = imports.filter((line) => !line.includes("from './"))
  const local = imports.filter((line) => line.includes("from './"))
  return (
    [
      [
        ...packages,
        `import { createRoute${routes.some(({ route }) => /component:/.test(route.options)) ? ', lazyRouteComponent' : ''} } from '@tanstack/react-router'`,
      ].join('\n'),
      [`import { panelRoute } from '@/modules/Panel/routes'`, '', ...local]
        .join('\n')
        .trim(),
      ...declarations,
      `export const ${c.feature}Routes = ${children.length ? `${section}.addChildren([${children.join(', ')}])` : section}`,
    ].join('\n\n') + '\n'
  )
}

/** `'api/'` → `'/api'`, `'/'` → `''`: a leading slash (unless it is a full URL) and no trailing one. */
function apiPrefix(prefix: string) {
  const trimmed = prefix.trim().replace(/\/+$/, '')
  if (/[\s'"`\\$]/.test(trimmed))
    throw new Error(
      `apiPrefix must be a URL path such as /api (got "${prefix}")`,
    )
  if (!trimmed || /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)) return trimmed
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

function inferLocale(
  options: Pick<ScaffoldOptions, 'locale' | 'title' | 'itemTitle'>,
): { copy: 'fa' | 'en'; parsed?: ParsedLocale } {
  if (options.locale !== undefined) {
    const parsed = parseLocale(options.locale)
    return { copy: parsed.copy, parsed }
  }
  const given = [options.title, options.itemTitle].filter(Boolean).join(' ')
  return { copy: /\p{Script=Arabic}/u.test(given) ? 'fa' : 'en' }
}

const LAYOUT_PATTERN = /^\(?[A-Za-z0-9_-]+\)?$/

function validateLayout(layout: string): string {
  if (!LAYOUT_PATTERN.test(layout))
    throw new Error(
      `Invalid layout "${layout}": expected a route group name such as "(app)" or "protected".`,
    )
  return layout
}

export function scaffold(options: ScaffoldOptions): ScaffoldResult {
  const layout =
    options.layout !== undefined ? validateLayout(options.layout) : undefined
  const kinds = new Set(options.kinds)
  if (!kinds.size)
    throw new Error(`Pick at least one of: ${SCAFFOLD_KINDS.join(', ')}`)
  for (const kind of kinds)
    if (!SCAFFOLD_KINDS.includes(kind))
      throw new Error(`Unknown kind "${kind}" (${SCAFFOLD_KINDS.join(', ')})`)
  if (kinds.has('panel')) {
    if (kinds.size > 1)
      throw new Error('Scaffold "panel" on its own, then scaffold features.')
    // A name given as the feature is the panel's name.
    const panel = { ...options, title: options.title ?? options.feature }
    return scaffoldPanel({
      ...panel,
      locale: options.locale ?? inferLocale(panel).copy,
    })
  }
  if (!options.feature)
    throw new Error('Pass a PascalCase feature name (e.g. "Customers")')
  const names = featureNames(options.feature)
  const { copy, parsed } = inferLocale(options)
  const c: Context = {
    ...names,
    title: options.title ?? sentence(wordsOf(names.Feature)),
    itemTitle: options.itemTitle ?? wordsOf(names.Item),
    Page: singular(names.Feature),
    layout: layout ?? '(app)',
    client: options.client ?? '@/modules/API/client',
    endpoint: `${apiPrefix(options.apiPrefix ?? '/api')}/${names.path}`,
    kinds,
    locale: copy,
  }
  const m = `modules/${c.Feature}`
  const r = `routes/${c.layout}/${c.path}`
  const routing = options.routing ?? 'file'
  const routes: { name: string; route: RouteTemplate }[] = []
  const addRoute = (path: string, name: string, route: RouteTemplate) => {
    if (routing === 'file')
      files.push({ path: `${r}/${path}`, code: fileRoute(c, route) })
    else routes.push({ name, route })
  }
  const files: ScaffoldFile[] = [
    { path: `${m}/types.ts`, code: types(c) },
    { path: `${m}/constants.ts`, code: constants(c) },
    { path: `${m}/api.ts`, code: api(c) },
  ]
  addRoute('__layout.tsx', `${c.feature}Route`, sectionRoute(c))
  if (has(c, 'list') || hasForm(c))
    files.push({ path: `${m}/schemas.ts`, code: schemas(c) })
  if (has(c, 'list')) {
    files.push(
      {
        path: `${m}/components/${c.Feature}Table/columns.tsx`,
        code: columns(c),
      },
      {
        path: `${m}/components/${c.Feature}Table/index.ts`,
        code: `export { ${c.item}Columns } from './columns'\n`,
      },
      { path: `${m}/Page.tsx`, code: listPage(c) },
    )
    addRoute('index.tsx', `${c.feature}IndexRoute`, listRoute(c))
  }
  if (hasForm(c))
    files.push(
      {
        path: `${m}/components/${c.Item}Form/${c.Item}Form.tsx`,
        code: form(c),
      },
      {
        path: `${m}/components/${c.Item}Form/index.ts`,
        code: `export { ${c.Item}Form } from './${c.Item}Form'\n`,
      },
    )
  if (has(c, 'form')) {
    files.push({
      path: `${m}/modules/Create/Page.tsx`,
      code: createPage(c),
    })
    addRoute('new.tsx', `${c.item}NewRoute`, newRoute(c))
  }
  if (has(c, 'dialog'))
    files.push(
      {
        path: `${m}/components/Create${c.Item}Dialog/Create${c.Item}Dialog.tsx`,
        code: dialog(c),
      },
      {
        path: `${m}/components/Create${c.Item}Dialog/index.ts`,
        code: `export { Create${c.Item}Dialog } from './Create${c.Item}Dialog'\n`,
      },
    )
  if (has(c, 'tabs')) {
    files.push(
      { path: `${m}/modules/Detail/Page.tsx`, code: detailPage(c) },
      {
        path: `${m}/modules/Detail/components/${c.Item}Summary/${c.Item}Summary.tsx`,
        code: summary(c),
      },
      {
        path: `${m}/modules/Detail/components/${c.Item}Summary/index.ts`,
        code: `export { ${c.Item}Summary } from './${c.Item}Summary'\n`,
      },
    )
    addRoute('$id/__layout.tsx', `${c.item}DetailRoute`, detailRoute(c))
    addRoute('$id/index.tsx', `${c.item}SummaryRoute`, summaryRoute(c))
    if (hasForm(c)) {
      files.push({
        path: `${m}/modules/Edit/Page.tsx`,
        code: editPage(c),
      })
      addRoute('$id/edit.tsx', `${c.item}EditRoute`, editRoute(c))
    }
  }

  const snippet = `${m}/routes.tsx`
  if (routing === 'code')
    files.push({ path: snippet, code: codeRoutes(c, routes) })
  if (options.mocks)
    files.push({ path: `mocks/handlers/${c.path}.ts`, code: mockHandlers(c) })

  const permissions = [
    `${c.path}.read`,
    ...(hasForm(c) ? [`${c.path}.write`] : []),
  ]
  const granted = permissions.map((name) => `'${name}'`)
  const steps: ScaffoldResult['steps'] = {
    permissions: `REQUIRED (won't type-check otherwise): in src/modules/Panel/auth.ts add \`${granted.map((name) => `| ${name}`).join(' ')}\` to the end of the Permission union, and add \`${granted.join(', ')}\` to the permissions of whoever may use the page (\`granted\`, or your roles).`,
    client: `${m}/api.ts assumes ${c.client} exports request<T>(path, { signal, method, json })${has(c, 'list') ? ' and toSearchParams(query)' : ''}; adapt it to your HTTP client.`,
    ...(routing === 'code' && {
      routes: `REQUIRED: in src/router.ts add \`import { ${c.feature}Routes } from '@/${m}/routes'\` and put \`${c.feature}Routes\` in panelRoute's children: \`panelRoute.addChildren([dashboardRoute, ${c.feature}Routes])\` (in Sketch, the demo's routes array). If your protected route isn't \`panelRoute\` in src/modules/Panel/routes.tsx, change that import in ${snippet}, and pass its id as layout if it differs from (app).`,
      ...(has(c, 'tabs') && {
        trailingSlash:
          "Set trailingSlash: 'preserve' in createRouter, for the index-tab links.",
      }),
    }),
  }
  const notes = [
    ...[steps.permissions, steps.routes, steps.trailingSlash].filter(
      (note) => note !== undefined,
    ),
    `${m}/types.ts is a placeholder: use the API's real types, then adjust columns, filters${options.mocks ? ', the form and the made-up rows in src/mocks/handlers/' + c.path + '.ts' : ' and the form'}.`,
    steps.client!,
    `${m}/api.ts requests ${c.endpoint}: check it against your API (apiPrefix / --api-prefix sets the path prefix).`,
    routing === 'code'
      ? 'Finish with `tsc --noEmit` and `ravand check`.'
      : 'Run `vite build` (or the dev server) before `tsc --noEmit` so `@tanstack/router-plugin/vite` updates `src/routeTree.gen.ts`, then `ravand check`.',
  ]
  if (has(c, 'tabs'))
    notes.push(
      `The first tab is the index route: ${routing === 'code' ? `\`path: '/'\` under ${c.item}DetailRoute` : `${r}/$id/index.tsx`}, with \`staticData: { title, tab: { order: 1 } }\`; its address is the record's own (/${c.path}/1). Another tab is a module of its own: ${m}/modules/<Tab>/Page.tsx exporting ${c.Page}<Tab>Page (Orders → ${c.Page}OrdersPage, never …TabPage), and ${routing === 'code' ? `a route under ${c.item}DetailRoute` : `${r}/$id/<tab>.tsx`} with \`staticData: { title, tab: { order } }\`.`,
    )
  if (has(c, 'list'))
    notes.push(
      `Pick the menu icon in ${routing === 'code' ? snippet : `${r}/index.tsx`} (Tabler) and its menu order.`,
    )
  if (parsed && parsed.language !== 'fa' && parsed.language !== 'en')
    notes.push(
      `Generated labels for "${parsed.providerLocale}" are in English: translate them in ${m}/constants.ts, ${m}/schemas.ts, ${m}/api.ts, and the generated components/routes.`,
    )
  return {
    files,
    notes,
    steps,
    permissions,
    ...(routing === 'code' && {
      routes: { name: `${c.feature}Routes`, from: `@/${m}/routes` },
    }),
  }
}
