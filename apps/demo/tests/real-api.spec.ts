import http from 'node:http'
import type { AddressInfo } from 'node:net'

import { expect, test } from '@playwright/test'
import { guard, type GuardArgs } from '@bonyad/ravand/router'
import { QueryClient } from '@tanstack/react-query'

import {
  ApiError,
  request,
  setSessionRefresher,
} from '../src/modules/API/client'
import { parseErrorBody } from '../src/modules/API/problemDetails'
import {
  getAccessToken,
  loginWithPassword,
  logoutSession,
  resetSession,
  restoreSession,
  sessionAuth,
  wireSession,
} from '../src/modules/Auth/session'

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

  test('in-memory session restores once via guard({ ready }), attaches Bearer token, and refreshes on 401', async () => {
    let refreshCalls = 0
    let activeToken = 'tok-1'

    const server = http.createServer((req, res) => {
      if (req.url === '/api/auth/refresh' && req.method === 'POST') {
        refreshCalls++
        activeToken = `tok-${refreshCalls}`
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(
          JSON.stringify({
            accessToken: activeToken,
            user: {
              id: 'u1',
              name: 'Admin',
              email: 'admin@example.com',
              permissions: ['orders.read'],
            },
          }),
        )
        return
      }
      if (req.url === '/api/auth/login' && req.method === 'POST') {
        activeToken = 'tok-login'
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(
          JSON.stringify({
            accessToken: activeToken,
            user: {
              id: 'u1',
              name: 'Admin',
              email: 'admin@example.com',
              permissions: ['orders.read'],
            },
          }),
        )
        return
      }
      if (req.url === '/api/auth/logout' && req.method === 'POST') {
        res.writeHead(204)
        res.end()
        return
      }
      if (req.headers.authorization !== `Bearer ${activeToken}`) {
        res.writeHead(401, { 'content-type': 'application/json' })
        res.end(JSON.stringify({ message: 'Expired' }))
        return
      }
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ ok: true, auth: req.headers.authorization }))
    })

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    const { port } = server.address() as AddressInfo
    const base = `http://127.0.0.1:${port}`

    const otherServer = http.createServer((req, res) => {
      res.writeHead(401, { 'content-type': 'application/json' })
      res.end(
        JSON.stringify({
          detail: req.headers.authorization ?? 'No authorization',
        }),
      )
    })
    await new Promise<void>((resolve) =>
      otherServer.listen(0, '127.0.0.1', resolve),
    )
    const otherPort = (otherServer.address() as AddressInfo).port

    resetSession()
    wireSession(base)

    try {
      const beforeLoad = guard({ ready: () => restoreSession(base) })
      const args: GuardArgs = {
        context: { queryClient: new QueryClient(), auth: sessionAuth },
        location: {
          href: '/orders',
          pathname: '/orders',
          searchStr: '',
          hash: '',
        },
        matches: [{ staticData: { permission: 'orders.read' } }],
      }
      await Promise.all([beforeLoad(args), beforeLoad(args)])
      expect(refreshCalls).toBe(1)
      expect(sessionAuth.isAuthenticated()).toBe(true)
      expect(sessionAuth.can('orders.read')).toBe(true)
      expect(getAccessToken()).toBe('tok-1')
      await expect(
        request(`http://127.0.0.1:${otherPort}/api/status`),
      ).rejects.toThrow('No authorization')
      expect(refreshCalls).toBe(1)
      activeToken = 'tok-explicit'
      await expect(
        request(`${base}/api/orders`, {
          headers: new Headers({ Authorization: 'Bearer tok-explicit' }),
        }),
      ).resolves.toMatchObject({ auth: 'Bearer tok-explicit' })
      expect(refreshCalls).toBe(1)

      // Expire token on server; concurrent requests trigger one refresh and retry with the new Bearer token.
      activeToken = 'tok-expired-mismatch'
      const [r1, r2] = await Promise.all([
        request<{ ok: boolean; auth: string }>(`${base}/api/orders`),
        request<{ ok: boolean; auth: string }>(`${base}/api/customers`),
      ])
      expect(refreshCalls).toBe(2)
      expect(r1).toEqual({ ok: true, auth: 'Bearer tok-2' })
      expect(r2).toEqual({ ok: true, auth: 'Bearer tok-2' })

      await logoutSession(base)
      expect(sessionAuth.isAuthenticated()).toBe(false)
      expect(getAccessToken()).toBeNull()

      const user = await loginWithPassword(
        { email: 'admin@example.com', password: 'secret' },
        base,
      )
      expect(user.email).toBe('admin@example.com')
      expect(sessionAuth.isAuthenticated()).toBe(true)
      expect(getAccessToken()).toBe('tok-login')
    } finally {
      resetSession()
      await Promise.all(
        [server, otherServer].map(
          (instance) =>
            new Promise<void>((resolve) => instance.close(() => resolve())),
        ),
      )
    }
  })
})
