// `ravand add <kinds> <Feature>`: a feature's files, following the demo's recipes.
import { featureNames, type FeatureNames } from './names.js'

export const SCAFFOLD_KINDS = ['list', 'form', 'dialog', 'tabs'] as const
export type ScaffoldKind = (typeof SCAFFOLD_KINDS)[number]

export interface ScaffoldOptions {
  feature: string
  kinds: ScaffoldKind[]
  /** The list/menu title, e.g. «مشتری‌ها». Defaults to the feature name. */
  title?: string
  /** One item, e.g. «مشتری». Defaults to the item name. */
  itemTitle?: string
  /** The protected layout's route group. @default '(app)' */
  layout?: string
  /** Module that exports `request` and `toSearchParams`. @default '@/modules/API/client' */
  client?: string
}

export interface ScaffoldFile {
  /** Relative to the app's `src/`. */
  path: string
  code: string
}

export interface ScaffoldResult {
  files: ScaffoldFile[]
  /** What the developer still has to do (permissions, API shape, menu icon). */
  notes: string[]
}

interface Context extends FeatureNames {
  title: string
  itemTitle: string
  layout: string
  client: string
  kinds: Set<ScaffoldKind>
}

const has = (c: Context, kind: ScaffoldKind) => c.kinds.has(kind)
/** A form exists when asked for, or when a dialog / edit tab needs it. */
const hasForm = (c: Context) => has(c, 'form') || has(c, 'dialog')
const routeId = (c: Context, rest: string) => `/${c.layout}/${c.path}${rest}`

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
  return `import type { ${c.Item}Status } from './types'

export const ${constName(c)}_STATUS_LABELS: Record<${c.Item}Status, string> = {
  active: 'فعال',
  inactive: 'غیرفعال',
}

/** Badge variants per status (Bonyad has no status colours). */
export const ${constName(c)}_STATUS_VARIANTS = {
  active: 'default',
  inactive: 'outline',
} as const satisfies Record<${c.Item}Status, string>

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
    q: z.string().optional().meta({ label: 'جستجو' }),
    status: z
      .array(z.enum(${C}_STATUSES))
      .optional()
      .meta({ label: 'وضعیت', options: ${C}_STATUS_LABELS }),
    createdAt: dateRange().optional().meta({ label: 'تاریخ ثبت' }),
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
  name: z.string().min(2, 'نام را وارد کنید'),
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
      return request<{ items: ${c.Item}[]; total: number }>(
        \`/api/${c.path}?\${toSearchParams({
          page: search.page,
          size: search.pageSize,
          sort: search.sort,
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
    queryFn: ({ signal }) => request<${c.Item}>(\`/api/${c.path}/\${id}\`, { signal }),
  })`)
  if (hasForm(c)) {
    blocks.push(`export type ${c.Item}Input = Omit<${c.Item}, 'id' | 'createdAt'>

/** Create (no id) or update; toasts and refreshes every ${c.path} query on success. */
export const save${c.Item} = (id?: string) =>
  mutationOptions({
    mutationFn: (input: ${c.Item}Input) =>
      id
        ? request<${c.Item}>(\`/api/${c.path}/\${id}\`, { method: 'PUT', json: input })
        : request<${c.Item}>('/api/${c.path}', { method: 'POST', json: input }),
    meta: {
      successMessage: id ? '${c.itemTitle} ویرایش شد.' : '${c.itemTitle} ثبت شد.',
      invalidates: [${c.feature}Keys.all],
    },
  })`)
  }
  return `${ravand}import { ${query.join(', ')} } from '@tanstack/react-query'

import { ${clientNames} } from '${c.client}'

${schemaTypes}import type { ${c.Item} } from './types'

// The only file that touches the data source. Pages and forms use these options.

${blocks.join('\n\n')}
`
}

function columns(c: Context) {
  const C = constName(c)
  return `import { createAppColumnHelper } from '@bonyad/ravand/table'

import { ${C}_STATUS_LABELS, ${C}_STATUS_VARIANTS } from '../../constants'
import type { ${c.Item} } from '../../types'

const col = createAppColumnHelper<${c.Item}>()

export const ${c.item}Columns = col.columns([
  col.accessor('name', {
    header: ({ header }) => <header.DataTableColumnHeader title="نام" />,
    cell: ({ cell }) => <cell.TextCell />,
    meta: { label: 'نام' },
  }),
  col.accessor('status', {
    header: 'وضعیت',
    cell: ({ cell }) => (
      <cell.StatusCell labels={${C}_STATUS_LABELS} variants={${C}_STATUS_VARIANTS} />
    ),
  }),
  col.accessor('createdAt', {
    header: ({ header }) => <header.DataTableColumnHeader title="تاریخ ثبت" />,
    cell: ({ cell }) => <cell.DateCell />,
    meta: { label: 'تاریخ ثبت' },
  }),
])
`
}

