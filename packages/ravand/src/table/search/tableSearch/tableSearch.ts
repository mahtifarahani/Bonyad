import {
  type SearchMiddleware,
  stripSearchParams,
} from '@tanstack/react-router'
import * as z from 'zod'

/**
 * What a filter's `.meta()` may say. These keys are the only description of the filter bar.
 *
 * @example
 * status: z.enum(ORDER_STATUSES).optional().meta({ label: 'وضعیت', options: ORDER_STATUS_LABELS })
 */
export interface FilterMeta {
  /** The control's accessible label (and placeholder when none is given). */
  label?: string
  /** Value → label, for enum filters. Values without a label show as themselves. */
  options?: Record<string, string>
  placeholder?: string
}

declare module 'zod' {
  interface GlobalMeta extends FilterMeta {}
}

/** The control the filter bar renders for a filter. */
export type FilterKind =
  | 'text'
  | 'select'
  | 'multiSelect'
  | 'boolean'
  | 'number'
  | 'dateRange'

/** A filter as the filter bar sees it. */
export interface FilterDef {
  key: string
  kind: FilterKind
  label: string
  placeholder?: string
  /** For `select` / `multiSelect`: value → label, in order. */
  options?: Record<string, string>
}

export type Pagination = 'offset' | 'cursor'

/** Everything `useTableSearch` and the table components need to know about a list's URL. */
export interface TableSearchDef {
  pagination: Pagination
  filters: FilterDef[]
  sort: string[]
  defaultSort: string | undefined
  pageSize: number
  pageSizes: number[]
}

const defs = new WeakMap<z.ZodType, TableSearchDef>()
const dateRangeSchemas = new WeakSet<z.ZodType>()

/** The settings `tableSearch` stored for a schema. */
export function getTableSearchDef(schema: z.ZodType): TableSearchDef {
  const def = defs.get(schema)
  if (!def)
    throw new Error('useTableSearch needs a schema made by tableSearch().')
  return def
}

const DATE_RANGE = /^(\d{4}-\d{2}-\d{2})~(\d{4}-\d{2}-\d{2})?$/

/**
 * A date-range filter kept as one readable URL value, `from~to` in ISO dates
 * (`2026-01-01~2026-01-31`; `2026-01-01~` while only the start is picked). The filter bar shows
 * a Jalali `DateRangePicker`; read it with `parseDateRange`.
 *
 * @example
 * filters: { createdAt: dateRange().optional().meta({ label: 'تاریخ ثبت' }) }
 */
export function dateRange() {
  const schema = z.string().regex(DATE_RANGE)
  dateRangeSchemas.add(schema)
  return schema
}

/**
 * A `dateRange()` URL value as `{ from, to? }`, for the API call.
 *
 * @example
 * const { from, to } = parseDateRange(search.createdAt) ?? {}
 */
export function parseDateRange(
  value: string | undefined,
): { from: string; to?: string } | undefined {
  const match = value ? DATE_RANGE.exec(value) : null
  return match ? { from: match[1], to: match[2] } : undefined
}

/** Writes `{ from, to? }` as a `dateRange()` URL value. */
export function formatDateRange(
  range: { from: string; to?: string } | null | undefined,
) {
  return range ? `${range.from}~${range.to ?? ''}` : undefined
}

/** Through `.optional()`, `.nullable()`, `.default()`, `.catch()` to the schema inside. */
function unwrap(schema: z.ZodType): z.ZodType {
  const def = schema.def as { innerType?: z.ZodType }
  return def.innerType ? unwrap(def.innerType) : schema
}

function enumOptions(
  schema: z.ZodEnum,
  labels: Record<string, string> | undefined,
) {
  return Object.fromEntries(
    schema.options.map((value) => [
      String(value),
      labels?.[String(value)] ?? String(value),
    ]),
  )
}

function describeFilter(key: string, schema: z.ZodType): FilterDef {
  const meta = (schema.meta() ?? {}) as FilterMeta
  const label = meta.label ?? key
  const base = { key, label, placeholder: meta.placeholder }
  const inner = unwrap(schema)
  if (dateRangeSchemas.has(inner)) return { ...base, kind: 'dateRange' }
  if (inner instanceof z.ZodEnum) {
    return {
      ...base,
      kind: 'select',
      options: enumOptions(inner, meta.options),
    }
  }
  if (inner instanceof z.ZodArray && inner.element instanceof z.ZodEnum) {
    return {
      ...base,
      kind: 'multiSelect',
      options: enumOptions(inner.element, meta.options),
    }
  }
  if (inner instanceof z.ZodBoolean) return { ...base, kind: 'boolean' }
  if (inner instanceof z.ZodNumber) return { ...base, kind: 'number' }
  return { ...base, kind: 'text' }
}

/**
 * The router parses `?q=123` as the number 123 and `?q=true` as `true`; a text or enum filter
 * gets them back as strings.
 */
const asString = (value: unknown) =>
  typeof value === 'number' || typeof value === 'boolean'
    ? String(value)
    : value

type SortValue<S extends string> = S | `-${S}`

export interface TableSearchOptions<
  F extends z.ZodRawShape,
  S extends string,
  P extends Pagination,
