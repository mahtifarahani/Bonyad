// The scaffolded HTTP client, run: an HTML page where JSON should be.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import { afterEach, expect, it, vi } from 'vitest'

import { scaffold } from './scaffold.js'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('names the path in the console and gives the user the panel’s own text', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ravand-client-'))
  try {
    const { code } = scaffold({ kinds: ['panel'], locale: 'fa' }).files.find(
      ({ path }) => path === 'modules/API/client.ts',
    )!
    writeFileSync(join(dir, 'client.ts'), code)
    const { request } = (await import(
      /* @vite-ignore */ pathToFileURL(join(dir, 'client.ts')).href
    )) as { request: (path: string) => Promise<unknown> }
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', () =>
      Promise.resolve(
        new Response('<!doctype html>', {
          headers: { 'content-type': 'text/html' },
        }),
      ),
    )
    await expect(request('/products')).rejects.toMatchObject({
      message: 'درخواست ناموفق بود.',
      status: 502,
    })
    expect(log.mock.calls[0]![0]).toMatch(
      /^GET \/products answered with an HTML page, not JSON: no mock handler/,
    )
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json({ a: 1 })))
    await expect(request('/api/products')).resolves.toEqual({ a: 1 })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
