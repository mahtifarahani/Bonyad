import { execFileSync } from 'node:child_process'

import { createServer } from 'vite'

import { previewConfig } from '../../preview/vite.config.ts'

export async function startPreviewServer(
  port: number,
  options: { cacheDir?: string } = {},
): Promise<{ origin: string; close(): Promise<void> }> {
  try {
    const listeners = execFileSync('lsof', [`-iTCP:${port}`, '-sTCP:LISTEN'], {
      encoding: 'utf8',
    })
    if (listeners.trim())
      throw new Error(
        `port ${port} is in use; set SKETCH_PREVIEW_PORT to a free port`,
      )
  } catch (error) {
    if (!(
      error &&
      typeof error === 'object' &&
      'status' in error &&
      error.status === 1
    ))
      throw error
  }
  const signals = new Set(process.listeners('SIGTERM'))
  const stdinEnd = new Set(process.stdin.listeners('end'))
  const server = await createServer(previewConfig({ port, ...options }))
  // Vite 8's non-middleware server adds its shared exit callback to both emitters.
  // The host owns shutdown; retain every listener that existed before creation.
  for (const listener of process.listeners('SIGTERM'))
    if (!signals.has(listener)) process.removeListener('SIGTERM', listener)
  for (const listener of process.stdin.listeners('end'))
    if (!stdinEnd.has(listener))
      process.stdin.removeListener('end', listener as () => void)
  try {
    await server.listen()
  } catch (error) {
    await server.close()
    throw error
  }
  return { origin: `http://127.0.0.1:${port}`, close: () => server.close() }
}
