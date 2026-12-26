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
  /** Value → label, for enum, string or string-array filters. Values without a label show as themselves. */
  options?: Record<string, string>
  placeholder?: string
  /**
   * Keep the key in the URL contract (`validateSearch`, `setFilter`) without drawing a toolbar
   * control or active chip, and leave it intact when «Clear filters» is clicked (e.g. saved-view
   * tabs `view: z.enum(['all', 'mine'])`).
   */
  hidden?: boolean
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
  /** For `dateRange`: the longest range the user can pick, in days. */
  maxDays?: number
  /** True when `.meta({ hidden: true })` opts the key out of the toolbar, chips and clear-filters. */
  hidden?: boolean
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
/**
 * The same settings, keyed by the schema's own `pageSize` key schema. `schema.extend(…)`,
 * `.pick(…)` and friends make a new object but keep that key's schema, so a derived schema still
 * finds its list settings.
 */
const defsByPageSize = new WeakMap<z.ZodType, TableSearchDef>()

/** The settings `tableSearch` stored for a schema (or one derived from it with `.extend()`). */
export function getTableSearchDef(schema: z.ZodType): TableSearchDef {
  const own = defs.get(schema)
  if (own) return own
  const shape = (schema as { shape?: Record<string, z.ZodType> }).shape
  const inherited: TableSearchDef | undefined = shape?.pageSize
    ? defsByPageSize.get(shape.pageSize)
    : undefined
  if (!shape || !inherited)
    throw new Error('useTableSearch needs a schema made by tableSearch().')
  // Keep the filters the derived schema still has; keys it adds are plain search params.
  const def = {
    ...inherited,
    filters: inherited.filters.filter(({ key }) => key in shape),
  }
  defs.set(schema, def)
  return def
}

const ISO_DATE = '(\\d{4}-\\d{2}-\\d{2})'
const DATE_RANGE = new RegExp(`^${ISO_DATE}~${ISO_DATE}?$`)

/** A real calendar date in `yyyy-MM-dd` (no `2026-02-30`, `2026-13-01` or `2026-00-10`). */
function isCalendarDate(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  if (month < 1 || month > 12 || day < 1) return false
  // Day 0 of the next month is the last day of this one (leap years included).
  return day <= new Date(Date.UTC(year, month, 0)).getUTCDate()
}

/** `from~to` with real dates and `from` not after `to`. */
function readDateRange(value: unknown) {
  const match = typeof value === 'string' ? DATE_RANGE.exec(value) : null
  if (!match) return undefined
  const [, from, to] = match
  if (!isCalendarDate(from) || (to !== undefined && !isCalendarDate(to)))
    return undefined
  if (to !== undefined && from > to) return undefined
  return { from, to }
}

/**
 * `dateRange()` schemas, by their zod `def`. `.meta()`, `.describe()` and other clones share the
 * def, so `dateRange().meta({ … })` is still recognised.
 */
const dateRangeDefs = new WeakMap<object, DateRangeOptions>()
const DATE_RANGE_CHECK = 'ravand.dateRange'

/** The options of a `dateRange()`, or `undefined` for any other schema. */
function dateRangeOptions(schema: z.ZodType): DateRangeOptions | undefined {
  const own = dateRangeDefs.get(schema.def)
  if (own) return own
  // A copy made outside zod's clone (another Ravand instance): recognise its check.
  const checks = (schema.def as { checks?: object[] }).checks ?? []
  return checks
    .map(
      (check) =>
        // oxlint-disable-next-line eslint/no-underscore-dangle -- zod keeps a check's params there
        (check as { _zod?: { def?: { params?: DateRangeParams } } })._zod?.def
          ?.params,
    )
    .find((params) => params?.ravand === DATE_RANGE_CHECK)
}

export interface DateRangeOptions {
  /** The longest range, in days, with both ends counted: `31` allows the 1st to the 31st. */
  maxDays?: number
}

interface DateRangeParams extends DateRangeOptions {
  ravand?: string
}

