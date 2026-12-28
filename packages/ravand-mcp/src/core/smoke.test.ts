import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, describe, expect, it } from 'vitest'

import {
  formatSmoke,
  isLocalhostUrl,
  playwrightInstallHint,
  routePattern,
  smoke,
} from './smoke.js'

const dirs: string[] = []
afterAll(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true })
})

describe('ravand smoke', () => {
  it('allows only localhost URLs for saving', () => {
    expect(isLocalhostUrl('http://localhost:5190')).toBe(true)
    expect(isLocalhostUrl('http://127.0.0.1:4173/dashboard')).toBe(true)
    expect(isLocalhostUrl('http://[::1]:3000')).toBe(true)
    expect(isLocalhostUrl('https://localhost:5190')).toBe(true)

    expect(isLocalhostUrl('https://panel.example.com')).toBe(false)
    expect(isLocalhostUrl('http://10.0.0.5:5190')).toBe(false)
    expect(isLocalhostUrl('file:///tmp/index.html')).toBe(false)
    expect(isLocalhostUrl('not-a-url')).toBe(false)
  })

  it('refuses to save against any non-localhost URL', async () => {
    await expect(smoke({ url: 'https://panel.example.com' })).rejects.toThrow(
      /Refusing to save against non-localhost URL/,
    )
  })

  it('gives a one-line Playwright install hint matching the package manager', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ravand-smoke-pm-'))
    dirs.push(dir)
    writeFileSync(join(dir, 'package.json'), '{}')
    writeFileSync(join(dir, 'package-lock.json'), '{}')
    const hint = playwrightInstallHint(dir)
    expect(hint.split('\n')).toHaveLength(1)
    expect(hint).toContain('npm install -D playwright')
    expect(hint).toContain('npx playwright install chromium')
  })

  it('normalizes dynamic route segments into patterns', () => {
    expect(routePattern('/orders/123/edit')).toBe('/orders/:id/edit')
    expect(routePattern('/patients/pat_01/visits')).toBe('/patients/:id/visits')
    expect(routePattern('/employees/e1')).toBe('/employees/:id')
    expect(routePattern('/settings/general')).toBe('/settings/general')
  })

  it('formats smoke facts concisely', () => {
    const text = formatSmoke({
      url: 'http://127.0.0.1:5190',
      routesChecked: 12,
      formsSaved: 2,
      facts: [
        {
          kind: 'save-no-request-no-error',
          viewport: 'desktop',
          route: '/members/22/edit',
          detail:
            'Clicked Save on unchanged edit form: sent no request and showed no error',
        },
      ],
    })
    expect(text).toContain(
      '[desktop] /members/22/edit  save-no-request-no-error',
    )
    expect(text).toContain('12 routes, 2 edit forms submitted, 1 finding')
  })
})
