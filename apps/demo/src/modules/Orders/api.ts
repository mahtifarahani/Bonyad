import { parseDateRange } from '@bonyad/ravand/table'
import { normalizeSearchText } from '@bonyad/ui/lib/locale'
import { mutationOptions, queryOptions } from '@tanstack/react-query'

import { request, toSearchParams } from '@/modules/API/client'
import type { Customer } from '@/modules/Customers/types'
import { getLocale } from '@/modules/Panel/i18n'
import type { Product } from '@/modules/Products/types'

import { getOrdersMessages } from './messages'
import { type OrdersSearch, resolveDatePreset } from './schemas'
import type { Order, OrderAuditEntry, OrderItem, OrderStatus } from './types'

// The only file that touches the data source. Pages and forms use these options.

/** What POST /api/orders and PUT /api/orders/:id accept: ids and quantities; the server computes total. */
export type OrderInput = Pick<
  Order,
  | 'code'
  | 'customerId'
  | 'status'
  | 'paymentMethod'
  | 'shippingFee'
  | 'createdAt'
  | 'note'
> & { items: Pick<OrderItem, 'productId' | 'qty'>[] }

export interface OrdersListResponse {
  items: Order[]
  total: number
  /** Orders per status (ignoring the status filter), for the status strip and board headers. */
  counts?: Record<OrderStatus, number>
  /** Total monetary value per status (ignoring the status filter), for board column headers. */
  sums?: Record<OrderStatus, number>
}

export const ordersKeys = {
  all: ['orders'] as const,
  list: (search: OrdersSearch) => ['orders', 'list', search] as const,
  board: (search: Pick<OrdersSearch, 'q' | 'createdAt' | 'sort' | 'status'>) =>
    ['orders', 'board', search] as const,
  detail: (id: string) => ['orders', 'detail', id] as const,
  audit: (id: string) => ['orders', 'audit', id] as const,
  nextCode: () => ['orders', 'next-code'] as const,
  customerSearch: (text: string) => ['orders', 'customers', text] as const,
  productsCatalog: () => ['orders', 'products'] as const,
}

function buildOrdersParams(
  search: Pick<
    OrdersSearch,
    'q' | 'status' | 'createdAt' | 'datePreset' | 'sort'
  >,
  page: number,
  size: number,
) {
  const created =
    parseDateRange(search.createdAt) ??
    (search.datePreset ? resolveDatePreset(search.datePreset) : undefined)
  const [field, dir] = search.sort?.startsWith('-')
    ? [search.sort.slice(1), 'desc']
    : [search.sort, 'asc']
  return toSearchParams({
    page,
    size,
    sort: field && `${field}.${dir}`,
    q: search.q ? normalizeSearchText(search.q, getLocale()) : undefined,
    status: search.status?.join(','),
    created_from: created?.from,
    created_to: created?.to,
  })
}

/** The list's URL state → the API's parameters: the one typed place that maps them. */
export const ordersQuery = (search: OrdersSearch) =>
  queryOptions({
    queryKey: ordersKeys.list(search),
    queryFn: ({ signal }) =>
      request<OrdersListResponse>(
        `/api/orders?${buildOrdersParams(search, search.page, search.pageSize)}`,
        { signal },
      ),
  })

/** Board query: loads up to 80 orders matching the active search/date filters so all columns stay populated. */
export const ordersBoardQuery = (
  search: Pick<OrdersSearch, 'q' | 'createdAt' | 'sort' | 'status'>,
) =>
  queryOptions({
    queryKey: ordersKeys.board({
      q: search.q,
      createdAt: search.createdAt,
      sort: search.sort,
      status: search.status,
    }),
    queryFn: ({ signal }) =>
      request<OrdersListResponse>(
        `/api/orders?${buildOrdersParams(search, 1, 80)}`,
        { signal },
      ),
  })

export const orderQuery = (id: string) =>
  queryOptions({
    queryKey: ordersKeys.detail(id),
    queryFn: ({ signal }) => request<Order>(`/api/orders/${id}`, { signal }),
  })

/** Server-recorded field diffs for an order (omits fields the reader may not see). */
export const orderAuditQuery = (id: string) =>
  queryOptions({
    queryKey: ordersKeys.audit(id),
    queryFn: ({ signal }) =>
      request<OrderAuditEntry[]>(`/api/orders/${id}/history`, { signal }),
  })

export const nextOrderCodeQuery = () =>
  queryOptions({
    queryKey: ordersKeys.nextCode(),
    queryFn: ({ signal }) =>
      request<{ code: string }>('/api/orders/next-code', { signal }),
  })

/** Server search for the order form's customer `AsyncCombobox`. */
export const orderCustomerSearchQuery = (text: string) =>
  queryOptions({
    queryKey: ordersKeys.customerSearch(text),
    queryFn: async ({ signal }) => {
      const res = await request<{ items: Customer[] }>(
        `/api/customers?${toSearchParams({ q: text.trim() || undefined, size: 20 })}`,
        { signal },
      )
      return res.items
    },
  })