> {
  /** Filter schemas by URL key. Describe their control with `.meta({ label, options })`. */
  filters?: F
  /** Fields the list can be sorted by (URL: `sort=total` or `sort=-total`). */
  sort?: readonly S[]
  /** The sort when the URL has none, e.g. `'-createdAt'`. */
  defaultSort?: SortValue<S>
  /** Rows per page when the URL has none. @default 20 */
  pageSize?: number
  /** The page sizes the user can pick. @default [10, 20, 50, 100] */
  pageSizes?: number[]
  /** `offset` (URL `page`, 1-based) or `cursor` (URL `cursor`). @default 'offset' */
  pagination?: P
}

// Declared shapes: every key is optional in the URL (input) and filled in the output.
type PageShape<P extends Pagination> = P extends 'cursor'
  ? { cursor: z.ZodOptional<z.ZodString> }
  : { page: z.ZodDefault<z.ZodNumber> }

type CaughtShape<F extends z.ZodRawShape> = {
  [K in keyof F]: z.ZodCatch<F[K]>
}

export type TableSearchSchema<
  F extends z.ZodRawShape,
  S extends string,
  P extends Pagination,
> = z.ZodObject<
  CaughtShape<F> &
    PageShape<P> & {
      pageSize: z.ZodDefault<z.ZodNumber>
      sort: z.ZodOptional<z.ZodType<SortValue<S>>>
    }
>

/**
 * A list's URL contract as one zod schema: filters, sort and paging. Pass it to the route as
 * `validateSearch` and to `useTableSearch`. Invalid URL values fall back to their defaults, so a
 * bad link never breaks the page. `page` is 1-based; `sort` is always set when `defaultSort` is.
 *
 * @example
 * export const ordersSearch = tableSearch({
 *   filters: {
 *     q: z.string().optional().meta({ label: 'جستجو' }),
 *     status: z.enum(ORDER_STATUSES).optional().meta({ label: 'وضعیت', options: ORDER_STATUS_LABELS }),
 *     createdAt: dateRange().optional().meta({ label: 'تاریخ ثبت' }),
 *   },
 *   sort: ['createdAt', 'total'],
 *   defaultSort: '-createdAt',
 * })
 * // URL: /orders?q=…&status=paid&page=2&sort=-total
 */
export function tableSearch<
  F extends z.ZodRawShape = Record<never, never>,
  S extends string = never,
  P extends Pagination = 'offset',
>(options: TableSearchOptions<F, S, P> = {}): TableSearchSchema<F, S, P> {
  const {
    filters = {} as F,
    sort = [],
    defaultSort,
    pageSize = 20,
    pageSizes = [10, 20, 50, 100],
    pagination = 'offset' as P,
  } = options

  const filterShape = Object.fromEntries(
    Object.entries(filters).map(([key, schema]) => {
      const inner = unwrap(schema as z.ZodType)
      const coerced =
        inner instanceof z.ZodString || inner instanceof z.ZodEnum
          ? z.preprocess(asString, schema as z.ZodType)
          : (schema as z.ZodType)
      return [key, coerced.catch(undefined as never)]
    }),
  )

  const sortValues = sort.flatMap((field) => [field, `-${field}`])
  const sortSchema = sortValues.length
    ? z.enum(sortValues as [string, ...string[]]).optional()
    : z.undefined()

  // `.default()` outermost: the key is optional in links and `navigate`, and set in the output.

  const schema = z.object({
    ...filterShape,
    ...(pagination === 'cursor'
      ? { cursor: z.string().optional().catch(undefined) }
      : { page: z.coerce.number().int().min(1).catch(1).default(1) }),
    pageSize: z.coerce
      .number()
      .int()
      .refine((n) => pageSizes.includes(n))
      .catch(pageSize)
      .default(pageSize),
    sort: sortSchema.catch(defaultSort as never).default(defaultSort as never),
  })

  defs.set(schema, {
    pagination,
    filters: Object.entries(filters).map(([key, filter]) =>
      describeFilter(key, filter as z.ZodType),
    ),
    sort: [...sort],
    defaultSort,
    pageSize,
    pageSizes,
  })
  return schema as unknown as TableSearchSchema<F, S, P>
}

/**
 * The route's `search.middlewares` for a `tableSearch` list: keeps default values (page 1, the
 * default page size and sort) out of the URL, so links stay short (`/orders`, not
 * `/orders?page=1&pageSize=20&sort=-createdAt`). TanStack Router writes validated values into the
 * URL otherwise.
 *
 * @example
 * export const Route = createFileRoute('/(app)/orders/')({
 *   validateSearch: ordersSearch,
 *   search: { middlewares: tableSearchMiddlewares(ordersSearch) },
 *   component: OrdersListPage,
 * })
 */
export function tableSearchMiddlewares<T extends z.ZodType>(
  schema: T,
): SearchMiddleware<z.output<T>>[] {
  const def = getTableSearchDef(schema)
  return [
    stripSearchParams<z.output<T>>({
      ...(def.pagination === 'offset' && { page: 1 }),
      pageSize: def.pageSize,
      ...(def.defaultSort && { sort: def.defaultSort }),
    } as never),
  ]
}
