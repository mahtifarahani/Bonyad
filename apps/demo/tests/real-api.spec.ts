import http from 'node:http'
import type { AddressInfo } from 'node:net'

import { expect, test } from '@playwright/test'

import {
  ApiError,
  request,
  setSessionRefresher,
} from '../src/modules/API/client'
import { parseErrorBody } from '../src/modules/API/problemDetails'

test.describe('parseErrorBody (RFC 9457 and 422)', () => {
  test('parses RFC 9457 Problem Details with invalid-params and JSON Pointers', () => {
    const parsed = parseErrorBody(
      {
        type: 'https://example.com/probs/validation',
        title: 'Validation failed',
        detail: 'Some fields are invalid.',
        status: 422,
        'invalid-params': [
          { pointer: '/customer/email', reason: 'Invalid email' },
          { pointer: '#/items/0/qty', detail: 'Too many' },
          { name: 'code', message: 'Already exists' },
        ],
      },
      'Fallback',
    )
    expect(parsed.message).toBe('Some fields are invalid.')
    expect(parsed.fields).toEqual({
      'customer.email': 'Invalid email',
      'items[0].qty': 'Too many',
      code: 'Already exists',
    })
  })

  test('parses standard 422 { message, errors } with string or string[] values', () => {
    const parsed = parseErrorBody(
      {
        message: 'Invalid payload',
        errors: {
          title: ['Title is required', 'Too short'],
          code: 'Duplicate code',
        },
      },
      'Fallback',
    )
    expect(parsed.message).toBe('Invalid payload')
    expect(parsed.fields).toEqual({
      title: 'Title is required',
      code: 'Duplicate code',
    })
  })
})

test.describe('request() against a real local HTTP server', () => {
  test('deduplicates concurrent 401 token refreshes and retries once', async () => {
    let authed = false
    let refreshCalls = 0

    const server = http.createServer((req, res) => {
      if (req.url === '/api/refresh' && req.method === 'POST') {
        refreshCalls++
        authed = true
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(JSON.stringify({ ok: true }))
        return
      }
      if (req.url === '/api/problem') {
        res.writeHead(422, { 'content-type': 'application/problem+json' })
        res.end(
          JSON.stringify({
            title: 'Unprocessable Entity',
            detail: 'Order validation failed',
            errors: [{ field: 'code', message: 'Code already taken' }],
          }),
        )
        return
      }
      if (!authed) {
        res.writeHead(401, { 'content-type': 'application/json' })
        res.end(JSON.stringify({ message: 'Expired token' }))
        return
      }
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ url: req.url, ok: true }))
    })

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    const { port } = server.address() as AddressInfo
    const base = `http://127.0.0.1:${port}`

    setSessionRefresher(async () => {
      const res = await fetch(`${base}/api/refresh`, { method: 'POST' })
      return res.ok
    })

    try {
      const [a, b] = await Promise.all([
        request<{ url: string; ok: boolean }>(`${base}/api/orders`),
        request<{ url: string; ok: boolean }>(`${base}/api/customers`),
      ])
      expect(a).toEqual({ url: '/api/orders', ok: true })
      expect(b).toEqual({ url: '/api/customers', ok: true })
      expect(refreshCalls).toBe(1)

      let caught: unknown
      try {
        await request(`${base}/api/problem`)
      } catch (error) {
        caught = error
      }
      expect(caught).toBeInstanceOf(ApiError)
      const err = caught as ApiError
      expect(err.status).toBe(422)
      expect(err.message).toBe('Order validation failed')
      expect(err.fields).toEqual({ code: 'Code already taken' })
    } finally {
      setSessionRefresher(null)
      await new Promise<void>((resolve) => server.close(() => resolve()))
    }
  })
})
