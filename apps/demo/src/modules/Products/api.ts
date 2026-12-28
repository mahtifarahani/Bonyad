import { mutationOptions, queryOptions } from '@tanstack/react-query'

import { request, toSearchParams } from '@/modules/API/client'
import { getLocale } from '@/modules/Panel/i18n'

import { productMessages } from './messages'
import type { ProductsSearch } from './schemas'
import type { Product, ProductDetail, ProductTag } from './types'

/** Without `photo` the product keeps the one it has. */
type ProductInput = Omit<Product, 'id' | 'lowStockThreshold' | 'updatedAt'>

export const productsKeys = {
  all: ['products'] as const,
  list: (search: ProductsSearch) => ['products', 'list', search] as const,
  tags: ['products', 'tags'] as const,
  detail: (id: string) => ['products', 'detail', id] as const,
}

export const productsQuery = (search: ProductsSearch) =>
  queryOptions({
    queryKey: productsKeys.list(search),
    queryFn: ({ signal }) =>
      request<{ items: Product[]; total: number }>(
        `/api/products?${toSearchParams({
          page: search.page,
          size: search.pageSize,
          sort: search.sort,
          q: search.q,
          category: search.category?.join(','),
          status: search.status?.join(','),
          featured: search.featured,
        })}`,
        { signal },
      ),
  })

export const productDetailQuery = (id: string) =>
  queryOptions({
    queryKey: productsKeys.detail(id),
    queryFn: ({ signal }) =>
      request<ProductDetail>(`/api/products/${id}`, { signal }),
  })

/** The tags in use, to suggest in the form. */
export const productTagsQuery = () =>
  queryOptions({
    queryKey: productsKeys.tags,
    queryFn: ({ signal }) =>
      request<ProductTag[]>('/api/products/tags', { signal }),
  })

export const saveProduct = (id?: string) =>
  mutationOptions({
    mutationFn: (json: ProductInput) =>
      id
        ? request<Product>(`/api/products/${id}`, { method: 'PUT', json })
        : request<Product>('/api/products', { method: 'POST', json }),
    meta: {
      successMessage: productMessages[getLocale()][id ? 'updated' : 'created'],
      invalidates: [productsKeys.all, ['dashboard']],
    },
  })

export const updateProductStock = (id: string) =>
  mutationOptions({
    mutationFn: (stock: number) =>
      request<Product>(`/api/products/${id}/stock`, {
        method: 'PATCH',
        json: { stock },
      }),
    meta: {
      successMessage: productMessages[getLocale()].stockUpdated,
      invalidates: [productsKeys.all, ['dashboard']],
    },
  })

export const removeProduct = () =>
  mutationOptions({
    mutationFn: (id: string) =>
      request<void>(`/api/products/${id}`, { method: 'DELETE' }),
    meta: {
      successMessage: productMessages[getLocale()].removed,
      invalidates: [productsKeys.all, ['dashboard']],
    },
  })