/** Catalog lookup for the order form's product selector and live totals summary. */
export const orderProductsQuery = () =>
  queryOptions({
    queryKey: ordersKeys.productsCatalog(),
    queryFn: async ({ signal }) => {
      const res = await request<{ items: Product[] }>(
        `/api/products?${toSearchParams({ size: 100 })}`,
        { signal },
      )
      return res.items
    },
    staleTime: 60_000,
  })

/** Create (no id) or update an order; toasts and refreshes every orders query on success. */
export const saveOrder = (id?: string) =>
  mutationOptions({
    mutationFn: (input: OrderInput) =>
      id
        ? request<Order>(`/api/orders/${id}`, { method: 'PUT', json: input })
        : request<Order>('/api/orders', { method: 'POST', json: input }),
    meta: {
      successMessage: id
        ? getOrdersMessages(getLocale()).toasts.updated
        : getOrdersMessages(getLocale()).toasts.created,
      invalidates: [ordersKeys.all, ['dashboard'], ['reports']],
    },
  })

export const removeOrder = () =>
  mutationOptions({
    mutationFn: (id: string) =>
      request<void>(`/api/orders/${id}`, { method: 'DELETE' }),
    meta: {
      successMessage: getOrdersMessages(getLocale()).toasts.removed,
      invalidates: [ordersKeys.all, ['dashboard'], ['reports']],
    },
  })

export const removeOrders = () =>
  mutationOptions({
    mutationFn: (ids: string[]) =>
      request<void>('/api/orders/bulk-delete', {
        method: 'POST',
        json: { ids },
      }),
    meta: {
      successMessage: getOrdersMessages(getLocale()).toasts.removedMany,
      invalidates: [ordersKeys.all, ['dashboard'], ['reports']],
    },
  })

/** Downloads a server-generated CSV of all orders matching the current filters. */
export async function fetchOrdersExportCsv(
  search: Pick<
    OrdersSearch,
    'q' | 'status' | 'createdAt' | 'datePreset' | 'sort'
  >,
): Promise<string> {
  const params = buildOrdersParams(search, 1, 1000)
  params.delete('page')
  params.delete('size')
  const response = await fetch(`/api/orders/export?${params}`, {
    headers: { 'Accept-Language': getLocale() === 'en' ? 'en-US' : 'fa-IR' },
  })
  if (!response.ok) throw new Error('Export failed')
  return response.text()
}

/** Moves an order to another status (pending → paid → shipped, or cancelled). */
export const updateOrderStatus = (id: string) =>
  mutationOptions({
    mutationFn: (input: { status: OrderStatus; note?: string }) =>
      request<Order>(`/api/orders/${id}/status`, {
        method: 'PATCH',
        json: input,
      }),
    meta: {
      successMessage: getOrdersMessages(getLocale()).toasts.statusChanged,
      invalidates: [ordersKeys.all, ['dashboard'], ['reports']],
    },
  })

// --- Saved views (stored on the backend; URL params stay the single source of truth) ---

export type SavedViewScope = 'private' | 'shared'

/** A backend-stored saved view: a name for a set of list URL parameters. */
export interface SavedOrderView {
  id: string
  name: string
  nameEn?: string
  scope: SavedViewScope
  isDefault: boolean
  /** Stored URL parameters (filters, sort, relative date preset, hidden columns). */
  params: Record<string, unknown>
}

export interface SaveOrderViewInput {
  name: string
  scope: SavedViewScope
  isDefault: boolean
  params: Record<string, unknown>
}

export const orderViewsKeys = {
  all: ['orders', 'views'] as const,
}

export const orderViewsQuery = () =>
  queryOptions({
    queryKey: orderViewsKeys.all,
    queryFn: ({ signal }) =>
      request<SavedOrderView[]>('/api/orders/views', { signal }),
  })

export const createOrderView = () =>
  mutationOptions({
    mutationFn: (input: SaveOrderViewInput) =>
      request<SavedOrderView>('/api/orders/views', {
        method: 'POST',
        json: input,
      }),
    meta: {
      successMessage: getOrdersMessages(getLocale()).views.toasts.created,
      invalidates: [orderViewsKeys.all],
    },
  })

export const updateOrderView = () =>
  mutationOptions({
    mutationFn: ({
      id,
      ...input
    }: Partial<SaveOrderViewInput> & { id: string }) =>
      request<SavedOrderView>(`/api/orders/views/${id}`, {
        method: 'PUT',
        json: input,
      }),
    meta: {
      successMessage: getOrdersMessages(getLocale()).views.toasts.updated,
      invalidates: [orderViewsKeys.all],
    },
  })

export const deleteOrderView = () =>
  mutationOptions({
    mutationFn: (id: string) =>
      request<void>(`/api/orders/views/${id}`, { method: 'DELETE' }),
    meta: {
      successMessage: getOrdersMessages(getLocale()).views.toasts.deleted,
      invalidates: [orderViewsKeys.all],
    },
  })