function listPage(c: Context) {
  const imports = [
    has(c, 'dialog') ? `import { showModal } from '@bonyad/ravand/dialog'` : '',
    `import { PageLayout } from '@bonyad/ravand/layouts'`,
    hasForm(c) ? `import { useCan } from '@bonyad/ravand/router'` : '',
    `import { useAppTable, useTableSearch } from '@bonyad/ravand/table'`,
    has(c, 'dialog') && has(c, 'form')
      ? `import { Button, buttonVariants } from '@bonyad/ui/button'`
      : has(c, 'dialog')
        ? `import { Button } from '@bonyad/ui/button'`
        : has(c, 'form')
          ? `import { buttonVariants } from '@bonyad/ui/button'`
          : '',
    has(c, 'form') ? `import { IconPlus } from '@tabler/icons-react'` : '',
    `import { keepPreviousData, useQuery } from '@tanstack/react-query'`,
    `import { getRouteApi${has(c, 'form') ? ', Link' : ''} } from '@tanstack/react-router'`,
  ].filter(Boolean)
  const local = [
    `import { ${c.feature}Query } from './api'`,
    has(c, 'dialog')
      ? `import { Create${c.Item}Dialog } from './components/Create${c.Item}Dialog/Create${c.Item}Dialog'`
      : '',
    `import { ${c.item}Columns } from './components/${c.Feature}Table/columns'`,
    `import { ${c.feature}Search } from './schemas'`,
  ].filter(Boolean)
  const actions: string[] = []
  if (has(c, 'dialog')) {
    actions.push(`<Button variant="outline" onClick={() => void showModal(Create${c.Item}Dialog)}>
              ثبت سریع
            </Button>`)
  }
  if (has(c, 'form')) {
    actions.push(`<Link to="/${c.path}/new" className={buttonVariants()}>
              <IconPlus data-icon="inline-start" />
              ${c.itemTitle} جدید
            </Link>`)
  }
  const actionsProp = actions.length
    ? `
      actions={
        can('${c.path}.write') && (
          <>
            ${actions.join('\n            ')}
          </>
        )
      }`
    : ''
  return `${imports.join('\n')}

${local.join('\n')}

const route = getRouteApi('${routeId(c, '/')}')

export function ${c.Feature}ListPage() {${hasForm(c) ? '\n  const can = useCan()' : ''}
  const search = route.useSearch()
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
          <table.DataTable query={${c.feature}} />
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
  /** Shows «انصراف» next to «ذخیره» (pages). A \`FormDialog\` has its own. */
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
          {(field) => <field.Input label="نام" />}
        </form.AppField>
        <form.AppField name="status">
          {(field) => <field.Select label="وضعیت" options={${C}_STATUS_LABELS} />}
        </form.AppField>
      </FieldGroup>

      <FormActions>
        <form.SubmitButton />
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            انصراف
          </Button>
        )}
      </FormActions>
    </Form>
  )
}
`
}

function createPage(c: Context) {
  return `import { PageLayout } from '@bonyad/ravand/layouts'
import { useNavigate } from '@tanstack/react-router'

import { ${c.Item}Form } from './components/${c.Item}Form/${c.Item}Form'

export function ${c.Item}CreatePage() {
  const navigate = useNavigate()
  const back = () => navigate({ to: '/${c.path}' })

  return (
    <PageLayout>
      <${c.Item}Form onSuccess={back} onCancel={back} />
    </PageLayout>
  )
}
`
}

function dialog(c: Context) {
  return `import { createModal, FormDialog, useModal } from '@bonyad/ravand/dialog'

import { ${c.Item}Form } from '../${c.Item}Form/${c.Item}Form'

/** The same ${c.Item}Form the pages use, in a dialog. Open it with \`showModal(Create${c.Item}Dialog)\`. */
export const Create${c.Item}Dialog = createModal(() => {
  const modal = useModal()
  return (
    <FormDialog title="ثبت ${c.itemTitle}">
      <${c.Item}Form onSuccess={() => void modal.hide()} />
    </FormDialog>
  )
})
`
}