/** The days in a range, both ends counted. */
const daysIn = (from: string, to: string) =>
  (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1

/**
 * A date-range filter kept as one readable URL value, `from~to` in ISO dates
 * (`2026-01-01~2026-01-31`; `2026-01-01~` while only the start is picked). The filter bar shows
 * a Jalali `DateRangePicker`; read it with `parseDateRange`. With `maxDays` the calendar can't pick
 * a longer range, and a URL with one is dropped like any other invalid value.
 *
 * @example
 * filters: { createdAt: dateRange().optional().meta({ label: 'تاریخ ثبت' }) }
 *
 * @example
 * // The API takes 31 days at most
 * filters: { createdAt: dateRange({ maxDays: 31 }).optional().meta({ label: 'تاریخ ثبت' }) }
 */
export function dateRange(options: DateRangeOptions = {}) {
  const { maxDays } = options
  const schema = z
    .string()
    .regex(DATE_RANGE)
    .refine(
      (value) => {
        const range = readDateRange(value)
        if (!range) return false
        return !maxDays || !range.to || daysIn(range.from, range.to) <= maxDays
      },
      { params: { ravand: DATE_RANGE_CHECK, maxDays } },
    )
  dateRangeDefs.set(schema.def, options)
  return schema
}

/**
 * A `dateRange()` URL value as `{ from, to? }`, for the API call. `undefined` for anything that
 * is not a real range: a bad format, an impossible date (`2026-02-30`) or `from` after `to`.
 *
 * @example
 * const { from, to } = parseDateRange(search.createdAt) ?? {}
 * parseDateRange('2026-01-01~2026-01-31') // { from: '2026-01-01', to: '2026-01-31' }
 * parseDateRange('2026-99-99~') // undefined
 */
export function parseDateRange(
  value: string | undefined,
): { from: string; to?: string } | undefined {
  return readDateRange(value)
}

/**
 * Writes `{ from, to? }` as a `dateRange()` URL value.
 *
 * @example
 * formatDateRange({ from: '2026-01-01' }) // '2026-01-01~'
 */
export function formatDateRange(
  range: { from: string; to?: string } | null | undefined,
) {
  return range ? `${range.from}~${range.to ?? ''}` : undefined
}

/**
 * The wrappers around a filter, outermost first, down to the schema inside: through
 * `.optional()`, `.nullable()`, `.default()`, `.catch()`, `.readonly()` and `z.preprocess()`.
 */
function layers(schema: z.ZodType): z.ZodType[] {
  const def = schema.def as {
    type?: string
    innerType?: z.ZodType
    in?: z.ZodType
    out?: z.ZodType
  }
  if (def.innerType) return [schema, ...layers(def.innerType)]
  // z.preprocess(fn, inner): a pipe from a transform into the real schema.
  if (def.type === 'pipe' && def.in?.def.type === 'transform' && def.out)
    return [schema, ...layers(def.out)]
  return [schema]
}

/** The schema inside every wrapper. */
const unwrap = (schema: z.ZodType) => layers(schema).at(-1) as z.ZodType

/**
 * The filter's `.meta()`, wherever it was set: `dateRange().meta({ … }).optional()` and
 * `dateRange().optional().meta({ … })` say the same. Outer meta wins key by key.
 */
function filterMeta(schema: z.ZodType): FilterMeta {
  return layers(schema).reduceRight<FilterMeta>(
    (meta, layer) => ({ ...meta, ...(layer.meta() as FilterMeta | undefined) }),
    {},
  )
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
  const meta = filterMeta(schema)
  const label = meta.label ?? key
  const base = {
    key,
    label,
    placeholder: meta.placeholder,
    ...(meta.hidden && { hidden: true }),
  }
  const inner = unwrap(schema)
  const range = dateRangeOptions(inner)
  if (range)
    return {
      ...base,
      kind: 'dateRange',
      ...(range.maxDays && { maxDays: range.maxDays }),
    }
  if (inner instanceof z.ZodEnum) {
    return {
      ...base,
      kind: 'select',
      options: enumOptions(inner, meta.options),
    }
  }
  if (inner instanceof z.ZodArray) {
    const element = unwrap(inner.element as z.ZodType)
    if (element instanceof z.ZodEnum) {
      return {
        ...base,
        kind: 'multiSelect',
        options: enumOptions(element, meta.options),
      }
    }
    if (element instanceof z.ZodString) {
      return {
        ...base,
        kind: 'multiSelect',
        ...(meta.options && { options: meta.options }),
      }
    }
  }
  if (inner instanceof z.ZodString && meta.options) {
    return { ...base, kind: 'select', options: meta.options }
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

const asStringArray = (value: unknown) => {
  if (Array.isArray(value)) return value.map(asString)
  if (typeof value === 'string' && value !== '') return [value]
  if (typeof value === 'number' || typeof value === 'boolean')
    return [String(value)]
  return value
}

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
 * bad link never breaks the page. `page` is 1-based; `sort` is always set when `defaultSort` is;
 * defaults are `pageSize: 20` and `pageSizes: [10, 20, 50, 100]`.
 *
 * `DataTableToolbar` picks each filter's control from its zod type, whatever its name: `z.string()` →
 * a search box, `z.enum` → a select, `z.array` → a multi-select, `z.boolean()` → yes / no,
 * `z.number()` → a number, `dateRange()` → dates.
 *
 * @example
 * export const ordersSearch = tableSearch({
 *   filters: {
 *     q: z.string().optional().meta({ label: 'جستجو' }),
 *     status: z.array(z.enum(ORDER_STATUSES)).optional().meta({ label: 'وضعیت', options: ORDER_STATUS_LABELS }),
 *     createdAt: dateRange().optional().meta({ label: 'تاریخ ثبت' }),
 *   },
 *   sort: ['createdAt', 'total'],
 *   defaultSort: '-createdAt',
 * })
 * // In the URL but not in the toolbar (a view tab): z.enum(VIEWS).optional().meta({ hidden: true })
 * // Single value: /orders?status=paid&page=2&sort=-total
 * // Multiple values: /orders?status=["pending","paid"]&q=…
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
          : inner instanceof z.ZodArray &&
              (unwrap(inner.element as z.ZodType) instanceof z.ZodString ||
                unwrap(inner.element as z.ZodType) instanceof z.ZodEnum)
            ? z.preprocess(asStringArray, schema as z.ZodType)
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

  const def: TableSearchDef = {
    pagination,
    filters: Object.entries(filters).map(([key, filter]) =>
      describeFilter(key, filter as z.ZodType),
    ),
    sort: [...sort],
    defaultSort,
    pageSize,
    pageSizes,
  }
  defs.set(schema, def)
  defsByPageSize.set(schema.shape.pageSize, def)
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
