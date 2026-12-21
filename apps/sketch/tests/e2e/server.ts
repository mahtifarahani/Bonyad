import type { Browser, Page } from 'playwright'

import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'

import { chromium } from 'playwright'

import { startFakeModel } from '../../scripts/fake-model.ts'
import { APP_ROOT } from '../../server/paths.ts'
import { chatIds, cleanupSession } from './cleanup.ts'
import { e2ePort } from './ports.ts'

export async function startSketch(opts: {
  port: number
  previewPort: number
  fakeModelPort: number
  env?: Record<string, string>
}) {
  opts = {
    ...opts,
    port: e2ePort(opts.port),
    previewPort: e2ePort(opts.previewPort),
    fakeModelPort: e2ePort(opts.fakeModelPort),
  }
  for (const [port, name] of [
    [opts.port, 'SKETCH_PORT'],
    [opts.previewPort, 'SKETCH_PREVIEW_PORT'],
    [opts.fakeModelPort, 'FAKE_MODEL_PORT'],
  ] as const) {
    try {
      if (execFileSync('lsof', [`-iTCP:${port}`, '-sTCP:LISTEN']).length)
        throw new Error(`port ${port} is in use; set ${name} to a free port`)
    } catch (error) {
      if ((error as { status?: number }).status !== 1) throw error
    }
  }
  const existing = new Set(await chatIds())
  const fake = await startFakeModel(opts.fakeModelPort)
  const child = spawn(
    process.execPath,
    ['--experimental-strip-types', '--no-warnings', 'server/main.ts'],
    {
      cwd: APP_ROOT,
      env: {
        ...process.env,
        AGENT_BASE_URL: fake.url,
        AGENT_API_KEY: 'fake-token',
        AGENT_MODEL: 'fake-1',
        SKETCH_MAX_ACTIVE: '3',
        ...opts.env,
        SKETCH_PORT: String(opts.port),
        SKETCH_PREVIEW_PORT: String(opts.previewPort),
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  )
  let output = ''
  child.stdout.on('data', (chunk) => {
    output += chunk
  })
  child.stderr.on('data', (chunk) => {
    output += chunk
  })
  const exited = once(child, 'exit')
  const stop = async () => {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill('SIGTERM')
      const timer = setTimeout(() => child.kill('SIGKILL'), 10000)
      await exited
      clearTimeout(timer)
    }
    try {
      await fake.close()
    } finally {
      for (const id of await chatIds())
        if (!existing.has(id)) await cleanupSession(id)
    }
  }
  const origin = `http://127.0.0.1:${opts.port}`
  try {
    const deadline = Date.now() + 60_000
    while (Date.now() < deadline) {
      if (child.exitCode !== null || child.signalCode !== null)
        throw new Error('Sketch exited: ' + output)
      if (
        await fetch(origin + '/api/config', {
          signal: AbortSignal.timeout(Math.max(1, deadline - Date.now())),
        })
          .then((r) => r.ok)
          .catch(() => false)
      )
        return { origin, stop, fake }
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    throw new Error('Sketch startup timed out: ' + output)
  } catch (error) {
    await stop()
    throw error
  }
}

// Reduced motion by default so e2e never waits on travel; { motion: true } shows the real animations.
export function launchBrowser(o?: { motion?: boolean }): Promise<Browser> {
  return chromium.launch({
    ...(process.env.SKETCH_BROWSER_EXECUTABLE
      ? { executablePath: process.env.SKETCH_BROWSER_EXECUTABLE }
      : { channel: process.env.SKETCH_BROWSER_CHANNEL ?? 'chrome' }),
    args: o?.motion ? [] : ['--force-prefers-reduced-motion'],
  })
}

export async function settle(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    document.getAnimations().every(
      (a) =>
        a.playState !== 'running' ||
        a.effect?.getComputedTiming().iterations === Infinity ||
        // Scroll-driven animations follow a scroll timeline and never finish.
        !(a.timeline instanceof DocumentTimeline),
    ),
  )
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => resolve(null))),
  )
}

export function chatId(page: Page): string {
  const match = new URL(page.url()).pathname.match(/^\/c\/([^/]+)/)
  if (!match) throw new Error(`not a chat url: ${page.url()}`)
  return decodeURIComponent(match[1]!)
}