function detailPage(c: Context) {
  return `import { TabLayout } from '@bonyad/ravand/layouts'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { ${c.item}Query } from './api'

const route = getRouteApi('${routeId(c, '/$id')}')

/** The item page: its name as the title, and a tab per child route with \`staticData.tab\`. */
export function ${c.Item}DetailPage() {
  const { id } = route.useParams()
  const { data: ${c.item} } = useSuspenseQuery(${c.item}Query(id))
  return <TabLayout title={${c.item}.name} />
}
`
}

function summary(c: Context) {
  const C = constName(c)
  return `import { Badge } from '@bonyad/ui/badge'
import { Card, CardContent } from '@bonyad/ui/card'
import { formatDate } from '@bonyad/ui/lib/persian'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { ${c.item}Query } from '../../api'
import { ${C}_STATUS_LABELS, ${C}_STATUS_VARIANTS } from '../../constants'

const route = getRouteApi('${routeId(c, '/$id/')}')

/** The summary tab. */
export function ${c.Item}Summary() {
  const { id } = route.useParams()
  const { data: ${c.item} } = useSuspenseQuery(${c.item}Query(id))
  return (
    <Card>
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <dt className="text-sm text-muted-foreground">نام</dt>
            <dd className="font-medium">{${c.item}.name}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-sm text-muted-foreground">وضعیت</dt>
            <dd>
              <Badge variant={${C}_STATUS_VARIANTS[${c.item}.status]}>
                {${C}_STATUS_LABELS[${c.item}.status]}
              </Badge>
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-sm text-muted-foreground">تاریخ ثبت</dt>
            <dd className="font-medium">{formatDate(${c.item}.createdAt)}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  )
}
`
}

function editPage(c: Context) {
  return `import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, useNavigate } from '@tanstack/react-router'

import { ${c.item}Query } from './api'
import { ${c.Item}Form } from './components/${c.Item}Form/${c.Item}Form'

const route = getRouteApi('${routeId(c, '/$id/edit')}')

/** The edit tab: only the form (the page around it is the TabLayout's). */
export function ${c.Item}EditPage() {
  const { id } = route.useParams()
  const { data: ${c.item} } = useSuspenseQuery(${c.item}Query(id))
  const navigate = useNavigate()
  const back = () => navigate({ to: '/${c.path}/$id', params: { id } })

  return <${c.Item}Form ${c.item}={${c.item}} onSuccess={back} onCancel={back} />
}
`
}

// ---------------------------------------------------------------- routes

function sectionRoute(c: Context) {
  return `import { createFileRoute } from '@tanstack/react-router'

// The ${c.path} section: its title heads every breadcrumb below; its permission covers every page.
export const Route = createFileRoute('${routeId(c, '')}')({
  staticData: { title: '${c.title}', permission: '${c.path}.read' },
})
`
}

function listRoute(c: Context) {
  return `import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconList } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { ${c.Feature}ListPage } from '@/modules/${c.Feature}/ListPage'
import { ${c.feature}Search } from '@/modules/${c.Feature}/schemas'

export const Route = createFileRoute('${routeId(c, '/')}')({
  staticData: { title: '${c.title}', icon: IconList, menu: { order: 10 } },
  validateSearch: ${c.feature}Search,
  search: { middlewares: tableSearchMiddlewares(${c.feature}Search) },
  component: ${c.Feature}ListPage,
})
`
}

function newRoute(c: Context) {
  return `import { createFileRoute } from '@tanstack/react-router'

import { ${c.Item}CreatePage } from '@/modules/${c.Feature}/CreatePage'

export const Route = createFileRoute('${routeId(c, '/new')}')({
  staticData: { title: '${c.itemTitle} جدید', permission: '${c.path}.write' },
  component: ${c.Item}CreatePage,
})
`
}

function detailRoute(c: Context) {
  return `import { createFileRoute } from '@tanstack/react-router'

import { ${c.item}Query } from '@/modules/${c.Feature}/api'
import { ${c.Item}DetailPage } from '@/modules/${c.Feature}/DetailPage'

export const Route = createFileRoute('${routeId(c, '/$id')}')({
  staticData: { title: '${c.itemTitle}' },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(${c.item}Query(params.id)),
  component: ${c.Item}DetailPage,
})
`
}

