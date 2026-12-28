# Connecting a real backend

Ravand has no data-provider layer and no `<Resource>` registry. Every feature owns one file, `modules/<Feature>/api.ts`, that exports ordinary TanStack Query `queryOptions` and `mutationOptions`. Pages and forms call `useQuery` and `useMutation` directly.

## 1. OpenAPI with Hey API

If your backend exposes an OpenAPI schema, generate typed client functions with [`@hey-api/openapi-ts`](https://heyapi.dev/openapi-ts/plugins/tanstack-query) (pin the version while it is `0.x`, e.g. `0.99.0`), then wire them into `modules/<Feature>/api.ts`:

```ts
// openapi-ts.config.ts
import { defineConfig } from '@hey-api/openapi-ts'

export default defineConfig({
  input: './openapi.json',
  output: 'src/modules/API/generated',
  plugins: ['@hey-api/typescript', '@hey-api/sdk'],
})
```

Keep generated code inside `modules/API/generated/` and wrap only the operations each feature needs in `modules/<Feature>/api.ts`:

```ts
// modules/Orders/api.ts
import { parseDateRange } from '@bonyad/ravand/table'
import { normalizeSearchText } from '@bonyad/ui/lib/locale'
import { mutationOptions, queryOptions } from '@tanstack/react-query'

import { createOrder, listOrders } from '@/modules/API/generated'
import type { OrdersSearch } from './schemas'

export const ordersKeys = {
  all: ['orders'] as const,
  list: (search: OrdersSearch) => ['orders', 'list', search] as const,
}

export const ordersQuery = (search: OrdersSearch) => {
  const created = parseDateRange(search.createdAt)
  const [field, dir] = search.sort?.startsWith('-')
    ? [search.sort.slice(1), 'desc']
    : [search.sort, 'asc']

  return queryOptions({
    queryKey: ordersKeys.list(search),
    queryFn: ({ signal }) =>
      listOrders({
        signal,
        throwOnError: true,
        query: {
          page: search.page,
          size: search.pageSize,
          sort: field && `${field}.${dir}`,
          q: search.q ? normalizeSearchText(search.q, 'fa-IR') : undefined,
          status: search.status?.join(','),
          created_from: created?.from,
          created_to: created?.to,
        },
      }).then((res) => res.data),
  })
}

export const saveOrder = () =>
  mutationOptions({
    mutationFn: (body: OrderInput) =>
      createOrder({ body, throwOnError: true }).then((res) => res.data),
    meta: {
      successMessage: 'سفارش ثبت شد.',
      invalidates: [ordersKeys.all],
    },
  })
```

For a cursor list (`pagination: 'cursor'` in `tableSearch`), map `search.cursor` and `search.pageSize` instead of `page` (see `apps/demo/src/modules/Logs/api.ts`).

## 2. RFC 9457 Problem Details and 422 field errors

`modules/API/problemDetails.ts` and `modules/API/client.ts` parse both:

- **RFC 9457 (`application/problem+json`):** `{ title, detail, status, errors: [{ field, message }] }` or `{ detail, "invalid-params": [{ name, reason }] }` (JSON Pointers such as `#/customer/email` become `customer.email`, and `items.0.name` becomes `items[0].name`, the names the form uses).
- **Standard 422 bodies:** `{ message, errors: { field: "message" | ["message"] } }`.

`modules/Panel/errors.ts` is the only place Ravand reads error details from (`ErrorsAdapter`). Field errors land on their matching `<form.AppField>`, hidden-field errors appear in the form alert, and non-field errors toast once through `createQueryClient`.

## 3. Token refresh (single-flight 401 retry)

When an access token expires while several queries are in flight, `client.ts` deduplicates the refresh call so only one `POST /api/auth/refresh` runs:

```ts
// main.tsx (once at startup)
import { setSessionRefresher } from '@/modules/API/client'

setSessionRefresher(async () => {
  const res = await fetch('/api/auth/refresh', {
    method: 'POST',
    credentials: 'include',
  })
  return res.ok
})
```

Every queued 401 request retries once if refresh returns `true`, or rejects as a normal 401 so your router redirects to `/login`.

## 4. Supabase

Use `@supabase/supabase-js` directly inside `modules/<Feature>/api.ts` — never put the `service_role` key in browser code, and enforce every permission with Row Level Security (RLS) on the database:

```ts
// modules/Orders/api.ts
import { queryOptions } from '@tanstack/react-query'
import { supabase } from '@/modules/API/supabase'
import type { OrdersSearch } from './schemas'

export const ordersQuery = (search: OrdersSearch) =>
  queryOptions({
    queryKey: ['orders', 'list', search] as const,
    queryFn: async ({ signal }) => {
      const from = (search.page - 1) * search.pageSize
      const to = from + search.pageSize - 1
      const desc = search.sort?.startsWith('-')
      const field = search.sort?.replace(/^-/, '') || 'created_at'

      let query = supabase
        .from('orders')
        .select('id, code, customer_name, status, total, created_at', {
          count: 'exact',
        })
        .abortSignal(signal)
        .order(field, { ascending: !desc })
        .range(from, to)

      if (search.status?.length) query = query.in('status', search.status)
      if (search.q) query = query.ilike('code', `%${search.q}%`)

      const { data, count, error } = await query
      if (error) throw error
      return { items: data ?? [], total: count ?? 0 }
    },
  })
```

Map PostgREST errors in `modules/Panel/errors.ts` (`error.message` and `error.code`) so forms and toasts behave the same as with a REST API.
