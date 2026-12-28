import { delay, HttpResponse, http } from 'msw'

import type { SavedOrderView } from '@/modules/Orders/modules/SavedViews/api'

import { isEnglishRequest } from '../db'

const views: SavedOrderView[] = [
  {
    id: 'pending-week',
    name: 'در انتظار این هفته',
    nameEn: 'Pending this week',
    scope: 'shared',
    isDefault: false,
    params: {
      status: ['pending'],
      datePreset: '7d',
      sort: '-createdAt',
    },
  },
  {
    id: 'high-value',
    name: 'سفارش‌های کلان',
    nameEn: 'High-value orders',
    scope: 'shared',
    isDefault: false,
    params: {
      sort: '-total',
      cols: 'createdAt',
    },
  },
  {
    id: 'my-cancelled',
    name: 'لغوشده‌های من',
    nameEn: 'My cancelled',
    scope: 'private',
    isDefault: false,
    params: {
      status: ['cancelled'],
    },
  },
]

let nextViewId = 1

const listViews = http.get('/api/orders/views', async () => {
  await delay(100)
  return HttpResponse.json(views)
})

const createView = http.post('/api/orders/views', async ({ request }) => {
  await delay(120)
  const body = (await request.json()) as Omit<SavedOrderView, 'id'>
  if (!body.name?.trim()) {
    return HttpResponse.json(
      {
        message: isEnglishRequest(request)
          ? 'View name is required.'
          : 'نام نما الزامی است.',
        errors: {
          name: isEnglishRequest(request)
            ? 'View name is required.'
            : 'نام نما الزامی است.',
        },
      },
      { status: 422 },
    )
  }
  if (body.isDefault) {
    for (const v of views) v.isDefault = false
  }
  const created: SavedOrderView = {
    id: `view-${nextViewId++}`,
    name: body.name.trim(),
    scope: body.scope ?? 'private',
    isDefault: Boolean(body.isDefault),
    params: body.params ?? {},
  }
  views.push(created)
  return HttpResponse.json(created, { status: 201 })
})

const updateView = http.put(
  '/api/orders/views/:id',
  async ({ params, request }) => {
    await delay(120)
    const index = views.findIndex((v) => v.id === params.id)
    if (index === -1) return new HttpResponse(null, { status: 404 })
    const body = (await request.json()) as Partial<SavedOrderView>
    if (body.isDefault) {
      for (const v of views) v.isDefault = false
    }
    views[index] = {
      ...views[index],
      ...(body.name !== undefined && { name: body.name.trim() }),
      ...(body.scope !== undefined && { scope: body.scope }),
      ...(body.isDefault !== undefined && { isDefault: body.isDefault }),
      ...(body.params !== undefined && { params: body.params }),
    }
    return HttpResponse.json(views[index])
  },
)

const deleteView = http.delete('/api/orders/views/:id', async ({ params }) => {
  await delay(100)
  const index = views.findIndex((v) => v.id === params.id)
  if (index === -1) return new HttpResponse(null, { status: 404 })
  views.splice(index, 1)
  return new HttpResponse(null, { status: 204 })
})

export const orderViewHandlers = [listViews, createView, updateView, deleteView]