function summaryRoute(c: Context) {
  return `import { createFileRoute } from '@tanstack/react-router'

import { ${c.Item}Summary } from '@/modules/${c.Feature}/components/${c.Item}Summary/${c.Item}Summary'

export const Route = createFileRoute('${routeId(c, '/$id/')}')({
  staticData: { title: 'خلاصه', tab: { order: 1 } },
  component: ${c.Item}Summary,
})
`
}

function editRoute(c: Context) {
  return `import { createFileRoute } from '@tanstack/react-router'

import { ${c.Item}EditPage } from '@/modules/${c.Feature}/EditPage'

export const Route = createFileRoute('${routeId(c, '/$id/edit')}')({
  staticData: { title: 'ویرایش', tab: { order: 2 }, permission: '${c.path}.write' },
  component: ${c.Item}EditPage,
})
`
}

export function scaffold(options: ScaffoldOptions): ScaffoldResult {
  const kinds = new Set(options.kinds)
  if (!kinds.size)
    throw new Error(`Pick at least one of: ${SCAFFOLD_KINDS.join(', ')}`)
  for (const kind of kinds)
    if (!SCAFFOLD_KINDS.includes(kind))
      throw new Error(`Unknown kind "${kind}" (${SCAFFOLD_KINDS.join(', ')})`)
  const names = featureNames(options.feature)
  const c: Context = {
    ...names,
    title: options.title ?? names.Feature,
    itemTitle: options.itemTitle ?? names.Item,
    layout: options.layout ?? '(app)',
    client: options.client ?? '@/modules/API/client',
    kinds,
  }
  const m = `modules/${c.Feature}`
  const r = `routes/${c.layout}/${c.path}`
  const files: ScaffoldFile[] = [
    { path: `${m}/types.ts`, code: types(c) },
    { path: `${m}/constants.ts`, code: constants(c) },
    { path: `${m}/api.ts`, code: api(c) },
    { path: `${r}/__layout.tsx`, code: sectionRoute(c) },
  ]
  if (has(c, 'list') || hasForm(c))
    files.push({ path: `${m}/schemas.ts`, code: schemas(c) })
  if (has(c, 'list')) {
    files.push(
      {
        path: `${m}/components/${c.Feature}Table/columns.tsx`,
        code: columns(c),
      },
      { path: `${m}/ListPage.tsx`, code: listPage(c) },
      { path: `${r}/index.tsx`, code: listRoute(c) },
    )
  }
  if (hasForm(c))
    files.push({
      path: `${m}/components/${c.Item}Form/${c.Item}Form.tsx`,
      code: form(c),
    })
  if (has(c, 'form')) {
    files.push(
      { path: `${m}/CreatePage.tsx`, code: createPage(c) },
      { path: `${r}/new.tsx`, code: newRoute(c) },
    )
  }
  if (has(c, 'dialog'))
    files.push({
      path: `${m}/components/Create${c.Item}Dialog/Create${c.Item}Dialog.tsx`,
      code: dialog(c),
    })
  if (has(c, 'tabs')) {
    files.push(
      { path: `${m}/DetailPage.tsx`, code: detailPage(c) },
      {
        path: `${m}/components/${c.Item}Summary/${c.Item}Summary.tsx`,
        code: summary(c),
      },
      { path: `${r}/$id/__layout.tsx`, code: detailRoute(c) },
      { path: `${r}/$id/index.tsx`, code: summaryRoute(c) },
    )
    if (hasForm(c)) {
      files.push(
        { path: `${m}/EditPage.tsx`, code: editPage(c) },
        { path: `${r}/$id/edit.tsx`, code: editRoute(c) },
      )
    }
  }

  const notes = [
    `Add '${c.path}.read'${hasForm(c) ? ` and '${c.path}.write'` : ''} to the Permission union in src/modules/Panel/auth.ts (and grant them).`,
    `${m}/types.ts is a placeholder: use the API's real types, then adjust columns, filters and the form.`,
    `${m}/api.ts assumes ${c.client} exports request<T>(path, { signal, method, json })${has(c, 'list') ? ' and toSearchParams(query)' : ''}; adapt it to your HTTP client.`,
    'Run the dev server (or `tsr generate`) so routeTree.gen.ts picks up the new routes, then `ravand check`.',
  ]
  if (has(c, 'list'))
    notes.push(
      `Pick the menu icon in ${r}/index.tsx (Tabler) and its menu order.`,
    )
  return { files, notes }
}
