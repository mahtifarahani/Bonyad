import type { SketchAgent } from './agent/agent.ts'

import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { join } from 'node:path'

import { getRequestListener } from '@hono/node-server'
import { createServer as createViteServer } from 'vite'

import { createSketchAgent } from './agent/agent.ts'
import { Runner } from './chats/runner.ts'
import { ChatStore } from './chats/store.ts'
import { closeStep } from './close.ts'
import { agentConfigured, readEnv } from './env.ts'
import { createApi } from './http/app.ts'
import { MetricsStore } from './metrics/store.ts'
import {
  APP_ROOT,
  missingMcpServers,
  REPO_ROOT,
  shotsDir,
  STATE_DIR,
} from './paths.ts'
import { closeBrowser } from './preview/browser.ts'
import { startPreviewServer } from './preview/server.ts'
import { QuestionBroker } from './tools/ask-user.ts'

// The agent SDK reads process.report on Linux each turn; its network section reverse-resolves
// every open socket and stalls the whole server for about a minute in a container.
;(process.report as { excludeNetwork?: boolean }).excludeNetwork = true

async function main() {
  if (!agentConfigured()) {
    console.log('sketch: no .env.local (see .env.example); not starting')
    return
  }
  const missing = missingMcpServers()
  if (missing.length) {
    console.error(
      `sketch: not starting, ${missing.join(' and ')} not built, so the agent would have no component or recipe docs. Run pnpm build in the repository root.`,
    )
    process.exitCode = 1
    return
  }
  const env = readEnv()
  try {
    if (execFileSync('lsof', [`-iTCP:${env.port}`, '-sTCP:LISTEN']).length)
      throw new Error(
        `port ${env.port} is in use; set SKETCH_PORT to a free port`,
      )
  } catch (error) {
    if ((error as { status?: number }).status !== 1) throw error
  }
  const preview = await startPreviewServer(env.previewPort)
  let agent: SketchAgent | undefined
  let vite: Awaited<ReturnType<typeof createViteServer>> | undefined
  const http = createServer()
  let runner: Runner | undefined
  let closing: Promise<void> | undefined
  const close = () => {
    closing ??= (async () => {
      const stopped = new Promise<void>((resolve) =>
        http.close(() => resolve()),
      )
      http.closeAllConnections()
      const active = runner?.list().filter((chat) => chat.running) ?? []
      await closeStep(
        'drain',
        async () => {
          await runner?.close()
          await Promise.all(active.map((chat) => runner!.idle(chat.id)))
        },
        1500,
      )
      await closeStep('observers', () => runner?.close())
      await closeStep('shell', () => vite?.close())
      await closeStep('http', () => stopped, 500)
      await closeStep('preview', () => preview.close())
      await closeStep('browser', () => closeBrowser(), 2000)
      await closeStep('agent', () => agent?.close(), 2200)
    })()
    return closing
  }
  let signalled = false
  const shutdown = () => {
    if (signalled) process.exit(1)
    signalled = true
    setTimeout(() => process.exit(1), 9500).unref()
    void close().then(
      () => process.exit(0),
      () => process.exit(1),
    )
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
  try {
    const store = new ChatStore(join(STATE_DIR, 'chats'))
    const metrics = new MetricsStore(join(STATE_DIR, 'metrics'))
    await store.load()
    await metrics.load()
    const questions = new QuestionBroker({
      emit: (id, body) => {
        store.append(id, body)
      },
    })
    agent = await createSketchAgent({ env, repoRoot: REPO_ROOT })
    runner = new Runner({
      store,
      metrics,
      questions,
      agent: () => agent!,
      previewOrigin: preview.origin,
      maxActive: env.maxActive,
      stallMs: env.stallMs,
      debugInit: env.debugInit,
    })
    const api = createApi({
      runner,
      store,
      metrics,
      models: { default: agent.defaultModel, models: agent.models },
      previewOrigin: preview.origin,
      shotsDir,
    })
    const listener = getRequestListener(api.fetch)
    vite = await createViteServer({
      configFile: join(APP_ROOT, 'src/vite.config.ts'),
      server: { middlewareMode: true, hmr: { server: http } },
      appType: 'spa',
    })
    http.on('request', (req, res) => {
      if (req.url === '/api' || req.url?.startsWith('/api/'))
        void listener(req, res)
      else vite!.middlewares(req, res)
    })
    await new Promise<void>((resolve, reject) => {
      http.once('error', reject)
      http.listen(env.port, env.host, resolve)
    })
    console.log(`sketch: http://127.0.0.1:${env.port}`)
  } catch (error) {
    await close()
    throw error
  }
}
await main().catch((error) => {
  console.error(
    error instanceof Error &&
      /^port \d+ is in use; set SKETCH_(?:PREVIEW_)?PORT to a free port$/.test(
        error.message,
      )
      ? error.message
      : 'Sketch startup failed; verify configuration and port availability.',
  )
  process.exitCode = 1
})
